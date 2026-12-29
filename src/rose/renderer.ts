import * as THREE from 'three';
import { createGlyphAtlas, type GlyphAtlas } from './atlas';
import { clamp, smoothstep } from './geometry';
import { detectPerformanceTier, layText, type PerformanceTier, type SampledRoseData } from './sampling';
import { ROSE_FRAGMENT_SHADER, ROSE_VERTEX_SHADER } from './shaders';

export type RosePhase =
  | 'grow_stem'
  | 'grow_leaves'
  | 'grow_petals'
  | 'lay_text'
  | 'drift'
  | 'render_frame';

export interface RoseTimelineSnapshot {
  phase: RosePhase;
  elapsed: number;
  bloom: number;
  dedicationVisible: boolean;
  orbitHintVisible: boolean;
}

export interface RoseRendererStats {
  glyphCount: number;
  isMobileDensity: boolean;
  fps: number;
  elapsed: number;
  bloom: number;
  phase: RosePhase;
}

export interface RoseRendererCallbacks {
  onPhaseChange?: (phase: RosePhase) => void;
  onDedicationVisible?: (visible: boolean) => void;
  onOrbitHintVisible?: (visible: boolean) => void;
  onUserOrbit?: () => void;
  onTelemetry?: (snapshot: RoseTimelineSnapshot) => void;
  onReady?: (stats: { glyphCount: number; isMobileDensity: boolean }) => void;
  onContextLost?: (lost: boolean) => void;
}

export interface RoseRendererOptions {
  canvas: HTMLCanvasElement;
  corpus: string;
  reducedMotion: boolean;
  callbacks?: RoseRendererCallbacks;
}

declare global {
  interface Window {
    __roseDebug?: {
      setTime: (seconds: number, paused?: boolean) => void;
      play: () => void;
      getStats: () => RoseRendererStats;
    };
  }
}

function easeOutCubic(x: number): number {
  const t = clamp(x, 0, 1);
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(x: number): number {
  const t = clamp(x, 0, 1);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function computePhase(t: number): RosePhase {
  if (t < 1.55) return 'grow_stem';
  if (t < 2.65) return 'grow_leaves';
  if (t < 4.55) return 'grow_petals';
  if (t < 9.2) return 'lay_text';
  if (t < 14.0) return 'drift';
  return 'render_frame';
}

export class RoseRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly callbacks: RoseRendererCallbacks;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly roseGroup: THREE.Group;

  private atlas: GlyphAtlas | null = null;
  private geometry: THREE.InstancedBufferGeometry | null = null;
  private material: THREE.ShaderMaterial | null = null;
  private mesh: THREE.Mesh | null = null;
  private sampled: SampledRoseData | null = null;

  private rafId: number | null = null;
  private lastFrameMs = 0;
  private elapsed = 0;
  private visualTime = 0;
  private isPlaying = false;
  private isPausedByDebug = false;
  private reducedMotion: boolean;
  private contextLost = false;
  private disposed = false;

  // Discrete notification caches (prevents React re-renders per frame)
  private lastPhase: RosePhase = 'grow_stem';
  private lastDedicationVisible = false;
  private lastOrbitHintVisible = false;
  private lastTelemetryMs = 0;
  private userHasOrbited = false;
  private bloomForAudio = 0;

  // Camera spherical orbit state (smooth inertia)
  private targetYaw = 0.22;
  private targetPitch = 0.42;
  private targetDist = 4.65;
  private currentYaw = 0.22;
  private currentPitch = 0.42;
  private currentDist = 4.65;
  private velYaw = 0;
  private velPitch = 0;
  private currentTargetY = -0.32;
  private desiredTargetY = -0.32;

  // Pointer/touch drag & pinch state
  private activePointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist: number | null = null;
  private isDragging = false;

  // Lightweight rolling FPS tracker & mobile dynamic resolution scaling
  private fpsAccumTime = 0;
  private fpsFrameCount = 0;
  private currentFps = 60;
  private tier: PerformanceTier = 'desktop';
  private baseMaxDpr = 2;
  private drsScale = 1.0;
  private drsStepsUsed = 0;
  private drsEvalAccum = 0;
  private drsEvalFrames = 0;

  // Bound event listeners for clean teardown
  private readonly handlePointerDown: (e: PointerEvent) => void;
  private readonly handlePointerMove: (e: PointerEvent) => void;
  private readonly handlePointerUp: (e: PointerEvent) => void;
  private readonly handleWheel: (e: WheelEvent) => void;
  private readonly handleContextLost: (e: Event) => void;
  private readonly handleContextRestored: () => void;

  private onBloomUpdate: ((bloom: number) => void) | null = null;

  constructor(options: RoseRendererOptions, onBloomUpdate?: (bloom: number) => void) {
    this.canvas = options.canvas;
    this.callbacks = options.callbacks ?? {};
    this.reducedMotion = options.reducedMotion;
    this.onBloomUpdate = onBloomUpdate ?? null;

    const initialTier = detectPerformanceTier('', 4096);
    this.tier = initialTier;
    this.baseMaxDpr = initialTier === 'mobile-low' ? 1.15 : initialTier === 'mobile-high' ? 1.5 : 2;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      // Disable 4x MSAA on mobile — font atlas mipmaps already keep glyphs smooth at ~40-60% less fill-rate
      antialias: initialTier === 'desktop',
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.baseMaxDpr));

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
    this.roseGroup = new THREE.Group();
    this.scene.add(this.roseGroup);

    this.handlePointerDown = this.onPointerDown.bind(this);
    this.handlePointerMove = this.onPointerMove.bind(this);
    this.handlePointerUp = this.onPointerUp.bind(this);
    this.handleWheel = this.onWheel.bind(this);
    this.handleContextLost = this.onContextLost.bind(this);
    this.handleContextRestored = this.onContextRestored.bind(this);

    this.bindEvents();
    this.resize(this.canvas.clientWidth || window.innerWidth, this.canvas.clientHeight || window.innerHeight);

    void this.initScene(options.corpus);
  }

  private bindEvents(): void {
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
    this.canvas.addEventListener('wheel', this.handleWheel, { passive: false });
    this.canvas.addEventListener('webglcontextlost', this.handleContextLost);
    this.canvas.addEventListener('webglcontextrestored', this.handleContextRestored);
  }

  private async initScene(corpus: string): Promise<void> {
    try {
      const gl = this.renderer.getContext();
      const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
      let glRendererStr = '';
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        glRendererStr = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) ?? '');
      }
      const tier = detectPerformanceTier(glRendererStr, maxTex);
      this.tier = tier;
      this.baseMaxDpr = tier === 'mobile-low' ? 1.15 : tier === 'mobile-high' ? 1.5 : 2;
      const clampedDpr = Math.min(window.devicePixelRatio || 1, this.baseMaxDpr) * this.drsScale;
      this.renderer.setPixelRatio(clampedDpr);

      const [atlas] = await Promise.all([createGlyphAtlas()]);
      if (this.disposed) {
        atlas.dispose();
        return;
      }

      const sampled = layText(corpus, tier);
      if (this.disposed) {
        atlas.dispose();
        return;
      }

      this.atlas = atlas;
      this.sampled = sampled;

      // Single unit quad shared across all instanced glyphs
      const geo = new THREE.InstancedBufferGeometry();
      const basePositions = new Float32Array([
        -0.5, -0.5, 0,
         0.5, -0.5, 0,
         0.5,  0.5, 0,
        -0.5,  0.5, 0,
      ]);
      const baseUvs = new Float32Array([
        0, 0,
        1, 0,
        1, 1,
        0, 1,
      ]);
      const baseIndices = new Uint16Array([0, 1, 2, 0, 2, 3]);

      geo.setAttribute('position', new THREE.BufferAttribute(basePositions, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(baseUvs, 2));
      geo.setIndex(new THREE.BufferAttribute(baseIndices, 1));

      geo.setAttribute('aPos0', new THREE.InstancedBufferAttribute(sampled.pos0, 3));
      geo.setAttribute('aPosMid', new THREE.InstancedBufferAttribute(sampled.posMid, 3));
      geo.setAttribute('aPos1', new THREE.InstancedBufferAttribute(sampled.pos1, 3));
      geo.setAttribute('aNorm0', new THREE.InstancedBufferAttribute(sampled.norm0, 3));
      geo.setAttribute('aNorm1', new THREE.InstancedBufferAttribute(sampled.norm1, 3));
      geo.setAttribute('aPartMeta', new THREE.InstancedBufferAttribute(sampled.partMeta, 4));
      geo.setAttribute('aGlyphMeta', new THREE.InstancedBufferAttribute(sampled.glyphMeta, 4));
      geo.instanceCount = sampled.glyphCount;

      const mat = new THREE.ShaderMaterial({
        vertexShader: ROSE_VERTEX_SHADER,
        fragmentShader: ROSE_FRAGMENT_SHADER,
        transparent: true,
        depthTest: true,
        depthWrite: true,
        blending: THREE.NormalBlending,
        uniforms: {
          uAtlas: { value: atlas.texture },
          uTime: { value: 0 },
          uMotionScale: { value: this.reducedMotion ? 0.15 : 1.0 },
          uStemProgress: { value: 0 },
          uLeafProgress: { value: 0 },
          uBudProgress: { value: 0 },
          uBloom: { value: 0 },
          uSettleTwinkle: { value: 0 },
          uDriftStrength: { value: 0 },
          uDriftTime: { value: 0 },
          uFastCurl: { value: tier === 'mobile-low' ? 1.0 : 0.0 },
          uQuadSize: { value: sampled.glyphQuadSize },
          uCellUvScale: { value: atlas.cellUvScale },
          uAtlasCols: { value: atlas.cols },
          uPixelRatio: { value: this.renderer.getPixelRatio() },
        },
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;

      this.geometry = geo;
      this.material = mat;
      this.mesh = mesh;
      this.roseGroup.add(mesh);

      this.updateCameraFraming(true);
      this.callbacks.onReady?.({
        glyphCount: sampled.glyphCount,
        isMobileDensity: sampled.isMobileDensity,
      });

      if (import.meta.env.DEV) {
        window.__roseDebug = {
          setTime: (seconds: number, paused = true) => {
            this.isPlaying = true;
            this.isPausedByDebug = paused;
            this.elapsed = Math.max(0, seconds);
            this.visualTime = Math.max(0, seconds);
            this.applyTimelineUniforms(this.elapsed, true);
            this.updateCamera(0.016, true);
            this.renderer.render(this.scene, this.camera);
            this.emitTelemetry(true);
          },
          play: () => {
            this.isPausedByDebug = false;
            this.isPlaying = true;
            this.lastFrameMs = performance.now();
          },
          getStats: () => ({
            glyphCount: this.sampled?.glyphCount ?? 0,
            isMobileDensity: this.sampled?.isMobileDensity ?? false,
            fps: Math.round(this.currentFps),
            elapsed: Number(this.elapsed.toFixed(2)),
            bloom: Number(this.bloomForAudio.toFixed(3)),
            phase: this.lastPhase,
          }),
        };
      }

      // Render one quiet frame behind entry gate so opening is instant
      this.applyTimelineUniforms(0, true);
      this.renderer.render(this.scene, this.camera);

      this.lastFrameMs = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    } catch {
      this.callbacks.onContextLost?.(true);
    }
  }

  public start(): void {
    if (this.disposed) return;
    if (this.reducedMotion) {
      // Honor reduced-motion by landing gracefully on the full bloom immediately
      this.elapsed = 10.2;
      this.visualTime = 10.2;
    } else if (!this.isPlaying) {
      this.elapsed = 0;
      this.visualTime = 0;
    }
    this.isPlaying = true;
    this.isPausedByDebug = false;
    this.userHasOrbited = false;
    this.lastFrameMs = performance.now();
    this.applyTimelineUniforms(this.elapsed, true);
    this.emitTelemetry(true);
  }

  public replay(): void {
    if (this.disposed) return;
    this.elapsed = this.reducedMotion ? 10.0 : 0;
    this.visualTime = this.elapsed;
    this.isPlaying = true;
    this.isPausedByDebug = false;
    this.lastDedicationVisible = false;
    this.callbacks.onDedicationVisible?.(false);
    this.lastFrameMs = performance.now();

    // Gently re-center camera for the replay arc
    this.targetYaw = 0.22;
    this.targetPitch = 0.42;
    this.targetDist = this.getDefaultDistance();
    this.velYaw = 0;
    this.velPitch = 0;
    this.applyTimelineUniforms(this.elapsed, true);
    this.emitTelemetry(true);
  }

  public setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
    if (this.material) {
      this.material.uniforms.uMotionScale.value = reduced ? 0.15 : 1.0;
    }
  }

  public resize(width: number, height: number): void {
    const w = Math.max(1, width);
    const h = Math.max(1, height);
    const dpr = Math.min(window.devicePixelRatio || 1, this.baseMaxDpr) * this.drsScale;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (this.material) {
      this.material.uniforms.uPixelRatio.value = dpr;
    }
    this.updateCameraFraming(false);
  }

  private getDefaultDistance(): number {
    const aspect = this.camera.aspect || 1;
    // Frame the full 9-flower bouquet + airy filler sprays cleanly across desktop and mobile
    if (aspect < 0.72) return 7.95;
    if (aspect < 1.0) return 6.9;
    return 5.95;
  }

  private updateCameraFraming(snap: boolean): void {
    const aspect = this.camera.aspect || 1;
    const baseDist = this.getDefaultDistance();
    if (snap) {
      this.currentDist = baseDist;
      this.targetDist = baseDist;
    } else if (!this.userHasOrbited) {
      this.targetDist = baseDist;
    }
    this.desiredTargetY = aspect < 0.78 ? -0.28 : -0.18;
    if (snap) {
      this.currentTargetY = this.desiredTargetY;
    }
  }

  private readonly loop = (nowMs: number): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);

    if (this.contextLost) return;

    const dt = Math.min(0.05, Math.max(0.001, (nowMs - this.lastFrameMs) / 1000));
    this.lastFrameMs = nowMs;

    // FPS rolling average
    this.fpsAccumTime += dt;
    this.fpsFrameCount++;
    if (this.fpsAccumTime >= 0.5) {
      this.currentFps = this.fpsFrameCount / this.fpsAccumTime;
      this.fpsAccumTime = 0;
      this.fpsFrameCount = 0;
    }

    // Automatic Dynamic Resolution Scaling (DRS) on mobile if GPU falls below 38 FPS
    if (
      this.tier !== 'desktop' &&
      this.isPlaying &&
      !this.isPausedByDebug &&
      this.elapsed > 1.8 &&
      this.drsStepsUsed < 2 &&
      this.drsScale > 0.85
    ) {
      this.drsEvalAccum += dt;
      this.drsEvalFrames++;
      if (this.drsEvalAccum >= 1.0) {
        const evalFps = this.drsEvalFrames / this.drsEvalAccum;
        this.drsEvalAccum = 0;
        this.drsEvalFrames = 0;
        if (evalFps < 38) {
          this.drsScale = Math.max(0.85, this.drsScale * 0.84);
          this.drsStepsUsed++;
          const w = this.canvas.clientWidth || window.innerWidth;
          const h = this.canvas.clientHeight || window.innerHeight;
          this.resize(w, h);
        }
      }
    }

    if (this.isPlaying && !this.isPausedByDebug) {
      this.elapsed += dt;
      this.visualTime += dt;
    } else if (!this.isPlaying) {
      this.visualTime += dt * 0.5;
    }

    this.applyTimelineUniforms(this.elapsed, false);
    this.updateCamera(dt, false);
    this.renderer.render(this.scene, this.camera);

    if (nowMs - this.lastTelemetryMs >= 160) {
      this.emitTelemetry(false);
      this.lastTelemetryMs = nowMs;
    }
  };

  private applyTimelineUniforms(t: number, forceSnapCamera: boolean): void {
    if (!this.material) return;
    const u = this.material.uniforms;

    const stemProgress = easeOutCubic(clamp(t / 1.8, 0, 1));
    const leafProgress = easeInOutCubic(clamp((t - 1.5) / 1.5, 0, 1));
    const budProgress = easeOutCubic(clamp((t - 2.6) / 2.2, 0, 1));
    const bloom = easeInOutCubic(clamp((t - 4.5) / 4.7, 0, 1));
    const settleTwinkle =
      t > 7.4 && t < 10.6 ? Math.sin(clamp((t - 7.4) / 3.2, 0, 1) * Math.PI) * 0.65 : 0;
    const driftStrength = smoothstep(9.0, 11.4, t);
    const driftTime = Math.max(0, t - 8.4);

    u.uTime.value = this.visualTime;
    u.uStemProgress.value = this.isPlaying ? stemProgress : 0;
    u.uLeafProgress.value = this.isPlaying ? leafProgress : 0;
    u.uBudProgress.value = this.isPlaying ? budProgress : 0;
    u.uBloom.value = this.isPlaying ? bloom : 0;
    u.uSettleTwinkle.value = this.isPlaying ? settleTwinkle : 0;
    u.uDriftStrength.value = this.isPlaying ? driftStrength : 0;
    u.uDriftTime.value = driftTime;

    this.bloomForAudio = bloom;
    this.onBloomUpdate?.(bloom);

    // Subtle cinematic camera arc during opening if user hasn't dragged yet
    if (this.isPlaying && !this.userHasOrbited) {
      const baseDist = this.getDefaultDistance();
      const aspect = this.camera.aspect || 1;
      if (t < 4.5) {
        const p = easeInOutCubic(clamp(t / 4.5, 0, 1));
        this.targetYaw = 0.08 + p * 0.16;
        this.targetPitch = 0.16 + p * 0.16;
        this.targetDist = baseDist * (1.06 - 0.06 * p);
        this.desiredTargetY = aspect < 0.78 ? -0.86 + 0.50 * p : -0.82 + 0.54 * p;
      } else {
        const p = easeInOutCubic(clamp((t - 4.5) / 5.0, 0, 1));
        // Gentle slow breathing yaw once fully open
        const breathe = this.reducedMotion ? 0 : Math.sin(Math.max(0, t - 9.5) * 0.14) * 0.18;
        this.targetYaw = 0.24 + p * 0.14 + breathe;
        this.targetPitch = 0.32 + p * 0.18;
        this.targetDist = baseDist * (1.0 + 0.04 * p);
        this.desiredTargetY = aspect < 0.78 ? -0.28 : -0.18;
      }

      if (forceSnapCamera) {
        this.currentYaw = this.targetYaw;
        this.currentPitch = this.targetPitch;
        this.currentDist = this.targetDist;
        this.currentTargetY = this.desiredTargetY;
      }
    }

    if (this.isPlaying) {
      const phase = computePhase(t);
      if (phase !== this.lastPhase) {
        this.lastPhase = phase;
        this.callbacks.onPhaseChange?.(phase);
      }

      const dedVisible = t >= 9.6;
      if (dedVisible !== this.lastDedicationVisible) {
        this.lastDedicationVisible = dedVisible;
        this.callbacks.onDedicationVisible?.(dedVisible);
      }

      const hintVisible = t >= 12.0 && !this.userHasOrbited;
      if (hintVisible !== this.lastOrbitHintVisible) {
        this.lastOrbitHintVisible = hintVisible;
        this.callbacks.onOrbitHintVisible?.(hintVisible);
      }
    }
  }

  private emitTelemetry(force: boolean): void {
    if (!force && !this.isPlaying) return;
    this.callbacks.onTelemetry?.({
      phase: this.lastPhase,
      elapsed: this.elapsed,
      bloom: this.bloomForAudio,
      dedicationVisible: this.lastDedicationVisible,
      orbitHintVisible: this.lastOrbitHintVisible,
    });
  }

  private updateCamera(dt: number, snap: boolean): void {
    if (snap) {
      this.currentYaw = this.targetYaw;
      this.currentPitch = this.targetPitch;
      this.currentDist = this.targetDist;
      this.currentTargetY = this.desiredTargetY;
    } else {
      // Inertial coasting when not dragging
      if (!this.isDragging && this.userHasOrbited) {
        this.targetYaw += this.velYaw * dt;
        this.targetPitch = clamp(this.targetPitch + this.velPitch * dt, 0.08, 1.32);
        const friction = Math.exp(-5.2 * dt);
        this.velYaw *= friction;
        this.velPitch *= friction;
      }

      const damp = 1 - Math.exp(-6.5 * dt);
      this.currentYaw += (this.targetYaw - this.currentYaw) * damp;
      this.currentPitch += (this.targetPitch - this.currentPitch) * damp;
      this.currentDist += (this.targetDist - this.currentDist) * damp;
      this.currentTargetY += (this.desiredTargetY - this.currentTargetY) * damp;
    }

    // Clamp polar pitch from nearly level-front to looking straight down into the cup
    const phi = clamp(Math.PI * 0.5 - this.currentPitch, 0.22, 2.25);
    const sinPhi = Math.sin(phi);
    const cx = this.currentDist * sinPhi * Math.sin(this.currentYaw);
    const cy = this.currentTargetY + this.currentDist * Math.cos(phi);
    const cz = this.currentDist * sinPhi * Math.cos(this.currentYaw);

    this.camera.position.set(cx, cy, cz);
    this.camera.lookAt(0, this.currentTargetY, 0);
  }

  private onPointerDown(e: PointerEvent): void {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    this.isDragging = true;
    this.velYaw = 0;
    this.velPitch = 0;

    if (this.activePointers.size === 2) {
      const pts = Array.from(this.activePointers.values());
      this.lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    }

    if (!this.userHasOrbited) {
      this.userHasOrbited = true;
      if (this.lastOrbitHintVisible) {
        this.lastOrbitHintVisible = false;
        this.callbacks.onOrbitHintVisible?.(false);
      }
      this.callbacks.onUserOrbit?.();
    }
  }

  private onPointerMove(e: PointerEvent): void {
    if (!this.activePointers.has(e.pointerId)) return;
    const prev = this.activePointers.get(e.pointerId)!;
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (this.activePointers.size === 2) {
      const pts = Array.from(this.activePointers.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (this.lastPinchDist !== null && dist > 1) {
        const ratio = this.lastPinchDist / dist;
        this.targetDist = clamp(this.targetDist * ratio, 2.6, 10.5);
      }
      this.lastPinchDist = dist;
      return;
    }

    const sensitivity = 0.0068;
    const dYaw = -dx * sensitivity;
    const dPitch = dy * sensitivity;
    this.targetYaw += dYaw;
    this.targetPitch = clamp(this.targetPitch + dPitch, -0.68, 1.32);

    this.velYaw = dYaw * 24;
    this.velPitch = dPitch * 24;
  }

  private onPointerUp(e: PointerEvent): void {
    this.activePointers.delete(e.pointerId);
    if (this.activePointers.size < 2) {
      this.lastPinchDist = null;
    }
    if (this.activePointers.size === 0) {
      this.isDragging = false;
    }
  }

  private onWheel(e: WheelEvent): void {
    e.preventDefault();
    const delta = e.deltaY * 0.0032;
    this.targetDist = clamp(this.targetDist + delta, 2.6, 10.5);
    if (!this.userHasOrbited) {
      this.userHasOrbited = true;
      this.callbacks.onUserOrbit?.();
    }
  }

  private onContextLost(e: Event): void {
    e.preventDefault();
    this.contextLost = true;
    this.callbacks.onContextLost?.(true);
  }

  private onContextRestored(): void {
    this.contextLost = false;
    this.callbacks.onContextLost?.(false);
    this.lastFrameMs = performance.now();
  }

  public dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);
    this.canvas.removeEventListener('wheel', this.handleWheel);
    this.canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);

    if (this.mesh) {
      this.roseGroup.remove(this.mesh);
    }
    this.geometry?.dispose();
    this.material?.dispose();
    this.atlas?.dispose();
    this.renderer.dispose();

    if (import.meta.env.DEV && window.__roseDebug) {
      delete window.__roseDebug;
    }
  }
}

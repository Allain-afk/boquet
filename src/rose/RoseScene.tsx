import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { RoseRenderer, type RosePhase, type RoseTimelineSnapshot } from './renderer';

export interface RoseSceneHandle {
  start: () => void;
  replay: () => void;
}

interface RoseSceneProps {
  ref?: Ref<RoseSceneHandle>;
  corpus: string;
  onBloomUpdate?: (bloom: number) => void;
  onPhaseChange?: (phase: RosePhase) => void;
  onDedicationVisible?: (visible: boolean) => void;
  onOrbitHintVisible?: (visible: boolean) => void;
  onTelemetry?: (snapshot: RoseTimelineSnapshot) => void;
  onReady?: (stats: { glyphCount: number; isMobileDensity: boolean }) => void;
}

function checkWebGLSupport(): boolean {
  try {
    const test = document.createElement('canvas');
    return Boolean(test.getContext('webgl2') || test.getContext('webgl'));
  } catch {
    return false;
  }
}

export function RoseScene({
  ref,
  corpus,
  onBloomUpdate,
  onPhaseChange,
  onDedicationVisible,
  onOrbitHintVisible,
  onTelemetry,
  onReady,
}: RoseSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<RoseRenderer | null>(null);
  const callbacksRef = useRef({
    onBloomUpdate,
    onPhaseChange,
    onDedicationVisible,
    onOrbitHintVisible,
    onTelemetry,
    onReady,
  });

  callbacksRef.current = {
    onBloomUpdate,
    onPhaseChange,
    onDedicationVisible,
    onOrbitHintVisible,
    onTelemetry,
    onReady,
  };

  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useImperativeHandle(ref, () => ({
    start: () => rendererRef.current?.start(),
    replay: () => rendererRef.current?.replay(),
  }));

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    if (!checkWebGLSupport()) {
      setWebglUnavailable(true);
      return;
    }

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let instance: RoseRenderer | null = null;

    try {
      instance = new RoseRenderer(
        {
          canvas,
          corpus,
          reducedMotion: motionQuery.matches,
          callbacks: {
            onPhaseChange: (phase) => callbacksRef.current.onPhaseChange?.(phase),
            onDedicationVisible: (visible) => callbacksRef.current.onDedicationVisible?.(visible),
            onOrbitHintVisible: (visible) => callbacksRef.current.onOrbitHintVisible?.(visible),
            onTelemetry: (snapshot) => callbacksRef.current.onTelemetry?.(snapshot),
            onReady: (stats) => callbacksRef.current.onReady?.(stats),
            onContextLost: (lost) => setWebglUnavailable(lost),
          },
        },
        (bloom) => callbacksRef.current.onBloomUpdate?.(bloom)
      );
      rendererRef.current = instance;
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      instance?.resize(entry.contentRect.width, entry.contentRect.height);
    });
    resizeObserver.observe(container);

    const handleMotionChange = (e: MediaQueryListEvent) => {
      instance?.setReducedMotion(e.matches);
    };
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      motionQuery.removeEventListener('change', handleMotionChange);
      resizeObserver.disconnect();
      instance?.dispose();
      rendererRef.current = null;
    };
  }, [corpus]);

  if (webglUnavailable) {
    return (
      <div className="fixed inset-0 flex items-center justify-center p-6 text-center">
        <div className="max-w-sm border border-[#f6dce4]/18 bg-[#0b090a]/90 px-6 py-8">
          <p className="text-xs uppercase tracking-[0.22em] text-[#d796aa]">webgl unavailable</p>
          <p className="mt-3 text-sm leading-relaxed text-[#f6dce4]/80">
            This flower needs WebGL to unfold. Try opening the link in a modern browser with hardware acceleration enabled.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="fixed inset-0 z-0 select-none">
      <canvas
        ref={canvasRef}
        className="block h-full w-full cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'none' }}
        aria-label="Interactive 3D procedural Digital Bouquet of roses, daisies, and tulips composed of glowing monospace characters. Drag to orbit, pinch or scroll to zoom."
      />
    </div>
  );
}

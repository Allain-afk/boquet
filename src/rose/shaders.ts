/**
 * Custom lightweight GLSL ShaderMaterial for single-draw-call instanced glowing glyphs.
 * Renders the full hand-tied Digital Bouquet:
 *  - Velvety roses (dusty mauve-rose + soft blush companion)
 *  - Sculptural tulips (terracotta-apricot, champagne-buttercream, dusty wine-plum)
 *  - Radiant daisies (porcelain-ivory rays + honey-ochre domed discs)
 *  - Serrated rose leaves, arching tulip strap leaves, and tied silk ribbon
 *  - Florist fillers: chartreuse solidago plumes, periwinkle-lavender spikes, pearl baby's-breath clouds
 */

export const ROSE_VERTEX_SHADER = /* glsl */ `
// Per-instance attributes (position, uv, and transform uniforms are injected by THREE.ShaderMaterial)
attribute vec3 aPos0;
attribute vec3 aPosMid;
attribute vec3 aPos1;
attribute vec3 aNorm0;
attribute vec3 aNorm1;
attribute vec4 aPartMeta;   // x: partType (0=stem,1=leaf,2=rose,3=tulip,4=daisyPetal,5=daisyDisc,6=ribbon,7=filler), y: paletteId, z: k, w: uOrV
attribute vec4 aGlyphMeta;  // x: atlasIndex, y: seed, z: revealOrder, w: sOrAngle

uniform float uTime;
uniform float uMotionScale;
uniform float uStemProgress;
uniform float uLeafProgress;
uniform float uBudProgress;
uniform float uBloom;
uniform float uSettleTwinkle;
uniform float uDriftStrength;
uniform float uDriftTime;
uniform float uFastCurl;
uniform float uQuadSize;
uniform float uCellUvScale;
uniform float uAtlasCols;
uniform float uPixelRatio;

varying vec2 vAtlasUv;
varying vec3 vColor;
varying float vAlpha;

// Fast 3D Simplex noise (Ashima / Stefan Gustavson)
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289(i);
  vec4 p = permute(permute(permute(
             i.z + vec4(0.0, i1.z, i2.z, 1.0))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0));

  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

vec3 curlNoise(vec3 p) {
  const float e = 0.085;
  float n1 = snoise(p + vec3(0.0, e, 0.0));
  float n2 = snoise(p - vec3(0.0, e, 0.0));
  float n3 = snoise(p + vec3(0.0, 0.0, e));
  float n4 = snoise(p - vec3(0.0, 0.0, e));
  float n5 = snoise(p + vec3(e, 0.0, 0.0));
  float n6 = snoise(p - vec3(e, 0.0, 0.0));

  float x = (n1 - n2) - (n3 - n4);
  float y = (n3 - n4) - (n5 - n6);
  float z = (n5 - n6) - (n1 - n2);
  return normalize(vec3(x, y, z) + vec3(1e-5));
}

// Lightweight divergence-free analytic swirl for budget mobile GPUs (0 simplex evaluations)
vec3 fastCurlSwirl(vec3 p) {
  float x = sin(p.y * 1.9 + p.z * 1.1) - cos(p.z * 1.7 - p.x * 1.3);
  float y = sin(p.z * 1.8 + p.x * 1.2) - cos(p.x * 1.6 - p.y * 1.4);
  float z = sin(p.x * 1.7 + p.y * 1.3) - cos(p.y * 1.8 - p.z * 1.2);
  return normalize(vec3(x, y, z) + vec3(1e-5));
}

// Quadratic Lagrange interpolation through (0, p0), (0.5, pMid), (1, p1)
vec3 evalQuad(vec3 p0, vec3 pMid, vec3 p1, float t) {
  float a = (1.0 - t) * (1.0 - 2.0 * t);
  float b = 4.0 * t * (1.0 - t);
  float c = t * (2.0 * t - 1.0);
  return p0 * a + pMid * b + p1 * c;
}

vec3 ramp5(vec3 c0, vec3 c1, vec3 c2, vec3 c3, vec3 c4, float l) {
  if (l < 0.25) return mix(c0, c1, l / 0.25);
  if (l < 0.55) return mix(c1, c2, (l - 0.25) / 0.30);
  if (l < 0.82) return mix(c2, c3, (l - 0.55) / 0.27);
  return mix(c3, c4, clamp((l - 0.82) / 0.18, 0.0, 1.0));
}

vec3 rosePetalRamp(float l, float paletteId) {
  // Hero rose: #2b131c -> #6d3448 -> #a65b71 -> #d796aa -> #f6dce4
  vec3 h = ramp5(
    vec3(0.024, 0.007, 0.012),
    vec3(0.153, 0.034, 0.065),
    vec3(0.381, 0.105, 0.165),
    vec3(0.679, 0.305, 0.402),
    vec3(0.922, 0.716, 0.784),
    l
  );
  if (paletteId < 0.5) return h;

  // Companion rose: slightly softer warm blush lift
  vec3 b = ramp5(
    vec3(0.036, 0.012, 0.016),
    vec3(0.205, 0.062, 0.088),
    vec3(0.495, 0.192, 0.242),
    vec3(0.790, 0.455, 0.502),
    vec3(0.960, 0.818, 0.842),
    l
  );
  return b;
}

vec3 tulipRamp(float l, float paletteId) {
  if (paletteId < 0.5) {
    // Terracotta-Apricot: #341518 -> #843a3f -> #c46864 -> #e8ad9e -> #fce2d6
    return ramp5(
      vec3(0.034, 0.008, 0.010),
      vec3(0.231, 0.042, 0.050),
      vec3(0.552, 0.138, 0.127),
      vec3(0.807, 0.418, 0.342),
      vec3(0.973, 0.761, 0.672),
      l
    );
  }
  if (paletteId < 1.5) {
    // Champagne-Buttercream: #2b2119 -> #705947 -> #b49a82 -> #e0ccb6 -> #faf1e4
    return ramp5(
      vec3(0.024, 0.015, 0.010),
      vec3(0.162, 0.100, 0.063),
      vec3(0.456, 0.323, 0.223),
      vec3(0.745, 0.604, 0.468),
      vec3(0.956, 0.880, 0.776),
      l
    );
  }
  // Dusty Wine-Plum: #23101d -> #5b2748 -> #944975 -> #c985ad -> #f2d2e5
  return ramp5(
    vec3(0.017, 0.005, 0.012),
    vec3(0.105, 0.021, 0.065),
    vec3(0.296, 0.067, 0.178),
    vec3(0.584, 0.235, 0.418),
    vec3(0.888, 0.644, 0.784),
    l
  );
}

vec3 daisyPetalRamp(float l) {
  // Porcelain-Ivory: #262328 -> #68636b -> #aca6ae -> #e3dde2 -> #fbf8f6
  return ramp5(
    vec3(0.020, 0.017, 0.021),
    vec3(0.138, 0.125, 0.147),
    vec3(0.412, 0.381, 0.423),
    vec3(0.768, 0.723, 0.760),
    vec3(0.965, 0.940, 0.922),
    l
  );
}

vec3 daisyDiscRamp(float l) {
  // Antique Honey-Ochre: #33200a -> #7d5419 -> #c49238 -> #e8c470 -> #f9e8bc
  return ramp5(
    vec3(0.033, 0.014, 0.003),
    vec3(0.205, 0.089, 0.010),
    vec3(0.552, 0.287, 0.039),
    vec3(0.807, 0.552, 0.162),
    vec3(0.947, 0.807, 0.503),
    l
  );
}

vec3 stemLeafRamp(float l, float isStrapLeaf) {
  // Sage-Celadon: #16221a -> #4e7257 -> #9bc2a3
  vec3 c0 = vec3(0.008, 0.016, 0.010);
  vec3 c1 = isStrapLeaf > 0.5 ? vec3(0.062, 0.148, 0.088) : vec3(0.076, 0.168, 0.095);
  vec3 c2 = isStrapLeaf > 0.5 ? vec3(0.285, 0.482, 0.338) : vec3(0.328, 0.539, 0.366);
  if (l < 0.52) return mix(c0, c1, l / 0.52);
  return mix(c1, c2, clamp((l - 0.52) / 0.48, 0.0, 1.0));
}

vec3 ribbonRamp(float l) {
  // Muted Dusty-Champagne Silk: #24171c -> #5c3d48 -> #9e7382 -> #d6b4c0
  vec3 c0 = vec3(0.018, 0.009, 0.012);
  vec3 c1 = vec3(0.107, 0.047, 0.065);
  vec3 c2 = vec3(0.342, 0.171, 0.223);
  vec3 c3 = vec3(0.672, 0.456, 0.527);
  if (l < 0.35) return mix(c0, c1, l / 0.35);
  if (l < 0.72) return mix(c1, c2, (l - 0.35) / 0.37);
  return mix(c2, c3, clamp((l - 0.72) / 0.28, 0.0, 1.0));
}

vec3 fillerRamp(float l, float paletteId) {
  if (paletteId < 0.5) {
    // Chartreuse-Gold Solidago / Alchemilla: #1b2411 -> #526629 -> #94ab44 -> #cad46c -> #eef0a8
    return ramp5(
      vec3(0.012, 0.018, 0.005),
      vec3(0.084, 0.133, 0.023),
      vec3(0.296, 0.407, 0.058),
      vec3(0.591, 0.658, 0.150),
      vec3(0.855, 0.871, 0.391),
      l
    );
  }
  if (paletteId < 1.5) {
    // Dusty Periwinkle-Lavender spikes: #18162b -> #454278 -> #7c7ab8 -> #b4b4e2 -> #e0e0f7
    return ramp5(
      vec3(0.009, 0.008, 0.024),
      vec3(0.060, 0.054, 0.188),
      vec3(0.201, 0.195, 0.485),
      vec3(0.456, 0.456, 0.761),
      vec3(0.745, 0.745, 0.928),
      l
    );
  }
  // Airy Baby's-Breath Pearl clouds: #292226 -> #73666e -> #b8acb2 -> #e6dfe2 -> #fcf8fa
  return ramp5(
    vec3(0.022, 0.016, 0.019),
    vec3(0.171, 0.133, 0.156),
    vec3(0.485, 0.418, 0.450),
    vec3(0.790, 0.738, 0.760),
    vec3(0.976, 0.940, 0.956),
    l
  );
}

void main() {
  float partType = aPartMeta.x;
  float paletteId = aPartMeta.y;
  float k = aPartMeta.z;
  float uOrV = aPartMeta.w;

  float atlasIndex = aGlyphMeta.x;
  float seed = aGlyphMeta.y;
  float revealOrder = aGlyphMeta.z;
  float sOrAngle = aGlyphMeta.w;

  vec3 pos = aPos0;
  vec3 normal = normalize(aNorm0 + vec3(1e-5));
  float reveal = 0.0;
  float opening = 0.0;

  if (partType < 0.5) {
    // 0: STEMS
    pos = aPos0;
    normal = normalize(aNorm0 + vec3(1e-5));
    reveal = smoothstep(revealOrder - 0.08, revealOrder + 0.06, uStemProgress * 1.12 - 0.04);
  } else if (partType < 1.5) {
    // 1: LEAVES (serrated rose leaves + tulip strap leaves)
    float localUnfold = smoothstep(paletteId * 0.12, 0.78 + paletteId * 0.12, uLeafProgress);
    pos = evalQuad(aPos0, aPosMid, aPos1, localUnfold);
    normal = normalize(mix(aNorm0, aNorm1, localUnfold) + vec3(1e-5));
    float flutter = 0.022 * uOrV * uOrV * sin(1.35 * uTime + sOrAngle * 2.0 + uOrV * 3.2) * localUnfold * uMotionScale;
    pos.y += flutter;
    reveal = smoothstep(revealOrder - 0.10, revealOrder + 0.06, uLeafProgress * 1.18 - 0.04);
  } else if (partType < 2.5) {
    // 2: ROSE PETALS
    opening = smoothstep(0.0, 0.55, uBloom - 0.45 * (1.0 - k));
    pos = evalQuad(aPos0, aPosMid, aPos1, opening);
    normal = normalize(mix(aNorm0, aNorm1, opening) + vec3(1e-5));
    float ruffle = sin(5.0 * sOrAngle + 9.0 * k + 0.9 * uTime * uMotionScale) * (uOrV * uOrV * uOrV) * k;
    pos += normal * (0.018 * ruffle);
    pos.y += 0.012 * ruffle;
    reveal = smoothstep(revealOrder - 0.12, revealOrder + 0.07, uBudProgress * 1.24 - 0.06);
  } else if (partType < 3.5) {
    // 3: TULIP PETALS
    opening = smoothstep(0.0, 0.72, uBloom - 0.18 * k);
    pos = evalQuad(aPos0, aPosMid, aPos1, opening);
    normal = normalize(mix(aNorm0, aNorm1, opening) + vec3(1e-5));
    float breath = sin(1.1 * uTime * uMotionScale + paletteId * 1.9 + uOrV * 2.0) * 0.008 * uOrV;
    pos += normal * breath;
    reveal = smoothstep(revealOrder - 0.12, revealOrder + 0.07, uBudProgress * 1.24 - 0.06);
  } else if (partType < 4.5) {
    // 4: DAISY RAY PETALS
    opening = smoothstep(0.08, 0.85, uBloom - 0.15 * k);
    pos = evalQuad(aPos0, aPosMid, aPos1, opening);
    normal = normalize(mix(aNorm0, aNorm1, opening) + vec3(1e-5));
    float rayFlutter = sin(1.8 * uTime * uMotionScale + sOrAngle * 2.2 + k * 7.0) * 0.012 * uOrV * uOrV * opening;
    pos.y += rayFlutter;
    reveal = smoothstep(revealOrder - 0.12, revealOrder + 0.07, uBudProgress * 1.24 - 0.06);
  } else if (partType < 5.5) {
    // 5: DAISY GOLDEN DISC
    opening = smoothstep(0.04, 0.78, uBloom - 0.15 * k);
    pos = evalQuad(aPos0, aPosMid, aPos1, opening);
    normal = normalize(mix(aNorm0, aNorm1, opening) + vec3(1e-5));
    reveal = smoothstep(revealOrder - 0.10, revealOrder + 0.07, uBudProgress * 1.24 - 0.06);
  } else if (partType < 6.5) {
    // 6: SILK RIBBON
    pos = aPos0;
    normal = normalize(aNorm0 + vec3(1e-5));
    float tailSwing = sin(1.1 * uTime * uMotionScale + uOrV * 3.0) * 0.014 * uOrV * uOrV;
    pos.z += tailSwing;
    reveal = smoothstep(revealOrder - 0.08, revealOrder + 0.06, uStemProgress * 1.12 - 0.04);
  } else {
    // 7: BOUQUET FILLERS (solidago plumes, lavender spikes, baby's-breath clouds)
    opening = smoothstep(0.06, 0.88, uBloom - 0.14 * k);
    pos = evalQuad(aPos0, aPosMid, aPos1, opening);
    normal = normalize(mix(aNorm0, aNorm1, opening) + vec3(1e-5));
    pos.y += 0.016 * sin(1.9 * uTime * uMotionScale + seed * 19.0 + uOrV * 3.0) * (0.35 + 0.65 * opening);
    float fillerProg = clamp(uLeafProgress * 0.45 + uBudProgress * 0.65, 0.0, 1.0);
    reveal = smoothstep(revealOrder - 0.12, revealOrder + 0.08, fillerProg * 1.18 - 0.06);
  }

  // Early off-screen cull: skip lighting, drift, and fragment work for unrevealed glyphs
  if (reveal < 0.015) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    vAtlasUv = vec2(0.0);
    vColor = vec3(0.0);
    vAlpha = 0.0;
    return;
  }

  // Cohesive gentle breeze anchored around the tied silk ribbon waist (y = -1.15)
  float swayLever = max(0.0, pos.y + 1.15);
  pos.x += 0.015 * sin(0.8 * uTime + pos.z * 0.65) * swayLever * uMotionScale;
  pos.z += 0.008 * cos(0.65 * uTime + pos.x * 0.55) * swayLever * uMotionScale;

  vec3 homePos = pos;

  // Delicate pre-settle shimmer/lift near end of bloom opening
  float settleLift = uSettleTwinkle * smoothstep(0.35, 1.0, uOrV) * (0.016 + 0.024 * seed);
  pos += normal * settleLift;

  // Curl-noise particle dissolve (drift) on outer rims of roses, tulips, daisies & leaf tips
  float driftAlpha = 1.0;
  float driftGlow = 0.0;
  bool isRoseRim = (partType > 1.5 && partType < 2.5) && (uOrV > 0.68) && (k > 0.35) && (fract(seed * 17.37) < 0.22);
  bool isTulipLip = (partType > 2.5 && partType < 3.5) && (uOrV > 0.74) && (fract(seed * 23.19) < 0.19);
  bool isDaisyTip = (partType > 3.5 && partType < 4.5) && (uOrV > 0.70) && (fract(seed * 31.47) < 0.24);
  bool isLeafTip = (partType > 0.5 && partType < 1.5) && (uOrV > 0.82) && (fract(seed * 29.13) < 0.09);
  bool isFillerTip = (partType > 6.5) && (uOrV > 0.62) && (fract(seed * 41.23) < 0.18);

  if (uDriftStrength > 0.001 && (isRoseRim || isTulipLip || isDaisyTip || isLeafTip || isFillerTip)) {
    float cycle = 6.4;
    float phaseOffset = fract(seed * 13.73) * cycle;
    float age = mod(uDriftTime + phaseOffset, cycle) - 1.25;

    if (age > 0.0 && age < 4.4) {
      float a = age * uDriftStrength;
      vec3 push = normal * (0.25 * a + 0.05 * a * a);
      vec3 rise = vec3(0.0, 0.16, 0.0) * pow(a, 1.5);
      vec3 swirlInput = homePos * 1.6 + vec3(seed * 7.31, uDriftTime * 0.12, seed * 3.17);
      vec3 swirlDir = uFastCurl > 0.5 ? fastCurlSwirl(swirlInput) : curlNoise(swirlInput);
      vec3 wind = 0.30 * a * swirlDir;
      pos += (push + rise + wind) * uMotionScale;
      driftAlpha = 1.0 - smoothstep(1.2, 3.4, age);
      driftGlow = smoothstep(0.0, 0.65, age) * (1.0 - smoothstep(1.4, 3.4, age));
    } else if (age >= 4.4) {
      driftAlpha = smoothstep(4.4, 5.0, age);
    }

    if (driftAlpha < 0.02) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      vAtlasUv = vec2(0.0);
      vColor = vec3(0.0);
      vAlpha = 0.0;
      return;
    }
  }

  vec4 mvCenter = modelViewMatrix * vec4(pos, 1.0);
  vec3 worldPos = (modelMatrix * vec4(pos, 1.0)).xyz;
  vec3 worldNorm = normalize(mat3(modelMatrix) * normal + vec3(1e-5));
  vec3 viewDir = normalize(cameraPosition - worldPos + vec3(1e-5));

  float frontSign = dot(worldNorm, viewDir) >= 0.0 ? 1.0 : -1.0;
  vec3 N = worldNorm * frontSign;

  // Editorial key + warm rim + soft fill lighting
  vec3 keyDir = normalize(vec3(-0.55, 0.72, 0.68));
  vec3 rimDir = normalize(vec3(0.62, 0.48, -0.62));
  vec3 fillDir = normalize(vec3(0.25, -0.35, 0.55));

  float keyWrap = clamp((dot(N, keyDir) + 0.48) / 1.48, 0.0, 1.0);
  float keyLight = pow(keyWrap, 1.15);
  float backRim = pow(clamp(1.0 - abs(dot(worldNorm, viewDir)), 0.0, 1.0), 2.1);
  float warmRim = pow(clamp(dot(N, rimDir) * 0.5 + 0.5, 0.0, 1.0), 2.4);
  float fillLight = clamp(dot(N, fillDir) * 0.5 + 0.5, 0.0, 1.0);

  vec3 color;
  float edgeGlow = 0.0;

  if (partType > 1.5 && partType < 2.5) {
    // ROSES: velvety mauve-rose with deep core AO
    float coreAO = mix(0.28, 1.0, smoothstep(0.0, 0.78, k * 0.72 + uOrV * 0.58));
    float lowerShade = mix(0.58, 1.0, smoothstep(0.05, 0.68, uOrV));
    float outerMargin = smoothstep(0.72, 1.0, uOrV) * (0.35 + 0.65 * k);
    float sideFeather = smoothstep(0.68, 1.0, abs(sOrAngle)) * 0.35;
    float subsurface = pow(clamp(dot(-viewDir, keyDir) * 0.5 + 0.5, 0.0, 1.0), 2.2) * (outerMargin + sideFeather * 0.5);

    float lum = 0.08 + 0.64 * keyLight + 0.16 * fillLight + 0.24 * backRim * outerMargin + 0.14 * warmRim * k;
    lum *= coreAO * lowerShade;
    lum += outerMargin * (0.14 + 0.16 * opening) + subsurface * 0.18;
    lum = clamp(lum, 0.04, 1.0);

    color = rosePetalRamp(lum, paletteId);
    edgeGlow = outerMargin * (0.12 + 0.16 * backRim) + driftGlow * 0.42;
    color = mix(color, vec3(0.95, 0.80, 0.86), clamp(edgeGlow * 0.48, 0.0, 0.60));
    color *= (1.0 + edgeGlow * 0.24);
  } else if (partType > 2.5 && partType < 3.5) {
    // TULIPS: silky cupped chalice shading
    float cupAO = mix(0.38, 1.0, smoothstep(0.0, 0.68, uOrV));
    float rimLip = smoothstep(0.72, 1.0, uOrV);
    float subsurface = pow(clamp(dot(-viewDir, keyDir) * 0.5 + 0.5, 0.0, 1.0), 2.0) * (0.28 + 0.72 * uOrV);

    float lum = (0.10 + 0.66 * keyLight + 0.16 * fillLight + 0.26 * backRim + 0.18 * warmRim) * cupAO;
    lum += rimLip * (0.16 + 0.10 * opening) + subsurface * 0.15;
    lum = clamp(lum, 0.05, 1.0);

    color = tulipRamp(lum, paletteId);
    edgeGlow = rimLip * 0.14 + driftGlow * 0.42;
    color *= (1.0 + edgeGlow * 0.22);
  } else if (partType > 3.5 && partType < 4.5) {
    // DAISY RAY PETALS: crisp porcelain-ivory with warm golden bounce at base
    float baseBounce = 1.0 - smoothstep(0.0, 0.24, uOrV);
    float tipGlow = smoothstep(0.72, 1.0, uOrV);
    float lum = 0.24 + 0.56 * keyLight + 0.16 * fillLight + 0.18 * backRim + tipGlow * 0.14;
    lum = clamp(lum, 0.18, 1.0);

    color = daisyPetalRamp(lum);
    color = mix(color, vec3(0.86, 0.64, 0.22), baseBounce * 0.36);
    edgeGlow = tipGlow * 0.10 + driftGlow * 0.36;
  } else if (partType > 4.5 && partType < 5.5) {
    // DAISY GOLDEN DISC: textured honey-ochre cushion
    float stipple = 0.82 + 0.34 * sin(seed * 91.3 + uOrV * 14.0);
    float domeShade = mix(0.68, 1.08, 1.0 - uOrV * 0.55);
    float lum = (0.22 + 0.62 * keyLight + 0.16 * fillLight) * domeShade * stipple;
    lum = clamp(lum, 0.12, 1.0);
    color = daisyDiscRamp(lum);
  } else if (partType > 5.5 && partType < 6.5) {
    // SILK RIBBON: muted dusty-champagne satin sheen
    float satin = pow(clamp(dot(N, normalize(keyDir + viewDir)), 0.0, 1.0), 6.0) * 0.34;
    float lum = clamp(0.14 + 0.58 * keyLight + 0.16 * fillLight + 0.22 * backRim + satin, 0.08, 1.0);
    color = ribbonRamp(lum);
  } else if (partType > 6.5) {
    // BOUQUET FILLERS: feathery chartreuse solidago, lavender spikes & pearl baby's-breath
    float tipLift = smoothstep(0.35, 1.0, uOrV) * 0.18;
    float depthFade = mix(0.68, 1.0, smoothstep(0.0, 0.55, uOrV));
    float lum = (0.18 + 0.62 * keyLight + 0.16 * fillLight + 0.20 * backRim + tipLift) * depthFade;
    lum = clamp(lum, 0.10, 1.0);
    color = fillerRamp(lum, paletteId);
    edgeGlow = tipLift * 0.55 + driftGlow * 0.45;
    color *= (1.0 + driftGlow * 0.28);
  } else {
    // STEMS & LEAVES: muted sage-celadon
    float underBouquetAO = smoothstep(-0.35, 0.22, worldPos.y);
    float stemAO = partType < 0.5 ? mix(1.0, 0.48, underBouquetAO * 0.72) : mix(0.62, 1.0, smoothstep(0.0, 0.38, uOrV));
    float midribHighlight = partType > 0.5 ? (1.0 - smoothstep(0.0, 0.18, abs(sOrAngle))) * 0.15 : 0.0;
    float edgeLip = partType > 0.5 ? smoothstep(0.76, 1.0, abs(sOrAngle)) * 0.14 : 0.0;
    float lum = (0.14 + 0.58 * keyLight + 0.14 * fillLight + 0.20 * backRim + midribHighlight + edgeLip) * stemAO;
    lum = clamp(lum, 0.06, 0.96);
    color = stemLeafRamp(lum, partType > 0.5 ? paletteId : 0.0);
    color = mix(color, vec3(0.60, 0.78, 0.64), driftGlow * 0.35);
  }

  float baseWeight = seed < 0.2 ? 0.42 : 0.84;
  float twinkle = 1.0 + 0.11 * sin(uTime * (1.2 + seed * 1.4) + seed * 62.8) * uMotionScale;
  float alpha = clamp(reveal * driftAlpha * (0.48 + 0.52 * baseWeight) * twinkle, 0.0, 1.0);
  if (driftGlow > 0.01) {
    alpha = max(alpha, reveal * driftAlpha * 0.92);
  }

  float revealScale = mix(0.45, 1.0, reveal);
  float distBoost = clamp(1.0 / max(1.15, -mvCenter.z * 0.22), 0.78, 1.24);
  float driftScale = mix(1.0, 0.72, clamp(driftGlow * 0.8, 0.0, 1.0));
  float fillerScale = partType > 6.5 ? 0.86 : 1.0;
  float quadSize = uQuadSize * revealScale * driftScale * distBoost * fillerScale * (1.0 + 0.05 * edgeGlow);
  float minDprScale = mix(1.08, 1.0, smoothstep(1.0, 2.0, uPixelRatio));
  quadSize *= minDprScale;

  mvCenter.xy += position.xy * quadSize;
  gl_Position = projectionMatrix * mvCenter;

  float col = mod(atlasIndex, uAtlasCols);
  float row = floor(atlasIndex / uAtlasCols);
  vec2 cellOrigin = vec2(col, row) * uCellUvScale;
  float pad = uCellUvScale * 0.03;
  vec2 innerUv = vec2(uv.x, 1.0 - uv.y);
  vAtlasUv = cellOrigin + vec2(pad) + innerUv * (uCellUvScale - 2.0 * pad);

  // Convert linear -> sRGB once per vertex instead of per fragment
  vColor = pow(clamp(color * (0.78 + 0.28 * baseWeight), 0.0, 1.0), vec3(1.0 / 2.2));
  vAlpha = alpha;
}
`;

export const ROSE_FRAGMENT_SHADER = /* glsl */ `
precision mediump float;

uniform sampler2D uAtlas;

varying vec2 vAtlasUv;
varying vec3 vColor;
varying float vAlpha;

void main() {
  float mask = texture2D(uAtlas, vAtlasUv).a;
  float alpha = mask * vAlpha;
  if (alpha < 0.14) discard;

  gl_FragColor = vec4(vColor * (0.96 + 0.08 * mask), alpha);
}
`;

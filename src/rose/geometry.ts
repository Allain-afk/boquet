/**
 * Pure procedural Digital Bouquet geometry (Float32Array grids, zero external assets).
 * Hand-tied arrangement:
 *  - 2 velvety roses (hero dusty mauve-rose + companion soft blush rose)
 *  - 3 sculptural tulips (terracotta-apricot, champagne-buttercream, dusty wine-plum)
 *  - 4 radiant daisies (porcelain-ivory rays + honey-ochre domed discs)
 *  - 3 serrated rose leaves + 4 sweeping concave tulip strap leaves
 *  - 1 tied silk ribbon collar with 2 curving cascading tails
 */

export const GOLDEN = Math.PI * (3 - Math.sqrt(5)); // ~137.508 deg

export const STEM_ROWS = 90;
export const STEM_SEGMENTS = 18;
export const STEM_Y_MIN = -1.95;
export const STEM_Y_MAX = 0.03;

export const LEAF_SPECS: ReadonlyArray<readonly [y0: number, heading: number, length: number, lift: number]> = [
  [-0.78, 1.30, 0.80, 0.50],
  [-1.18, -1.25, 0.88, 0.46],
  [-1.45, 0.70, 0.62, 0.62],
];
export const LEAF_U_STEPS = 70;
export const LEAF_S_STEPS = 25;

export const PETALS = 42;
export const WIDTH_STEPS = 44;
export const LENGTH_STEPS = 36;

export const PART_STEM = 0;
export const PART_LEAF = 1;
export const PART_ROSE_PETAL = 2;
export const PART_TULIP_PETAL = 3;
export const PART_DAISY_PETAL = 4;
export const PART_DAISY_DISC = 5;
export const PART_RIBBON = 6;
export const PART_FILLER = 7;

// Kept as alias for compatibility
export const PART_PETAL = PART_ROSE_PETAL;

export const WAIST_Y = -1.15;
export const BASE_Y = -2.02;

export interface SurfaceGrid {
  positions: Float32Array;
  normals: Float32Array;
  rows: number;
  cols: number;
  partType: number;
  partIndex: number;
  metaK: number;
  uValues: Float32Array;
  sValues: Float32Array;
  heading: number;
  paletteId: number;
  flowerIndex: number;
}

export interface BouquetMorphItem {
  grid0: SurfaceGrid;
  gridMid: SurfaceGrid;
  grid1: SurfaceGrid;
  wrapCols: boolean;
  densityScale: number;
}

export type BouquetFlowerKind = 'rose' | 'tulip' | 'daisy';

export interface BouquetFlowerSpec {
  id: string;
  kind: BouquetFlowerKind;
  paletteId: number;
  head: readonly [number, number, number];
  up: readonly [number, number, number];
  yaw: number;
  scale: number;
  bloomDelay: number;
  stemRadiusBase: number;
}

export const BOUQUET_SPECS: ReadonlyArray<BouquetFlowerSpec> = [
  // Hero Rose (center-front focal point)
  {
    id: 'hero-rose',
    kind: 'rose',
    paletteId: 0,
    head: [0.0, 0.22, 0.1],
    up: [0.05, 1.0, 0.15],
    yaw: 0.25,
    scale: 0.8,
    bloomDelay: 0.0,
    stemRadiusBase: 0.044,
  },
  // Companion Rose (warm soft blush, right-mid)
  {
    id: 'companion-rose',
    kind: 'rose',
    paletteId: 1,
    head: [0.76, 0.08, -0.34],
    up: [0.38, 0.9, -0.18],
    yaw: 1.85,
    scale: 0.58,
    bloomDelay: 0.08,
    stemRadiusBase: 0.038,
  },
  // Tulip 1 (Terracotta-Apricot, tall left-back)
  {
    id: 'tulip-terracotta',
    kind: 'tulip',
    paletteId: 0,
    head: [-0.78, 0.42, -0.26],
    up: [-0.28, 0.95, -0.1],
    yaw: 0.42,
    scale: 0.9,
    bloomDelay: 0.04,
    stemRadiusBase: 0.041,
  },
  // Tulip 2 (Champagne-Buttercream, front-left)
  {
    id: 'tulip-champagne',
    kind: 'tulip',
    paletteId: 1,
    head: [-0.78, -0.1, 0.56],
    up: [-0.36, 0.86, 0.34],
    yaw: 1.12,
    scale: 0.82,
    bloomDelay: 0.12,
    stemRadiusBase: 0.039,
  },
  // Tulip 3 (Dusty Wine-Plum, tall right-back)
  {
    id: 'tulip-plum',
    kind: 'tulip',
    paletteId: 2,
    head: [0.48, 0.62, -0.58],
    up: [0.24, 0.94, -0.24],
    yaw: 2.35,
    scale: 0.86,
    bloomDelay: 0.06,
    stemRadiusBase: 0.04,
  },
  // Daisy 1 (Front-right)
  {
    id: 'daisy-front-right',
    kind: 'daisy',
    paletteId: 0,
    head: [0.78, -0.12, 0.54],
    up: [0.44, 0.82, 0.36],
    yaw: 0.3,
    scale: 0.82,
    bloomDelay: 0.1,
    stemRadiusBase: 0.032,
  },
  // Daisy 2 (Upper-left airy)
  {
    id: 'daisy-upper-left',
    kind: 'daisy',
    paletteId: 0,
    head: [-0.48, 0.78, 0.26],
    up: [-0.26, 0.94, 0.2],
    yaw: 1.05,
    scale: 0.72,
    bloomDelay: 0.14,
    stemRadiusBase: 0.03,
  },
  // Daisy 3 (Upper-right airy)
  {
    id: 'daisy-upper-right',
    kind: 'daisy',
    paletteId: 0,
    head: [0.34, 0.84, 0.18],
    up: [0.22, 0.96, 0.16],
    yaw: 2.15,
    scale: 0.68,
    bloomDelay: 0.16,
    stemRadiusBase: 0.029,
  },
  // Daisy 4 (Back-left balance)
  {
    id: 'daisy-back-left',
    kind: 'daisy',
    paletteId: 0,
    head: [-0.64, 0.14, -0.82],
    up: [-0.36, 0.84, -0.42],
    yaw: 0.75,
    scale: 0.78,
    bloomDelay: 0.12,
    stemRadiusBase: 0.031,
  },
];

export function clamp(x: number, min: number, max: number): number {
  return x < min ? min : x > max ? max : x;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function stemBend(y: number, t = 0): number {
  return 0.1 * Math.sin(1.1 * y) + 0.012 * Math.sin(0.8 * t) * y;
}

export function stemCenterline(y: number, t = 0): [number, number, number] {
  return [stemBend(y, t), y, 0.05 * Math.cos(1.4 * y) - 0.05];
}

export function stemRadius(y: number): number {
  return 0.048 + 0.065 * Math.pow(smoothstep(-0.22, 0.03, y), 1.5);
}

function normalize3(x: number, y: number, z: number): [number, number, number] {
  const len = Math.hypot(x, y, z);
  if (len < 1e-8) return [0, 1, 0];
  return [x / len, y / len, z / len];
}

function cross3(
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number
): [number, number, number] {
  return [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
}

function evalCubicBezier(
  p0: readonly [number, number, number],
  p1: readonly [number, number, number],
  p2: readonly [number, number, number],
  p3: readonly [number, number, number],
  t: number
): [number, number, number] {
  const u = 1 - t;
  const u2 = u * u;
  const t2 = t * t;
  const w0 = u2 * u;
  const w1 = 3 * u2 * t;
  const w2 = 3 * u * t2;
  const w3 = t2 * t;
  return [
    w0 * p0[0] + w1 * p1[0] + w2 * p2[0] + w3 * p3[0],
    w0 * p0[1] + w1 * p1[1] + w2 * p2[1] + w3 * p3[1],
    w0 * p0[2] + w1 * p1[2] + w2 * p2[2] + w3 * p3[2],
  ];
}

function computeGridNormals(
  positions: Float32Array,
  rows: number,
  cols: number,
  wrapCols: boolean,
  flip = false
): Float32Array {
  const normals = new Float32Array(rows * cols * 3);
  const sign = flip ? -1 : 1;

  for (let r = 0; r < rows; r++) {
    const r0 = Math.max(0, r - 1);
    const r1 = Math.min(rows - 1, r + 1);
    for (let c = 0; c < cols; c++) {
      let c0: number;
      let c1: number;
      if (wrapCols) {
        c0 = (c - 1 + cols) % cols;
        c1 = (c + 1) % cols;
      } else {
        c0 = Math.max(0, c - 1);
        c1 = Math.min(cols - 1, c + 1);
      }

      const iL = (r * cols + c0) * 3;
      const iR = (r * cols + c1) * 3;
      const iD = (r0 * cols + c) * 3;
      const iU = (r1 * cols + c) * 3;

      const dsx = positions[iR] - positions[iL];
      const dsy = positions[iR + 1] - positions[iL + 1];
      const dsz = positions[iR + 2] - positions[iL + 2];

      const dvx = positions[iU] - positions[iD];
      const dvy = positions[iU + 1] - positions[iD + 1];
      const dvz = positions[iU + 2] - positions[iD + 2];

      const [nx, ny, nz] = cross3(dsx, dsy, dsz, dvx, dvy, dvz);
      const [ux, uy, uz] = normalize3(nx * sign, ny * sign, nz * sign);

      const out = (r * cols + c) * 3;
      normals[out] = ux;
      normals[out + 1] = uy;
      normals[out + 2] = uz;
    }
  }

  return normals;
}

/**
 * Rigid orthonormal transform mapping local (+Y up) coordinates onto a bouquet flower head frame.
 */
export function transformGrid(
  grid: SurfaceGrid,
  origin: readonly [number, number, number],
  upDir: readonly [number, number, number],
  yaw: number,
  scale: number,
  overrides?: {
    partType?: number;
    paletteId?: number;
    flowerIndex?: number;
    metaK?: number;
  }
): SurfaceGrid {
  const [ux, uy, uz] = normalize3(upDir[0], upDir[1], upDir[2]);
  const ref: [number, number, number] = Math.abs(uz) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  const [bx, by, bz] = normalize3(...cross3(ux, uy, uz, ref[0], ref[1], ref[2]));
  const [fx, fy, fz] = normalize3(...cross3(bx, by, bz, ux, uy, uz));

  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);

  // Rotate (right, forward) around up by yaw
  const rx = bx * cosY + fx * sinY;
  const ry = by * cosY + fy * sinY;
  const rz = bz * cosY + fz * sinY;

  const gx = -bx * sinY + fx * cosY;
  const gy = -by * sinY + fy * cosY;
  const gz = -bz * sinY + fz * cosY;

  const positions = new Float32Array(grid.positions.length);
  const normals = new Float32Array(grid.normals.length);

  for (let i = 0; i < grid.positions.length; i += 3) {
    const px = grid.positions[i];
    const py = grid.positions[i + 1];
    const pz = grid.positions[i + 2];

    positions[i] = origin[0] + scale * (px * rx + py * ux + pz * gx);
    positions[i + 1] = origin[1] + scale * (px * ry + py * uy + pz * gy);
    positions[i + 2] = origin[2] + scale * (px * rz + py * uz + pz * gz);

    const nx = grid.normals[i];
    const ny = grid.normals[i + 1];
    const nz = grid.normals[i + 2];

    const tnx = nx * rx + ny * ux + nz * gx;
    const tny = nx * ry + ny * uy + nz * gy;
    const tnz = nx * rz + ny * uz + nz * gz;
    const nLen = Math.hypot(tnx, tny, tnz) || 1;
    normals[i] = tnx / nLen;
    normals[i + 1] = tny / nLen;
    normals[i + 2] = tnz / nLen;
  }

  return {
    positions,
    normals,
    rows: grid.rows,
    cols: grid.cols,
    partType: overrides?.partType ?? grid.partType,
    partIndex: grid.partIndex,
    metaK: overrides?.metaK ?? grid.metaK,
    uValues: grid.uValues,
    sValues: grid.sValues,
    heading: grid.heading + yaw,
    paletteId: overrides?.paletteId ?? grid.paletteId,
    flowerIndex: overrides?.flowerIndex ?? grid.flowerIndex,
  };
}

/**
 * Single rose stem (kept for compatibility).
 */
export function growStem(t = 0): SurfaceGrid {
  const rows = STEM_ROWS;
  const cols = STEM_SEGMENTS;
  const positions = new Float32Array(rows * cols * 3);
  const uValues = new Float32Array(rows);
  const sValues = new Float32Array(cols);

  for (let c = 0; c < cols; c++) sValues[c] = (c / cols) * 2 - 1;

  const centers: Array<[number, number, number]> = new Array(rows);
  for (let r = 0; r < rows; r++) {
    const u = r / (rows - 1);
    uValues[r] = u;
    const y = lerp(STEM_Y_MIN, STEM_Y_MAX, u);
    centers[r] = stemCenterline(y, t);
  }

  for (let r = 0; r < rows; r++) {
    const r0 = Math.max(0, r - 1);
    const r1 = Math.min(rows - 1, r + 1);
    const [cx, cy, cz] = centers[r];
    const [tx, ty, tz] = normalize3(
      centers[r1][0] - centers[r0][0],
      centers[r1][1] - centers[r0][1],
      centers[r1][2] - centers[r0][2]
    );

    const [nx, ny, nz] = normalize3(...cross3(tx, ty, tz, 0, 0, 1));
    const [bx, by, bz] = normalize3(...cross3(tx, ty, tz, nx, ny, nz));

    const rad = stemRadius(cy);
    for (let c = 0; c < cols; c++) {
      const theta = (c / cols) * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const out = (r * cols + c) * 3;
      positions[out] = cx + rad * (cosT * nx + sinT * bx);
      positions[out + 1] = cy + rad * (cosT * ny + sinT * by);
      positions[out + 2] = cz + rad * (cosT * nz + sinT * bz);
    }
  }

  const normals = computeGridNormals(positions, rows, cols, true, false);
  for (let r = 0; r < rows; r++) {
    const [cx, cy, cz] = centers[r];
    for (let c = 0; c < cols; c++) {
      const i = (r * cols + c) * 3;
      const dot =
        (positions[i] - cx) * normals[i] +
        (positions[i + 1] - cy) * normals[i + 1] +
        (positions[i + 2] - cz) * normals[i + 2];
      if (dot < 0) {
        normals[i] = -normals[i];
        normals[i + 1] = -normals[i + 1];
        normals[i + 2] = -normals[i + 2];
      }
    }
  }

  return {
    positions,
    normals,
    rows,
    cols,
    partType: PART_STEM,
    partIndex: 0,
    metaK: 0,
    uValues,
    sValues,
    heading: 0,
    paletteId: 0,
    flowerIndex: 0,
  };
}

/**
 * Evaluates a single serrated leaf blade at morph state `unfold` [0, 1].
 */
export function buildLeafGrid(
  leafIndex: number,
  unfold = 1.0,
  t = 0,
  includeFlutter = true
): SurfaceGrid {
  const [y0, heading, length, lift] = LEAF_SPECS[leafIndex];
  const rows = LEAF_U_STEPS;
  const cols = LEAF_S_STEPS;
  const positions = new Float32Array(rows * cols * 3);
  const uValues = new Float32Array(rows);
  const sValues = new Float32Array(cols);

  const [sx, sy, sz] = stemCenterline(y0, includeFlutter ? t : 0);
  const attachRad = stemRadius(y0) * 0.85;
  const dirX = Math.cos(heading);
  const dirZ = Math.sin(heading);
  const sideX = -dirZ;
  const sideZ = dirX;

  const baseX = sx + dirX * attachRad;
  const baseY = sy;
  const baseZ = sz + dirZ * attachRad;

  const curlScale = lerp(0.14, 1.0, unfold);
  const widthScale = lerp(0.28, 1.0, smoothstep(0.0, 0.85, unfold));
  const lengthScale = lerp(0.22, 1.0, smoothstep(0.0, 0.9, unfold));
  const verticalFold = lerp(0.65, 0.0, unfold);

  for (let c = 0; c < cols; c++) sValues[c] = (c / (cols - 1)) * 2 - 1;

  for (let r = 0; r < rows; r++) {
    const u = r / (rows - 1);
    uValues[r] = u;

    const saw = Math.abs(((u * 11) % 1) - 0.5);
    const width =
      0.27 *
      Math.pow(Math.sin(Math.PI * u), 0.75) *
      (1 + 0.1 * saw) *
      (length / 0.82) *
      widthScale;

    const effLen = length * lengthScale;
    const reach = effLen * u * curlScale;
    const archY =
      effLen * (lift * u * (1 - 0.58 * u) - 0.16 * u * u) * lerp(0.35, 1.0, unfold) +
      effLen * u * verticalFold;
    const flutter = includeFlutter
      ? 0.022 * u * u * Math.sin(1.4 * t + heading * 2.0 + u * 3.0) * unfold
      : 0;
    const midY = archY + flutter;

    for (let c = 0; c < cols; c++) {
      const s = sValues[c];
      const lat = s * width;
      const cupY =
        0.065 * length * Math.pow(Math.abs(s), 1.6) * Math.sin(Math.PI * u) +
        (1 - unfold) * 0.06 * Math.abs(s) * Math.sin(Math.PI * u);
      const edgeSweep = -0.025 * Math.pow(Math.abs(s), 2) * u * unfold;

      const out = (r * cols + c) * 3;
      positions[out] = baseX + dirX * (reach + edgeSweep) + sideX * lat;
      positions[out + 1] = baseY + midY + cupY;
      positions[out + 2] = baseZ + dirZ * (reach + edgeSweep) + sideZ * lat;
    }
  }

  const normals = computeGridNormals(positions, rows, cols, false, false);
  let avgNy = 0;
  for (let i = 1; i < normals.length; i += 3) avgNy += normals[i];
  if (avgNy < 0) {
    for (let i = 0; i < normals.length; i++) normals[i] = -normals[i];
  }

  return {
    positions,
    normals,
    rows,
    cols,
    partType: PART_LEAF,
    partIndex: leafIndex,
    metaK: leafIndex / Math.max(1, LEAF_SPECS.length - 1),
    uValues,
    sValues,
    heading,
    paletteId: 0,
    flowerIndex: 0,
  };
}

export function growLeaves(t = 0): SurfaceGrid[] {
  return LEAF_SPECS.map((_, idx) => buildLeafGrid(idx, 1.0, t, true));
}

export interface LeafMorphTriple {
  closed: SurfaceGrid;
  mid: SurfaceGrid;
  open: SurfaceGrid;
}

export function buildLeafMorphs(): LeafMorphTriple[] {
  return LEAF_SPECS.map((_, idx) => ({
    closed: buildLeafGrid(idx, 0.0, 0, false),
    mid: buildLeafGrid(idx, 0.5, 0, false),
    open: buildLeafGrid(idx, 1.0, 0, false),
  }));
}

/**
 * Evaluates a single rose petal grid in local space (base near origin, growing along +Y).
 */
export function evaluateLocalRosePetal(
  petalIndex: number,
  totalPetals: number,
  opening: number,
  rows = LENGTH_STEPS,
  cols = WIDTH_STEPS,
  t = 0,
  includeRuffle = false
): SurfaceGrid {
  const k = petalIndex / Math.max(1, totalPetals - 1);
  const positions = new Float32Array(rows * cols * 3);
  const uValues = new Float32Array(rows);
  const sValues = new Float32Array(cols);

  const baseRadius = 0.022 + 0.082 * Math.pow(k, 0.85);
  const baseHeight = -0.015 - 0.032 * k;
  const spread = lerp(1.75, 0.88, Math.pow(k, 0.72));
  const lean =
    lerp(0.02, 0.3, Math.pow(k, 1.5)) +
    lerp(0.18, 0.92, opening) * lerp(0.12, 0.72, Math.pow(k, 0.85));
  const baseLen = lerp(0.8, 1.06, k);
  const cupDecay = lerp(5.0, 4.0, Math.pow(k, 0.8));
  const lipStrength = lerp(0.18, 1.55, k) * opening;
  const shutStrength = 0.28 * Math.pow(k, 0.5) * (1 - opening);

  for (let r = 0; r < rows; r++) uValues[r] = r / (rows - 1);
  for (let c = 0; c < cols; c++) sValues[c] = (c / (cols - 1)) * 2 - 1;

  for (let c = 0; c < cols; c++) {
    const s = sValues[c];
    const absS = Math.abs(s);
    const petalLen = baseLen * (1 - 0.34 * Math.pow(absS, 2.4));
    const step = petalLen / rows;
    const azimuth = petalIndex * GOLDEN + s * spread;
    const cosA = Math.cos(azimuth);
    const sinA = Math.sin(azimuth);

    let rAcc = baseRadius;
    let hAcc = baseHeight;

    for (let r = 0; r < rows; r++) {
      const v = uValues[r];
      const cup = 1.12 * Math.exp(-v * cupDecay);
      const lip = smoothstep(0.55, 1.0, v) * lipStrength;
      const shut = shutStrength * smoothstep(0.25, 1.0, v);
      const angle = lean - v * (1.0 - 0.34 * absS) + cup + lip - shut;

      rAcc += Math.sin(angle) * step;
      hAcc += Math.cos(angle) * step;

      let rSafe = Math.max(0.008, rAcc);
      let ySafe = hAcc;

      if (includeRuffle) {
        const ruffle = Math.sin(5 * s + 9 * k + 0.9 * t) * (v * v * v) * k;
        rSafe += 0.032 * ruffle;
        ySafe += 0.022 * ruffle;
      }

      const out = (r * cols + c) * 3;
      positions[out] = rSafe * cosA;
      positions[out + 1] = ySafe;
      positions[out + 2] = rSafe * sinA;
    }
  }

  const normals = computeGridNormals(positions, rows, cols, false, false);
  let radialDot = 0;
  for (let r = Math.floor(rows * 0.25); r < Math.floor(rows * 0.75); r++) {
    for (let c = 2; c < cols - 2; c += 3) {
      const i = (r * cols + c) * 3;
      radialDot += positions[i] * normals[i] + positions[i + 2] * normals[i + 2];
    }
  }
  if (radialDot < 0) {
    for (let i = 0; i < normals.length; i++) normals[i] = -normals[i];
  }

  return {
    positions,
    normals,
    rows,
    cols,
    partType: PART_ROSE_PETAL,
    partIndex: petalIndex,
    metaK: k,
    uValues,
    sValues,
    heading: petalIndex * GOLDEN,
    paletteId: 0,
    flowerIndex: 0,
  };
}

export function evaluatePetalForOpening(
  petalIndex: number,
  opening: number,
  t = 0,
  includeRuffle = true
): SurfaceGrid {
  const [headX, headY, headZ] = stemCenterline(STEM_Y_MAX, includeRuffle ? t : 0);
  const local = evaluateLocalRosePetal(petalIndex, PETALS, opening, LENGTH_STEPS, WIDTH_STEPS, t, includeRuffle);
  return transformGrid(local, [headX, headY, headZ], [0, 1, 0], 0, 1.0);
}

export function growPetals(bloom: number, t = 0): SurfaceGrid[] {
  const petals: SurfaceGrid[] = new Array(PETALS);
  for (let i = 0; i < PETALS; i++) {
    const k = i / (PETALS - 1);
    const opening = smoothstep(0.0, 0.55, bloom - 0.45 * (1 - k));
    petals[i] = evaluatePetalForOpening(i, opening, t, true);
  }
  return petals;
}

export interface PetalMorphTriple {
  closed: SurfaceGrid;
  mid: SurfaceGrid;
  open: SurfaceGrid;
}

export function buildPetalMorphs(): PetalMorphTriple[] {
  const triples: PetalMorphTriple[] = new Array(PETALS);
  for (let i = 0; i < PETALS; i++) {
    triples[i] = {
      closed: evaluatePetalForOpening(i, 0.0, 0, false),
      mid: evaluatePetalForOpening(i, 0.5, 0, false),
      open: evaluatePetalForOpening(i, 1.0, 0, false),
    };
  }
  return triples;
}

/**
 * Evaluates a single sculptural tulip tepal (6 tepals total: 3 inner + 3 outer whorl).
 */
function evaluateLocalTulipTepal(tepalIndex: number, opening: number): SurfaceGrid {
  const rows = 28;
  const cols = 22;
  const isOuter = tepalIndex >= 3 ? 1 : 0;
  const idxInWhorl = tepalIndex % 3;
  const centerAz = (idxInWhorl * (Math.PI * 2)) / 3 + (isOuter ? Math.PI / 3 : 0);

  const positions = new Float32Array(rows * cols * 3);
  const uValues = new Float32Array(rows);
  const sValues = new Float32Array(cols);

  for (let r = 0; r < rows; r++) uValues[r] = r / (rows - 1);
  for (let c = 0; c < cols; c++) sValues[c] = (c / (cols - 1)) * 2 - 1;

  const baseR = lerp(0.032, 0.048, isOuter);
  const tepalHeight = lerp(0.56, 0.64, isOuter);
  const maxSpread = lerp(0.62, 0.74, isOuter);

  for (let r = 0; r < rows; r++) {
    const v = uValues[r];
    const widthProfile = Math.pow(Math.sin(Math.PI * Math.pow(v, 0.72)), 0.76);
    const halfSpread = maxSpread * widthProfile * lerp(0.82, 1.04, opening);
    const h = tepalHeight * Math.pow(v, 0.92);

    // Classic cupped chalice silhouette: bulbous belly, gentle lip flare when open
    const belly = (0.19 + 0.07 * opening) * Math.sin(Math.PI * Math.pow(v, 0.78));
    const lipClose = lerp(0.08, -0.02, opening) * smoothstep(0.6, 1.0, v);
    const flare = lerp(0.05, 0.17, isOuter) * smoothstep(0.45, 1.0, v) * opening;
    const baseTilt = lerp(0.0, 0.045, isOuter) * v;

    for (let c = 0; c < cols; c++) {
      const s = sValues[c];
      const spoonBulge = (1 - s * s) * (0.042 + 0.016 * isOuter) * Math.sin(Math.PI * v);
      const rad = Math.max(0.012, baseR + belly + flare + baseTilt + spoonBulge - lipClose * v);
      const az = centerAz + s * halfSpread;

      const out = (r * cols + c) * 3;
      positions[out] = rad * Math.cos(az);
      positions[out + 1] = h;
      positions[out + 2] = rad * Math.sin(az);
    }
  }

  const normals = computeGridNormals(positions, rows, cols, false, false);
  let dotSum = 0;
  for (let i = 0; i < positions.length; i += 3) {
    dotSum += positions[i] * normals[i] + positions[i + 2] * normals[i + 2];
  }
  if (dotSum < 0) {
    for (let i = 0; i < normals.length; i++) normals[i] = -normals[i];
  }

  return {
    positions,
    normals,
    rows,
    cols,
    partType: PART_TULIP_PETAL,
    partIndex: tepalIndex,
    metaK: tepalIndex / 5,
    uValues,
    sValues,
    heading: centerAz,
    paletteId: 0,
    flowerIndex: 0,
  };
}

/**
 * Evaluates a radiant daisy's domed golden disc cushion.
 */
function evaluateLocalDaisyDisc(opening: number): SurfaceGrid {
  const rows = 14;
  const cols = 28;
  const positions = new Float32Array(rows * cols * 3);
  const uValues = new Float32Array(rows);
  const sValues = new Float32Array(cols);

  const scale = lerp(0.48, 1.0, opening);
  const maxRad = 0.135 * scale;
  const domeH = 0.068 * scale;

  for (let r = 0; r < rows; r++) uValues[r] = r / (rows - 1);
  for (let c = 0; c < cols; c++) sValues[c] = (c / (cols - 1)) * 2 - 1;

  for (let r = 0; r < rows; r++) {
    const rNorm = uValues[r];
    const rad = Math.max(0.004, rNorm * maxRad);
    const baseY = domeH * Math.cos(rNorm * Math.PI * 0.5) - 0.01 * scale;

    for (let c = 0; c < cols; c++) {
      const theta = (c / cols) * Math.PI * 2;
      const floret = 0.008 * scale * Math.sin(18 * theta + 22 * rNorm) * Math.sin(Math.PI * rNorm);
      const out = (r * cols + c) * 3;
      positions[out] = rad * Math.cos(theta);
      positions[out + 1] = baseY + floret;
      positions[out + 2] = rad * Math.sin(theta);
    }
  }

  const normals = computeGridNormals(positions, rows, cols, true, false);
  let avgNy = 0;
  for (let i = 1; i < normals.length; i += 3) avgNy += normals[i];
  if (avgNy < 0) {
    for (let i = 0; i < normals.length; i++) normals[i] = -normals[i];
  }

  return {
    positions,
    normals,
    rows,
    cols,
    partType: PART_DAISY_DISC,
    partIndex: 0,
    metaK: 0,
    uValues,
    sValues,
    heading: 0,
    paletteId: 0,
    flowerIndex: 0,
  };
}

/**
 * Evaluates a single slender daisy ray petal (22 rays in 2 gently interleaved rings).
 */
function evaluateLocalDaisyPetal(rayIndex: number, totalRays: number, opening: number): SurfaceGrid {
  const rows = 18;
  const cols = 9;
  const ring = rayIndex % 2;
  const angle = (rayIndex / totalRays) * Math.PI * 2 + ring * 0.035;
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const sideX = -sinA;
  const sideZ = cosA;

  const length = 0.34 + 0.03 * Math.sin(rayIndex * 2.7);
  const baseRad = 0.112 + ring * 0.008;
  const startY = ring * 0.01 - 0.006;

  const positions = new Float32Array(rows * cols * 3);
  const uValues = new Float32Array(rows);
  const sValues = new Float32Array(cols);

  for (let r = 0; r < rows; r++) uValues[r] = r / (rows - 1);
  for (let c = 0; c < cols; c++) sValues[c] = (c / (cols - 1)) * 2 - 1;

  for (let r = 0; r < rows; r++) {
    const v = uValues[r];
    const halfW = 0.046 * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.68)), 0.56);
    const pitchClosed = 1.32 - 0.12 * v;
    const pitchOpen = lerp(0.16, -0.14, v * v) + ring * 0.055;
    const pitch = lerp(pitchClosed, pitchOpen, opening);

    const reach = baseRad + Math.cos(pitch) * (length * v);
    const yCenter = startY + Math.sin(pitch) * (length * v);

    for (let c = 0; c < cols; c++) {
      const s = sValues[c];
      const lat = s * halfW;
      const cup = 0.009 * s * s * Math.sin(Math.PI * v);
      const out = (r * cols + c) * 3;
      positions[out] = cosA * reach + sideX * lat;
      positions[out + 1] = yCenter + cup;
      positions[out + 2] = sinA * reach + sideZ * lat;
    }
  }

  const normals = computeGridNormals(positions, rows, cols, false, false);
  let avgNy = 0;
  for (let i = 1; i < normals.length; i += 3) avgNy += normals[i];
  if (avgNy < 0) {
    for (let i = 0; i < normals.length; i++) normals[i] = -normals[i];
  }

  return {
    positions,
    normals,
    rows,
    cols,
    partType: PART_DAISY_PETAL,
    partIndex: rayIndex,
    metaK: rayIndex / totalRays,
    uValues,
    sValues,
    heading: angle,
    paletteId: 0,
    flowerIndex: 0,
  };
}

/**
 * Builds a single bundled bouquet stem passing cleanly through the tied ribbon waist at y = WAIST_Y.
 */
function buildBouquetStem(spec: BouquetFlowerSpec, flowerIndex: number): SurfaceGrid {
  const rows = 54;
  const cols = 12;
  const positions = new Float32Array(rows * cols * 3);
  const uValues = new Float32Array(rows);
  const sValues = new Float32Array(cols);

  for (let c = 0; c < cols; c++) sValues[c] = (c / cols) * 2 - 1;

  const [hx, hy, hz] = spec.head;
  const [ux, uy, uz] = normalize3(spec.up[0], spec.up[1], spec.up[2]);

  const hLen = Math.hypot(hx, hz) || 1;
  const dirX = hx / hLen;
  const dirZ = hz / hLen;
  const gatherR = flowerIndex === 0 ? 0.012 : lerp(0.055, 0.115, (flowerIndex % 4) / 3);
  const waist: [number, number, number] = [dirX * gatherR, WAIST_Y, dirZ * gatherR];

  const baseR = flowerIndex === 0 ? 0.025 : lerp(0.14, 0.28, (flowerIndex % 4) / 3);
  const base: [number, number, number] = [-dirX * baseR, BASE_Y, -dirZ * baseR];

  const lowC1: [number, number, number] = [
    lerp(base[0], waist[0], 0.38),
    lerp(BASE_Y, WAIST_Y, 0.35),
    lerp(base[2], waist[2], 0.38),
  ];
  const lowC2: [number, number, number] = [
    waist[0] * 0.92,
    lerp(BASE_Y, WAIST_Y, 0.72),
    waist[2] * 0.92,
  ];

  const headTanLen = 0.42 + 0.14 * Math.max(0, hy);
  const upC1: [number, number, number] = [
    waist[0] * 1.15,
    lerp(WAIST_Y, hy, 0.42),
    waist[2] * 1.15,
  ];
  const upC2: [number, number, number] = [
    hx - ux * headTanLen,
    hy - uy * headTanLen,
    hz - uz * headTanLen,
  ];

  const centers: Array<[number, number, number]> = new Array(rows);
  const splitU = 0.34;
  for (let r = 0; r < rows; r++) {
    const u = r / (rows - 1);
    uValues[r] = u;
    if (u <= splitU) {
      centers[r] = evalCubicBezier(base, lowC1, lowC2, waist, u / splitU);
    } else {
      centers[r] = evalCubicBezier(waist, upC1, upC2, spec.head, (u - splitU) / (1 - splitU));
    }
  }

  for (let r = 0; r < rows; r++) {
    const u = uValues[r];
    const r0 = Math.max(0, r - 1);
    const r1 = Math.min(rows - 1, r + 1);
    const [cx, cy, cz] = centers[r];
    const [tx, ty, tz] = normalize3(
      centers[r1][0] - centers[r0][0],
      centers[r1][1] - centers[r0][1],
      centers[r1][2] - centers[r0][2]
    );
    const ref: [number, number, number] = Math.abs(tz) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    const [nx, ny, nz] = normalize3(...cross3(tx, ty, tz, ref[0], ref[1], ref[2]));
    const [bx, by, bz] = normalize3(...cross3(tx, ty, tz, nx, ny, nz));

    const flare = spec.kind === 'daisy' ? 0.036 : spec.kind === 'tulip' ? 0.044 : 0.056;
    const rad = spec.stemRadiusBase + flare * Math.pow(smoothstep(0.84, 1.0, u), 1.45);

    for (let c = 0; c < cols; c++) {
      const theta = (c / cols) * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const out = (r * cols + c) * 3;
      positions[out] = cx + rad * (cosT * nx + sinT * bx);
      positions[out + 1] = cy + rad * (cosT * ny + sinT * by);
      positions[out + 2] = cz + rad * (cosT * nz + sinT * bz);
    }
  }

  const normals = computeGridNormals(positions, rows, cols, true, false);
  for (let r = 0; r < rows; r++) {
    const [cx, cy, cz] = centers[r];
    for (let c = 0; c < cols; c++) {
      const i = (r * cols + c) * 3;
      const dot =
        (positions[i] - cx) * normals[i] +
        (positions[i + 1] - cy) * normals[i + 1] +
        (positions[i + 2] - cz) * normals[i + 2];
      if (dot < 0) {
        normals[i] = -normals[i];
        normals[i + 1] = -normals[i + 1];
        normals[i + 2] = -normals[i + 2];
      }
    }
  }

  return {
    positions,
    normals,
    rows,
    cols,
    partType: PART_STEM,
    partIndex: flowerIndex,
    metaK: flowerIndex / Math.max(1, BOUQUET_SPECS.length - 1),
    uValues,
    sValues,
    heading: Math.atan2(dirZ, dirX),
    paletteId: 0,
    flowerIndex,
  };
}

/**
 * Sweeping concave tulip strap leaves rising from the tied waist to frame the bouquet.
 */
function buildStrapLeafGrid(
  leafIndex: number,
  heading: number,
  length: number,
  archOut: number,
  unfold: number
): SurfaceGrid {
  const rows = 44;
  const cols = 15;
  const positions = new Float32Array(rows * cols * 3);
  const uValues = new Float32Array(rows);
  const sValues = new Float32Array(cols);

  const dirX = Math.cos(heading);
  const dirZ = Math.sin(heading);
  const sideX = -dirZ;
  const sideZ = dirX;

  const baseX = dirX * 0.085;
  const baseY = WAIST_Y + 0.04;
  const baseZ = dirZ * 0.085;

  const effUnfold = smoothstep(0.0, 1.0, unfold);
  const widthScale = lerp(0.32, 1.0, effUnfold);
  const lenScale = lerp(0.28, 1.0, effUnfold);
  const outScale = lerp(0.18, 1.0, effUnfold);

  for (let c = 0; c < cols; c++) sValues[c] = (c / (cols - 1)) * 2 - 1;

  for (let r = 0; r < rows; r++) {
    const u = r / (rows - 1);
    uValues[r] = u;
    const effLen = length * lenScale;
    const halfW = 0.165 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.85)), 0.72) * widthScale;

    const reach = archOut * Math.pow(u, 1.65) * outScale;
    const yCenter = effLen * (u - 0.18 * u * u * u * outScale);

    for (let c = 0; c < cols; c++) {
      const s = sValues[c];
      const lat = s * halfW;
      const cup = -0.048 * (1 - s * s) * Math.sin(Math.PI * u);
      const twist = 0.035 * s * u * Math.sin(heading * 1.7) * outScale;

      const out = (r * cols + c) * 3;
      positions[out] = baseX + dirX * (reach + cup) + sideX * lat;
      positions[out + 1] = baseY + yCenter + twist;
      positions[out + 2] = baseZ + dirZ * (reach + cup) + sideZ * lat;
    }
  }

  const normals = computeGridNormals(positions, rows, cols, false, false);
  let outwardDot = 0;
  for (let i = 0; i < positions.length; i += 3) {
    outwardDot += dirX * normals[i] + dirZ * normals[i + 2];
  }
  if (outwardDot < 0) {
    for (let i = 0; i < normals.length; i++) normals[i] = -normals[i];
  }

  return {
    positions,
    normals,
    rows,
    cols,
    partType: PART_LEAF,
    partIndex: leafIndex + LEAF_SPECS.length,
    metaK: leafIndex / 3,
    uValues,
    sValues,
    heading,
    paletteId: 1,
    flowerIndex: 0,
  };
}

/**
 * Tied silk ribbon collar hugging the bouquet waist + 2 curving cascading tails.
 */
function buildRibbonParts(): BouquetMorphItem[] {
  const items: BouquetMorphItem[] = [];

  // 1. Wrapped waist band
  {
    const rows = 14;
    const cols = 38;
    const positions = new Float32Array(rows * cols * 3);
    const uValues = new Float32Array(rows);
    const sValues = new Float32Array(cols);
    for (let c = 0; c < cols; c++) sValues[c] = (c / cols) * 2 - 1;

    for (let r = 0; r < rows; r++) {
      const u = r / (rows - 1);
      uValues[r] = u;
      const y = lerp(-1.26, -1.04, u);
      const waistPinch = 0.012 * Math.pow((u - 0.5) * 2, 2);
      for (let c = 0; c < cols; c++) {
        const theta = (c / cols) * Math.PI * 2;
        const rFold = 0.008 * Math.sin(theta * 3 + u * 5.0);
        const radX = 0.18 + waistPinch + rFold;
        const radZ = 0.168 + waistPinch + rFold;
        const out = (r * cols + c) * 3;
        positions[out] = radX * Math.cos(theta);
        positions[out + 1] = y + 0.008 * Math.sin(theta * 2.0);
        positions[out + 2] = radZ * Math.sin(theta);
      }
    }

    const normals = computeGridNormals(positions, rows, cols, true, false);
    for (let i = 0; i < positions.length; i += 3) {
      if (positions[i] * normals[i] + positions[i + 2] * normals[i + 2] < 0) {
        normals[i] = -normals[i];
        normals[i + 1] = -normals[i + 1];
        normals[i + 2] = -normals[i + 2];
      }
    }

    const band: SurfaceGrid = {
      positions,
      normals,
      rows,
      cols,
      partType: PART_RIBBON,
      partIndex: 0,
      metaK: 0,
      uValues,
      sValues,
      heading: 0,
      paletteId: 0,
      flowerIndex: 0,
    };
    items.push({ grid0: band, gridMid: band, grid1: band, wrapCols: true, densityScale: 1.48 });
  }

  // 2. Two gentle cascading silk tails draped from the front knot
  const tailDirs = [-1, 1] as const;
  tailDirs.forEach((side, tIdx) => {
    const rows = 26;
    const cols = 8;
    const positions = new Float32Array(rows * cols * 3);
    const uValues = new Float32Array(rows);
    const sValues = new Float32Array(cols);
    for (let c = 0; c < cols; c++) sValues[c] = (c / (cols - 1)) * 2 - 1;

    for (let r = 0; r < rows; r++) {
      const u = r / (rows - 1);
      uValues[r] = u;
      const cx = side * (0.04 + 0.24 * u + 0.04 * Math.sin(u * 5.0));
      const cy = lerp(-1.14, -1.78 + tIdx * 0.06, Math.pow(u, 0.92));
      const cz = 0.178 + 0.1 * Math.sin(u * Math.PI * 0.85) + 0.02 * Math.cos(u * 6.0);
      const halfW = lerp(0.036, 0.056, u);

      for (let c = 0; c < cols; c++) {
        const s = sValues[c];
        const out = (r * cols + c) * 3;
        positions[out] = cx + s * halfW * 0.86;
        positions[out + 1] = cy + s * 0.012 * side;
        positions[out + 2] = cz + s * halfW * 0.35 + 0.008 * Math.cos(s * 2.0);
      }
    }

    const normals = computeGridNormals(positions, rows, cols, false, false);
    let avgNz = 0;
    for (let i = 2; i < normals.length; i += 3) avgNz += normals[i];
    if (avgNz < 0) {
      for (let i = 0; i < normals.length; i++) normals[i] = -normals[i];
    }

    const tail: SurfaceGrid = {
      positions,
      normals,
      rows,
      cols,
      partType: PART_RIBBON,
      partIndex: 1 + tIdx,
      metaK: 0.5 + 0.5 * tIdx,
      uValues,
      sValues,
      heading: side * 0.4,
      paletteId: 0,
      flowerIndex: 0,
    };
    items.push({ grid0: tail, gridMid: tail, grid1: tail, wrapCols: false, densityScale: 1.42 });
  });

  return items;
}

export interface FillerGlyphPoint {
  pos0: [number, number, number];
  posMid: [number, number, number];
  pos1: [number, number, number];
  norm0: [number, number, number];
  norm1: [number, number, number];
  paletteId: number; // 0 = chartreuse solidago, 1 = periwinkle-lavender spike, 2 = pearl baby's-breath
  metaK: number;
  uNorm: number;
  sNorm: number;
  revealOrder: number;
  seed: number;
  preferLacyChar: boolean;
}

const SOLIDAGO_ANCHORS: ReadonlyArray<readonly [number, number, number]> = [
  [-0.36, 0.34, 0.24],
  [0.42, 0.24, 0.32],
  [-0.06, 0.62, -0.02],
  [-0.86, 0.18, 0.14],
  [0.66, 0.44, -0.32],
  [0.24, -0.14, 0.56],
];

const LAVENDER_ANCHORS: ReadonlyArray<readonly [number, number, number]> = [
  [-1.08, 0.28, 0.08],
  [1.08, 0.16, -0.02],
  [0.06, 0.90, -0.32],
  [-0.44, -0.24, 0.64],
  [0.76, 0.64, -0.36],
  [-0.84, 0.52, -0.56],
];

const BABYS_BREATH_ANCHORS: ReadonlyArray<readonly [number, number, number]> = [
  [-0.34, 0.60, 0.40],
  [0.46, 0.52, 0.34],
  [0.04, 0.02, 0.64],
  [-0.90, 0.62, -0.08],
  [0.90, 0.40, 0.14],
  [-0.22, 0.54, -0.66],
  [0.32, -0.18, -0.62],
];

function createFillerPrng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Slender woody filler twig stem connecting the tied waist to each filler plume anchor.
 */
function buildFillerTwigStem(
  anchor: readonly [number, number, number],
  twigIndex: number
): SurfaceGrid {
  const rows = 28;
  const cols = 8;
  const positions = new Float32Array(rows * cols * 3);
  const uValues = new Float32Array(rows);
  const sValues = new Float32Array(cols);
  for (let c = 0; c < cols; c++) sValues[c] = (c / cols) * 2 - 1;

  const [ax, ay, az] = anchor;
  const hLen = Math.hypot(ax, az) || 1;
  const dirX = ax / hLen;
  const dirZ = az / hLen;

  const waist: [number, number, number] = [dirX * 0.075, WAIST_Y + 0.02, dirZ * 0.075];
  const c1: [number, number, number] = [
    lerp(waist[0], ax, 0.34),
    lerp(WAIST_Y, ay, 0.44),
    lerp(waist[2], az, 0.34),
  ];
  const c2: [number, number, number] = [
    lerp(waist[0], ax, 0.72),
    lerp(WAIST_Y, ay, 0.78),
    lerp(waist[2], az, 0.72),
  ];

  const centers: Array<[number, number, number]> = new Array(rows);
  for (let r = 0; r < rows; r++) {
    const u = r / (rows - 1);
    uValues[r] = u;
    centers[r] = evalCubicBezier(waist, c1, c2, anchor, u);
  }

  for (let r = 0; r < rows; r++) {
    const r0 = Math.max(0, r - 1);
    const r1 = Math.min(rows - 1, r + 1);
    const [cx, cy, cz] = centers[r];
    const [tx, ty, tz] = normalize3(
      centers[r1][0] - centers[r0][0],
      centers[r1][1] - centers[r0][1],
      centers[r1][2] - centers[r0][2]
    );
    const ref: [number, number, number] = Math.abs(tz) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    const [nx, ny, nz] = normalize3(...cross3(tx, ty, tz, ref[0], ref[1], ref[2]));
    const [bx, by, bz] = normalize3(...cross3(tx, ty, tz, nx, ny, nz));
    const rad = lerp(0.019, 0.014, uValues[r]);

    for (let c = 0; c < cols; c++) {
      const theta = (c / cols) * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const out = (r * cols + c) * 3;
      positions[out] = cx + rad * (cosT * nx + sinT * bx);
      positions[out + 1] = cy + rad * (cosT * ny + sinT * by);
      positions[out + 2] = cz + rad * (cosT * nz + sinT * bz);
    }
  }

  const normals = computeGridNormals(positions, rows, cols, true, false);
  for (let r = 0; r < rows; r++) {
    const [cx, cy, cz] = centers[r];
    for (let c = 0; c < cols; c++) {
      const i = (r * cols + c) * 3;
      const dot =
        (positions[i] - cx) * normals[i] +
        (positions[i + 1] - cy) * normals[i + 1] +
        (positions[i + 2] - cz) * normals[i + 2];
      if (dot < 0) {
        normals[i] = -normals[i];
        normals[i + 1] = -normals[i + 1];
        normals[i + 2] = -normals[i + 2];
      }
    }
  }

  return {
    positions,
    normals,
    rows,
    cols,
    partType: PART_STEM,
    partIndex: BOUQUET_SPECS.length + twigIndex,
    metaK: twigIndex / 18,
    uValues,
    sValues,
    heading: Math.atan2(dirZ, dirX),
    paletteId: 0,
    flowerIndex: 0,
  };
}

/**
 * Generates volumetric 3D florist filler florets matching the reference bouquets:
 *  - 6 Chartreuse-Gold Solidago / Alchemilla feathery plumes (`paletteId = 0`)
 *  - 6 Dusty Periwinkle-Lavender spiral floret spikes (`paletteId = 1`)
 *  - 7 Airy Baby's-Breath pearl branching clouds (`paletteId = 2`)
 */
export type PerformanceTier = 'desktop' | 'mobile-high' | 'mobile-low';

export function buildBouquetFillers(tier: PerformanceTier | boolean): FillerGlyphPoint[] {
  const rand = createFillerPrng(987654321);
  const scaleDensity =
    tier === 'mobile-low' ? 0.3 : tier === 'mobile-high' || tier === true ? 0.44 : 1.0;
  const out: FillerGlyphPoint[] = [];

  const pushPoint = (
    anchor: readonly [number, number, number],
    openOffset: readonly [number, number, number],
    norm: [number, number, number],
    paletteId: number,
    metaK: number,
    uNorm: number,
    sNorm: number,
    revealOrder: number,
    preferLacyChar: boolean
  ) => {
    const pos0: [number, number, number] = [
      anchor[0] + openOffset[0] * 0.24,
      anchor[1] + openOffset[1] * 0.22 - 0.04,
      anchor[2] + openOffset[2] * 0.24,
    ];
    const posMid: [number, number, number] = [
      anchor[0] + openOffset[0] * 0.64,
      anchor[1] + openOffset[1] * 0.68,
      anchor[2] + openOffset[2] * 0.64,
    ];
    const pos1: [number, number, number] = [
      anchor[0] + openOffset[0],
      anchor[1] + openOffset[1],
      anchor[2] + openOffset[2],
    ];
    const norm0 = normalize3(norm[0] * 0.5, norm[1] + 0.5, norm[2] * 0.5);
    const norm1 = normalize3(norm[0], norm[1], norm[2]);
    out.push({
      pos0,
      posMid,
      pos1,
      norm0,
      norm1,
      paletteId,
      metaK,
      uNorm,
      sNorm,
      revealOrder: clamp(revealOrder, 0, 1),
      seed: rand(),
      preferLacyChar,
    });
  };

  // 1. Chartreuse-Gold Solidago / Alchemilla Plumes (~4,400 desktop / ~2,200 mobile)
  const solidagoPerPlume = Math.round(730 * scaleDensity);
  SOLIDAGO_ANCHORS.forEach((anchor, aIdx) => {
    const [outX, outY, outZ] = normalize3(anchor[0] * 0.85, 0.92, anchor[2] * 0.85);
    const racemes = 6;
    const perRaceme = Math.max(18, Math.round(solidagoPerPlume / racemes));

    for (let rIdx = 0; rIdx < racemes; rIdx++) {
      const az = (rIdx / racemes) * Math.PI * 2 + aIdx * 0.9 + (rand() - 0.5) * 0.45;
      const spread = 0.08 + rand() * 0.14;
      const sprigLen = 0.24 + rand() * 0.14;
      const rDir = normalize3(
        outX + Math.cos(az) * (0.45 + spread * 2.2),
        outY * 0.88 + (rand() - 0.2) * 0.35,
        outZ + Math.sin(az) * (0.45 + spread * 2.2)
      );

      for (let i = 0; i < perRaceme; i++) {
        // Concentrate tiny florets along the upper 65% of each feathery raceme
        const t = Math.pow(rand(), 0.72);
        const along = lerp(0.06, sprigLen, t);
        const taper = 1 - 0.68 * t;
        const clusterAngle = i * GOLDEN + rIdx * 1.1;
        const clusterR = (0.018 + 0.068 * Math.pow(rand(), 0.6)) * taper;

        const ox = rDir[0] * along + Math.cos(clusterAngle) * clusterR;
        const oy = rDir[1] * along - 0.06 * t * t + (rand() - 0.5) * 0.032 * taper;
        const oz = rDir[2] * along + Math.sin(clusterAngle) * clusterR;

        pushPoint(
          anchor,
          [ox, oy, oz],
          [Math.cos(clusterAngle) * 0.7 + rDir[0] * 0.3, 0.55, Math.sin(clusterAngle) * 0.7 + rDir[2] * 0.3],
          0,
          aIdx / Math.max(1, SOLIDAGO_ANCHORS.length - 1),
          t,
          Math.cos(clusterAngle),
          0.18 + (aIdx / SOLIDAGO_ANCHORS.length) * 0.42 + t * 0.26 + (rand() - 0.5) * 0.05,
          true
        );
      }
    }
  });

  // 2. Dusty Periwinkle-Lavender Floret Spikes (~4,200 desktop / ~2,100 mobile)
  const lavenderPerSpray = Math.round(700 * scaleDensity);
  LAVENDER_ANCHORS.forEach((anchor, aIdx) => {
    const outward = normalize3(anchor[0] * 1.15, 0.62, anchor[2] * 1.05);
    const spikes = 3 + (aIdx % 2);
    const perSpike = Math.max(30, Math.round(lavenderPerSpray / spikes));

    for (let sIdx = 0; sIdx < spikes; sIdx++) {
      const fanAz = (sIdx / spikes) * Math.PI * 2 + aIdx * 1.25;
      const fanSpread = 0.26 + rand() * 0.22;
      const spikeLen = 0.30 + rand() * 0.16;
      const sDir = normalize3(
        outward[0] + Math.cos(fanAz) * fanSpread,
        outward[1] + 0.14 * (rand() - 0.35),
        outward[2] + Math.sin(fanAz) * fanSpread
      );
      const ref: [number, number, number] = Math.abs(sDir[2]) < 0.85 ? [0, 0, 1] : [1, 0, 0];
      const uAxis = normalize3(...cross3(sDir[0], sDir[1], sDir[2], ref[0], ref[1], ref[2]));
      const vAxis = normalize3(...cross3(sDir[0], sDir[1], sDir[2], uAxis[0], uAxis[1], uAxis[2]));

      for (let i = 0; i < perSpike; i++) {
        // Tapered spiral whorl of rounded lavender buds
        const t = i / Math.max(1, perSpike - 1);
        const budAngle = i * GOLDEN;
        const whorlR = lerp(0.056, 0.014, Math.pow(t, 0.88)) * (0.62 + 0.45 * rand());
        const droop = -0.05 * t * t;

        const along = t * spikeLen;
        const rx = uAxis[0] * Math.cos(budAngle) + vAxis[0] * Math.sin(budAngle);
        const ry = uAxis[1] * Math.cos(budAngle) + vAxis[1] * Math.sin(budAngle);
        const rz = uAxis[2] * Math.cos(budAngle) + vAxis[2] * Math.sin(budAngle);

        const ox = sDir[0] * along + rx * whorlR;
        const oy = sDir[1] * along + ry * whorlR + droop;
        const oz = sDir[2] * along + rz * whorlR;

        pushPoint(
          anchor,
          [ox, oy, oz],
          [rx * 0.8 + sDir[0] * 0.25, ry * 0.8 + 0.3, rz * 0.8 + sDir[2] * 0.25],
          1,
          aIdx / Math.max(1, LAVENDER_ANCHORS.length - 1),
          t,
          Math.sin(budAngle),
          0.22 + (aIdx / LAVENDER_ANCHORS.length) * 0.44 + t * 0.22 + (rand() - 0.5) * 0.04,
          true
        );
      }
    }
  });

  // 3. Airy Baby's-Breath Pearl Clouds (~3,400 desktop / ~1,700 mobile)
  const bbPerCloud = Math.round(486 * scaleDensity);
  BABYS_BREATH_ANCHORS.forEach((anchor, aIdx) => {
    const puffs = 7 + (aIdx % 3);
    const perPuff = Math.max(14, Math.round(bbPerCloud / puffs));
    const cloudDir = normalize3(anchor[0] * 0.72, 0.92, anchor[2] * 0.72);

    for (let pIdx = 0; pIdx < puffs; pIdx++) {
      const pAz = (pIdx / puffs) * Math.PI * 2 + aIdx * 0.75 + (rand() - 0.5) * 0.5;
      const pElev = -0.15 + rand() * 0.82;
      const branchLen = 0.14 + rand() * 0.18;
      const cx = cloudDir[0] * 0.08 + Math.cos(pAz) * Math.cos(pElev) * branchLen;
      const cy = cloudDir[1] * 0.10 + Math.sin(pElev) * branchLen;
      const cz = cloudDir[2] * 0.08 + Math.sin(pAz) * Math.cos(pElev) * branchLen;
      const puffRad = 0.034 + rand() * 0.022;

      for (let i = 0; i < perPuff; i++) {
        // Fluffy spherical terminal starlet cluster
        const phi = Math.acos(1 - 2 * rand());
        const theta = rand() * Math.PI * 2;
        const rr = puffRad * Math.cbrt(rand());
        const nx = Math.sin(phi) * Math.cos(theta);
        const ny = Math.cos(phi);
        const nz = Math.sin(phi) * Math.sin(theta);

        pushPoint(
          anchor,
          [cx + nx * rr, cy + ny * rr, cz + nz * rr],
          [nx, ny * 0.7 + 0.35, nz],
          2,
          aIdx / Math.max(1, BABYS_BREATH_ANCHORS.length - 1),
          clamp(0.45 + 0.55 * (i / perPuff), 0, 1),
          Math.cos(theta),
          0.26 + (aIdx / BABYS_BREATH_ANCHORS.length) * 0.42 + (rand() - 0.5) * 0.08,
          true
        );
      }
    }
  });

  return out;
}

/**
 * Assembles the complete hand-tied bouquet morphable parts for area-weighted sampling.
 */
export function buildBouquetParts(): BouquetMorphItem[] {
  const parts: BouquetMorphItem[] = [];

  // 1. All 9 converging bouquet stems
  BOUQUET_SPECS.forEach((spec, idx) => {
    const stem = buildBouquetStem(spec, idx);
    parts.push({
      grid0: stem,
      gridMid: stem,
      grid1: stem,
      wrapCols: true,
      densityScale: 0.92,
    });
  });

  // 1b. Slender filler twig stems connecting the tied waist to each filler plume anchor
  const allFillerAnchors = [...SOLIDAGO_ANCHORS, ...LAVENDER_ANCHORS, ...BABYS_BREATH_ANCHORS];
  allFillerAnchors.forEach((anchor, idx) => {
    const twig = buildFillerTwigStem(anchor, idx);
    parts.push({
      grid0: twig,
      gridMid: twig,
      grid1: twig,
      wrapCols: true,
      densityScale: 0.75,
    });
  });

  // 2. Tied silk ribbon collar + 2 cascading tails
  parts.push(...buildRibbonParts());

  // 3. 3 serrated rose leaves positioned around lower-mid perimeter
  const roseLeafTransforms: ReadonlyArray<{
    origin: readonly [number, number, number];
    up: readonly [number, number, number];
    yaw: number;
    scale: number;
  }> = [
    { origin: [0.06, -0.05, 0.02], up: [0.05, 1.0, 0.08], yaw: 0.2, scale: 0.72 },
    { origin: [-0.08, -0.08, 0.04], up: [-0.08, 1.0, 0.06], yaw: -0.4, scale: 0.68 },
    { origin: [0.02, -0.1, -0.06], up: [0.02, 1.0, -0.06], yaw: 2.35, scale: 0.62 },
  ];
  LEAF_SPECS.forEach((_, idx) => {
    const tf = roseLeafTransforms[idx];
    const c = transformGrid(buildLeafGrid(idx, 0.0, 0, false), tf.origin, tf.up, tf.yaw, tf.scale, { paletteId: 0 });
    const m = transformGrid(buildLeafGrid(idx, 0.5, 0, false), tf.origin, tf.up, tf.yaw, tf.scale, { paletteId: 0 });
    const o = transformGrid(buildLeafGrid(idx, 1.0, 0, false), tf.origin, tf.up, tf.yaw, tf.scale, { paletteId: 0 });
    parts.push({ grid0: c, gridMid: m, grid1: o, wrapCols: false, densityScale: 1.15 });
  });

  // 4. 4 sweeping concave tulip strap leaves framing the bouquet
  const strapSpecs: ReadonlyArray<[heading: number, length: number, archOut: number]> = [
    [2.55, 1.24, 0.66],
    [0.52, 1.16, 0.62],
    [-2.05, 1.12, 0.58],
    [-0.78, 1.06, 0.56],
  ];
  strapSpecs.forEach(([heading, length, archOut], idx) => {
    parts.push({
      grid0: buildStrapLeafGrid(idx, heading, length, archOut, 0.0),
      gridMid: buildStrapLeafGrid(idx, heading, length, archOut, 0.5),
      grid1: buildStrapLeafGrid(idx, heading, length, archOut, 1.0),
      wrapCols: false,
      densityScale: 1.12,
    });
  });

  // 5. All 9 flower heads
  BOUQUET_SPECS.forEach((spec, fIdx) => {
    if (spec.kind === 'rose') {
      const isHero = fIdx === 0;
      const numPetals = isHero ? 42 : 30;
      const rows = isHero ? 28 : 22;
      const cols = isHero ? 36 : 28;
      for (let i = 0; i < numPetals; i++) {
        const k = i / (numPetals - 1);
        const ov = { paletteId: spec.paletteId, flowerIndex: fIdx, metaK: k };
        const g0 = transformGrid(evaluateLocalRosePetal(i, numPetals, 0.0, rows, cols), spec.head, spec.up, spec.yaw, spec.scale, ov);
        const gm = transformGrid(evaluateLocalRosePetal(i, numPetals, 0.5, rows, cols), spec.head, spec.up, spec.yaw, spec.scale, ov);
        const g1 = transformGrid(evaluateLocalRosePetal(i, numPetals, 1.0, rows, cols), spec.head, spec.up, spec.yaw, spec.scale, ov);
        parts.push({
          grid0: g0,
          gridMid: gm,
          grid1: g1,
          wrapCols: false,
          densityScale: isHero ? 0.78 : 0.82,
        });
      }
    } else if (spec.kind === 'tulip') {
      for (let ti = 0; ti < 6; ti++) {
        const ov = { paletteId: spec.paletteId, flowerIndex: fIdx, metaK: spec.bloomDelay / 0.16 };
        const g0 = transformGrid(evaluateLocalTulipTepal(ti, 0.0), spec.head, spec.up, spec.yaw, spec.scale, ov);
        const gm = transformGrid(evaluateLocalTulipTepal(ti, 0.5), spec.head, spec.up, spec.yaw, spec.scale, ov);
        const g1 = transformGrid(evaluateLocalTulipTepal(ti, 1.0), spec.head, spec.up, spec.yaw, spec.scale, ov);
        parts.push({
          grid0: g0,
          gridMid: gm,
          grid1: g1,
          wrapCols: false,
          densityScale: 1.45,
        });
      }
    } else {
      const discOv = { paletteId: spec.paletteId, flowerIndex: fIdx, metaK: spec.bloomDelay / 0.16 };
      parts.push({
        grid0: transformGrid(evaluateLocalDaisyDisc(0.0), spec.head, spec.up, spec.yaw, spec.scale, discOv),
        gridMid: transformGrid(evaluateLocalDaisyDisc(0.5), spec.head, spec.up, spec.yaw, spec.scale, discOv),
        grid1: transformGrid(evaluateLocalDaisyDisc(1.0), spec.head, spec.up, spec.yaw, spec.scale, discOv),
        wrapCols: true,
        densityScale: 2.05,
      });

      const totalRays = 22;
      for (let ri = 0; ri < totalRays; ri++) {
        const rayOv = { paletteId: spec.paletteId, flowerIndex: fIdx, metaK: spec.bloomDelay / 0.16 };
        parts.push({
          grid0: transformGrid(evaluateLocalDaisyPetal(ri, totalRays, 0.0), spec.head, spec.up, spec.yaw, spec.scale, rayOv),
          gridMid: transformGrid(evaluateLocalDaisyPetal(ri, totalRays, 0.5), spec.head, spec.up, spec.yaw, spec.scale, rayOv),
          grid1: transformGrid(evaluateLocalDaisyPetal(ri, totalRays, 1.0), spec.head, spec.up, spec.yaw, spec.scale, rayOv),
          wrapCols: false,
          densityScale: 1.75,
        });
      }
    }
  });

  return parts;
}

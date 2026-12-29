/**
 * Area-weighted surface-to-character sampling (`layText`) for the full Digital Bouquet.
 * Uses true 3D cumulative arc-length parameterization across all roses, tulips, daisies,
 * stems, leaves, and silk ribbon so characters sit evenly without clumping.
 */

import {
  BASE_Y,
  BOUQUET_SPECS,
  PART_DAISY_DISC,
  PART_DAISY_PETAL,
  PART_FILLER,
  PART_LEAF,
  PART_RIBBON,
  PART_ROSE_PETAL,
  PART_STEM,
  PART_TULIP_PETAL,
  buildBouquetFillers,
  buildBouquetParts,
  clamp,
  lerp,
  type PerformanceTier,
  type SurfaceGrid,
} from './geometry';

export type { PerformanceTier };

export const ADVANCE = 0.66;
export const LEADING = 0.86;

export interface SampledRoseData {
  pos0: Float32Array;
  posMid: Float32Array;
  pos1: Float32Array;
  norm0: Float32Array;
  norm1: Float32Array;
  /** (partType, paletteId, k, uOrV) */
  partMeta: Float32Array;
  /** (atlasIndex, seed, revealOrder, sOrAngle) */
  glyphMeta: Float32Array;
  glyphCount: number;
  glyphQuadSize: number;
  charSize: number;
  isMobileDensity: boolean;
  tier: PerformanceTier;
  shapeLabel: string;
  partCounts: Record<number, number>;
}

function createPrng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function computeGridArea(grid: SurfaceGrid, wrapCols: boolean): number {
  const { positions, rows, cols } = grid;
  const maxCol = wrapCols ? cols : cols - 1;
  let total = 0;

  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < maxCol; c++) {
      const cNext = wrapCols ? (c + 1) % cols : c + 1;
      const i00 = (r * cols + c) * 3;
      const i10 = (r * cols + cNext) * 3;
      const i01 = ((r + 1) * cols + c) * 3;
      const i11 = ((r + 1) * cols + cNext) * 3;

      const abx = positions[i10] - positions[i00];
      const aby = positions[i10 + 1] - positions[i00 + 1];
      const abz = positions[i10 + 2] - positions[i00 + 2];
      const acx = positions[i01] - positions[i00];
      const acy = positions[i01 + 1] - positions[i00 + 1];
      const acz = positions[i01 + 2] - positions[i00 + 2];
      total += 0.5 * Math.hypot(aby * acz - abz * acy, abz * acx - abx * acz, abx * acy - aby * acx);

      const dbx = positions[i01] - positions[i11];
      const dby = positions[i01 + 1] - positions[i11 + 1];
      const dbz = positions[i01 + 2] - positions[i11 + 2];
      const dcx = positions[i10] - positions[i11];
      const dcy = positions[i10 + 1] - positions[i11 + 1];
      const dcz = positions[i10 + 2] - positions[i11 + 2];
      total += 0.5 * Math.hypot(dby * dcz - dbz * dcy, dbz * dcx - dbx * dcz, dbx * dcy - dby * dcx);
    }
  }

  return total;
}

function sampleGridBilinear(
  grid: SurfaceGrid,
  fr: number,
  fc: number,
  wrapCols: boolean,
  outPos: number[],
  outNorm: number[]
): void {
  const { positions, normals, rows, cols } = grid;
  const rClamped = clamp(fr, 0, rows - 1);
  const r0 = Math.floor(rClamped);
  const r1 = Math.min(rows - 1, r0 + 1);
  const tr = rClamped - r0;

  let c0: number;
  let c1: number;
  let tc: number;
  if (wrapCols) {
    const wrapped = ((fc % cols) + cols) % cols;
    c0 = Math.floor(wrapped);
    c1 = (c0 + 1) % cols;
    tc = wrapped - c0;
  } else {
    const cClamped = clamp(fc, 0, cols - 1);
    c0 = Math.floor(cClamped);
    c1 = Math.min(cols - 1, c0 + 1);
    tc = cClamped - c0;
  }

  const i00 = (r0 * cols + c0) * 3;
  const i10 = (r0 * cols + c1) * 3;
  const i01 = (r1 * cols + c0) * 3;
  const i11 = (r1 * cols + c1) * 3;

  const w00 = (1 - tr) * (1 - tc);
  const w10 = (1 - tr) * tc;
  const w01 = tr * (1 - tc);
  const w11 = tr * tc;

  outPos[0] = positions[i00] * w00 + positions[i10] * w10 + positions[i01] * w01 + positions[i11] * w11;
  outPos[1] =
    positions[i00 + 1] * w00 +
    positions[i10 + 1] * w10 +
    positions[i01 + 1] * w01 +
    positions[i11 + 1] * w11;
  outPos[2] =
    positions[i00 + 2] * w00 +
    positions[i10 + 2] * w10 +
    positions[i01 + 2] * w01 +
    positions[i11 + 2] * w11;

  const nx = normals[i00] * w00 + normals[i10] * w10 + normals[i01] * w01 + normals[i11] * w11;
  const ny =
    normals[i00 + 1] * w00 + normals[i10 + 1] * w10 + normals[i01 + 1] * w01 + normals[i11 + 1] * w11;
  const nz =
    normals[i00 + 2] * w00 + normals[i10 + 2] * w10 + normals[i01 + 2] * w01 + normals[i11 + 2] * w11;
  const len = Math.hypot(nx, ny, nz) || 1;
  outNorm[0] = nx / len;
  outNorm[1] = ny / len;
  outNorm[2] = nz / len;
}

const LOW_END_GPU_RE =
  /mali-g5|mali-g3|mali-t|adreno.*(5\d\d|61\d|62\d|63\d)|powervr|swiftshader/i;

export function detectPerformanceTier(glRenderer = '', maxTextureSize = 4096): PerformanceTier {
  if (typeof window === 'undefined') {
    return maxTextureSize < 4096 ? 'mobile-low' : 'desktop';
  }

  const isNarrow = window.innerWidth <= 768;
  const isCoarse =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  const isMobileUA = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  const isMobile = isNarrow || isCoarse || isMobileUA || maxTextureSize < 4096;
  if (!isMobile) return 'desktop';

  const cores = typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : 8;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const lowMem = typeof mem === 'number' && mem <= 4;
  const lowGpu = glRenderer.length > 0 && LOW_END_GPU_RE.test(glRenderer);

  if (maxTextureSize < 4096 || cores <= 4 || lowMem || lowGpu) {
    return 'mobile-low';
  }
  return 'mobile-high';
}

export function layText(
  corpus: string,
  tierOrMaxTex: PerformanceTier | number = 4096
): SampledRoseData {
  const tier: PerformanceTier =
    typeof tierOrMaxTex === 'string' ? tierOrMaxTex : detectPerformanceTier('', tierOrMaxTex);
  const isMobileDensity = tier !== 'desktop';
  const targetCount = tier === 'mobile-low' ? 13500 : tier === 'mobile-high' ? 21000 : 55000;

  const items = buildBouquetParts();

  // Filter corpus to non-space printable ASCII so every GPU instance is productive
  const cleanChars: number[] = [];
  for (let i = 0; i < corpus.length; i++) {
    const code = corpus.charCodeAt(i);
    if (code >= 33 && code <= 126) cleanChars.push(code - 32);
  }
  if (cleanChars.length === 0) cleanChars.push('*'.charCodeAt(0) - 32);

  // Delicate lacy florist glyph palette for baby's-breath, solidago & lavender florets
  const lacyChars = ['*', '+', '.', ':', 'o', '~', ',', '^', ';', "'"].map((ch) => ch.charCodeAt(0) - 32);

  // Weighted effective surface area accounting for per-part detail densityScale
  let effectiveArea = 0;
  for (const item of items) {
    const area = computeGridArea(item.grid1, item.wrapCols);
    effectiveArea += area * item.densityScale * item.densityScale;
  }

  const charSize = Math.sqrt(effectiveArea / (targetCount * ADVANCE * LEADING));
  const baseStepAlong = charSize * ADVANCE;
  const baseStepAcross = charSize * LEADING;

  const rand = createPrng(20261229);

  const pos0Arr: number[] = [];
  const posMidArr: number[] = [];
  const pos1Arr: number[] = [];
  const norm0Arr: number[] = [];
  const norm1Arr: number[] = [];
  const partMetaArr: number[] = [];
  const glyphMetaArr: number[] = [];
  const partCounts: Record<number, number> = {
    [PART_STEM]: 0,
    [PART_LEAF]: 0,
    [PART_ROSE_PETAL]: 0,
    [PART_TULIP_PETAL]: 0,
    [PART_DAISY_PETAL]: 0,
    [PART_DAISY_DISC]: 0,
    [PART_RIBBON]: 0,
    [PART_FILLER]: 0,
  };

  const tmpP0 = [0, 0, 0];
  const tmpPM = [0, 0, 0];
  const tmpP1 = [0, 0, 0];
  const tmpN0 = [0, 0, 0];
  const tmpN1 = [0, 0, 0];

  let charCursor = 0;

  for (const item of items) {
    const { grid0, gridMid, grid1, wrapCols, densityScale } = item;
    const { rows, cols, positions, partType, partIndex, metaK, paletteId, flowerIndex } = grid1;
    const stepScale = 1 / Math.max(0.5, densityScale);
    const stepAlong = baseStepAlong * stepScale;
    const stepAcross = baseStepAcross * stepScale;

    const rowArc = new Float32Array(rows);
    const sampleCols = wrapCols
      ? [0, Math.floor(cols * 0.25), Math.floor(cols * 0.5), Math.floor(cols * 0.75)]
      : [Math.floor(cols * 0.25), Math.floor(cols * 0.5), Math.floor(cols * 0.75)];

    for (let r = 1; r < rows; r++) {
      let dSum = 0;
      for (const sc of sampleCols) {
        const i0 = ((r - 1) * cols + sc) * 3;
        const i1 = (r * cols + sc) * 3;
        dSum += Math.hypot(
          positions[i1] - positions[i0],
          positions[i1 + 1] - positions[i0 + 1],
          positions[i1 + 2] - positions[i0 + 2]
        );
      }
      rowArc[r] = rowArc[r - 1] + dSum / sampleCols.length;
    }

    const totalLen = rowArc[rows - 1];
    if (totalLen < 1e-5) continue;

    const numLines = Math.max(2, Math.round(totalLen / stepAcross));
    const actualLineStep = totalLen / numLines;
    const colSegCount = wrapCols ? cols : cols - 1;
    const colArc = new Float32Array(colSegCount + 1);

    let rHint = 0;
    for (let li = 0; li < numLines; li++) {
      const targetLen = (li + 0.5) * actualLineStep;
      while (rHint < rows - 2 && rowArc[rHint + 1] < targetLen) rHint++;
      const segLen = Math.max(1e-6, rowArc[rHint + 1] - rowArc[rHint]);
      const fracR = rHint + clamp((targetLen - rowArc[rHint]) / segLen, 0, 1);

      const rFloor = Math.floor(fracR);
      const rCeil = Math.min(rows - 1, rFloor + 1);
      const tr = fracR - rFloor;

      colArc[0] = 0;
      for (let c = 0; c < colSegCount; c++) {
        const cNext = wrapCols ? (c + 1) % cols : c + 1;
        const ia0 = (rFloor * cols + c) * 3;
        const ia1 = (rCeil * cols + c) * 3;
        const ib0 = (rFloor * cols + cNext) * 3;
        const ib1 = (rCeil * cols + cNext) * 3;

        const ax = lerp(positions[ia0], positions[ia1], tr);
        const ay = lerp(positions[ia0 + 1], positions[ia1 + 1], tr);
        const az = lerp(positions[ia0 + 2], positions[ia1 + 2], tr);
        const bx = lerp(positions[ib0], positions[ib1], tr);
        const by = lerp(positions[ib0 + 1], positions[ib1 + 1], tr);
        const bz = lerp(positions[ib0 + 2], positions[ib1 + 2], tr);

        colArc[c + 1] = colArc[c] + Math.hypot(bx - ax, by - ay, bz - az);
      }

      const rowWidth = colArc[colSegCount];
      if (rowWidth < stepAlong * 0.42) continue;

      const numChars = Math.max(1, Math.round(rowWidth / stepAlong));
      const actualCharStep = rowWidth / numChars;
      const rowOffset = wrapCols ? ((li % 2) * 0.5) * actualCharStep : 0;

      let cHint = 0;
      for (let ci = 0; ci < numChars; ci++) {
        const jitter = (rand() - 0.5) * 0.08 * actualCharStep;
        let targetW = (ci + 0.5) * actualCharStep + rowOffset + jitter;
        if (wrapCols) {
          targetW = ((targetW % rowWidth) + rowWidth) % rowWidth;
          cHint = 0;
        } else {
          targetW = clamp(targetW, 0.001, rowWidth - 0.001);
        }

        while (cHint < colSegCount - 1 && colArc[cHint + 1] < targetW) cHint++;
        const segW = Math.max(1e-6, colArc[cHint + 1] - colArc[cHint]);
        const fracC = cHint + clamp((targetW - colArc[cHint]) / segW, 0, 1);

        sampleGridBilinear(grid0, fracR, fracC, wrapCols, tmpP0, tmpN0);
        sampleGridBilinear(gridMid, fracR, fracC, wrapCols, tmpPM, tmpN1);
        sampleGridBilinear(grid1, fracR, fracC, wrapCols, tmpP1, tmpN1);

        const uNorm = fracR / Math.max(1, rows - 1);
        const sNorm = wrapCols
          ? (fracC / cols) * 2 - 1
          : (fracC / Math.max(1, cols - 1)) * 2 - 1;

        const seed = rand();
        const fDelay = (flowerIndex / Math.max(1, BOUQUET_SPECS.length - 1)) * 0.34;

        let revealOrder = uNorm;
        if (partType === PART_STEM) {
          const yNorm = clamp((tmpP1[1] - BASE_Y) / (0.9 - BASE_Y), 0, 1);
          revealOrder = clamp(yNorm + (seed - 0.5) * 0.04, 0, 1);
        } else if (partType === PART_RIBBON) {
          // Wraps around the waist near the end of the stem phase
          revealOrder = clamp(0.68 + uNorm * 0.24 + (seed - 0.5) * 0.04, 0, 1);
        } else if (partType === PART_LEAF) {
          revealOrder = clamp((partIndex / 7) * 0.36 + uNorm * 0.56 + (seed - 0.5) * 0.05, 0, 1);
        } else if (partType === PART_ROSE_PETAL) {
          revealOrder = clamp(fDelay + metaK * 0.44 + uNorm * 0.2 + (seed - 0.5) * 0.05, 0, 1);
        } else if (partType === PART_TULIP_PETAL) {
          revealOrder = clamp(fDelay + 0.14 + uNorm * 0.42 + (seed - 0.5) * 0.05, 0, 1);
        } else if (partType === PART_DAISY_DISC) {
          revealOrder = clamp(fDelay + 0.08 + uNorm * 0.22 + (seed - 0.5) * 0.05, 0, 1);
        } else if (partType === PART_DAISY_PETAL) {
          revealOrder = clamp(fDelay + 0.22 + uNorm * 0.36 + (seed - 0.5) * 0.05, 0, 1);
        }

        const atlasIndex = cleanChars[charCursor % cleanChars.length];
        charCursor++;

        pos0Arr.push(tmpP0[0], tmpP0[1], tmpP0[2]);
        posMidArr.push(tmpPM[0], tmpPM[1], tmpPM[2]);
        pos1Arr.push(tmpP1[0], tmpP1[1], tmpP1[2]);
        norm0Arr.push(tmpN0[0], tmpN0[1], tmpN0[2]);
        norm1Arr.push(tmpN1[0], tmpN1[1], tmpN1[2]);
        partMetaArr.push(partType, paletteId, metaK, uNorm);
        glyphMetaArr.push(atlasIndex, seed, revealOrder, sNorm);
        partCounts[partType] = (partCounts[partType] ?? 0) + 1;
      }
    }
  }

  // Append volumetric florist filler florets (solidago, periwinkle-lavender spikes, baby's-breath clouds)
  const fillers = buildBouquetFillers(tier);
  for (let i = 0; i < fillers.length; i++) {
    const fp = fillers[i];
    const useLacy = fp.preferLacyChar && rand() < 0.65;
    const atlasIndex = useLacy
      ? lacyChars[Math.floor(rand() * lacyChars.length)]
      : cleanChars[charCursor++ % cleanChars.length];

    pos0Arr.push(fp.pos0[0], fp.pos0[1], fp.pos0[2]);
    posMidArr.push(fp.posMid[0], fp.posMid[1], fp.posMid[2]);
    pos1Arr.push(fp.pos1[0], fp.pos1[1], fp.pos1[2]);
    norm0Arr.push(fp.norm0[0], fp.norm0[1], fp.norm0[2]);
    norm1Arr.push(fp.norm1[0], fp.norm1[1], fp.norm1[2]);
    partMetaArr.push(PART_FILLER, fp.paletteId, fp.metaK, fp.uNorm);
    glyphMetaArr.push(atlasIndex, fp.seed, fp.revealOrder, fp.sNorm);
    partCounts[PART_FILLER]++;
  }

  const glyphCount = partMetaArr.length / 4;
  // Slightly larger crisp glyphs on mobile preserve lush velvety coverage with far less overdraw
  const quadScale = tier === 'mobile-low' ? 1.36 : tier === 'mobile-high' ? 1.3 : 1.2;
  const glyphQuadSize = charSize * quadScale;

  return {
    pos0: new Float32Array(pos0Arr),
    posMid: new Float32Array(posMidArr),
    pos1: new Float32Array(pos1Arr),
    norm0: new Float32Array(norm0Arr),
    norm1: new Float32Array(norm1Arr),
    partMeta: new Float32Array(partMetaArr),
    glyphMeta: new Float32Array(glyphMetaArr),
    glyphCount,
    glyphQuadSize,
    charSize,
    isMobileDensity,
    tier,
    shapeLabel: `[${glyphCount}×3]`,
    partCounts,
  };
}

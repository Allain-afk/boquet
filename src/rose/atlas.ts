import * as THREE from 'three';

export interface GlyphAtlas {
  texture: THREE.CanvasTexture;
  cellUvScale: number;
  cols: number;
  dispose: () => void;
}

const ATLAS_SIZE = 1024;
const ATLAS_COLS = 10;
const CELL_SIZE = 100; // 10 * 100 = 1000 <= 1024 with margin

async function waitForFonts(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => setTimeout(resolve, 800)),
    ]);
  } catch {
    // Fallback to system monospace gracefully
  }
}

export async function createGlyphAtlas(): Promise<GlyphAtlas> {
  await waitForFonts();

  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_SIZE;
  canvas.height = ATLAS_SIZE;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context for glyph atlas.');
  }

  ctx.clearRect(0, 0, ATLAS_SIZE, ATLAS_SIZE);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 72px "JetBrains Mono", "SF Mono", Menlo, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // ASCII 32..126 (95 printable characters)
  for (let i = 0; i < 95; i++) {
    const ch = String.fromCharCode(32 + i);
    const col = i % ATLAS_COLS;
    const row = Math.floor(i / ATLAS_COLS);
    const cx = col * CELL_SIZE + CELL_SIZE * 0.5;
    // Slight +2px vertical centering offset for crisp baseline alignment in monospace fonts
    const cy = row * CELL_SIZE + CELL_SIZE * 0.52;
    ctx.fillText(ch, cx, cy);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = false;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;

  return {
    texture,
    cellUvScale: CELL_SIZE / ATLAS_SIZE,
    cols: ATLAS_COLS,
    dispose: () => {
      texture.dispose();
    },
  };
}

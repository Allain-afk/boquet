import { useMemo } from 'react';
import type { RosePhase } from '../rose/renderer';

interface CodeInspectorProps {
  open: boolean;
  phase: RosePhase;
  bloom: number;
  elapsed: number;
  glyphCount: number;
  onClose: () => void;
}

interface CodeLine {
  num: number;
  code: string;
  shape?: string;
}

interface PhaseSnippet {
  fnName: string;
  comment: string;
  lines: (glyphCount: number) => CodeLine[];
}

const PHASE_SNIPPETS: Record<RosePhase, PhaseSnippet> = {
  grow_stem: {
    fnName: 'grow_stems()',
    comment: '# nine stems gathered in silk ribbon',
    lines: () => [
      { num: 12, code: 'waist = [dir_x * gather_r, -1.15, dir_z * gather_r]', shape: '[9×3]' },
      { num: 13, code: 'curve = bezier(base, waist, head_pos, tangent=head_up)', shape: '[9×54×12]' },
      { num: 14, code: 'ribbon = collar(y=[-1.26, -1.04]) + tails(2)', shape: '[14×38]' },
      { num: 15, code: 'radius = stem_r + flare * smoothstep(0.84, 1.0, u) ** 1.45', shape: '[9×54]' },
    ],
  },
  grow_leaves: {
    fnName: 'grow_leaves()',
    comment: '# serrated rose & tulip strap leaves',
    lines: () => [
      { num: 24, code: 'rose_leaves = [(-0.78, 1.30), (-1.18, -1.25), (-1.45, 0.70)]', shape: '[3×70×25]' },
      { num: 25, code: 'strap_leaves = arch_concave(waist, len=1.06..1.24)', shape: '[4×44×15]' },
      { num: 26, code: 'width = 0.27 * (sin(pi * u) ** 0.75) * (1.0 + 0.10 * saw)', shape: '[70×25]' },
      { num: 27, code: 'flutter = 0.022 * (u ** 2) * sin(1.35 * t + angle * 2)', shape: '[u, s]' },
    ],
  },
  grow_petals: {
    fnName: 'grow_bouquet(bloom)',
    comment: '# roses, tulips & daisies',
    lines: () => [
      { num: 41, code: 'roses = [petal_spiral(n=42), petal_spiral(n=30)]', shape: '[2×42×36×28]' },
      { num: 42, code: 'tulips = [cupped_whorl(inner=3, outer=3)] * 3', shape: '[3×6×28×22]' },
      { num: 43, code: 'daisies = [domed_disc() + ray_petals(n=22)] * 4', shape: '[4×22×18×9]' },
      { num: 44, code: 'fillers = solidago(6) + lavender(6) + babys_breath(7)', shape: '[19 sprays]' },
      { num: 45, code: 'opening = smoothstep(0.0, 0.55, bloom - 0.45 * (1.0 - k))', shape: '[9×1]' },
    ],
  },
  lay_text: {
    fnName: 'lay_text(bouquet)',
    comment: '# area-weighted arc-length glyphs',
    lines: (glyphCount) => [
      { num: 63, code: 'ADVANCE, LEADING = 0.66, 0.86', shape: 'const' },
      { num: 64, code: 'char_size = sqrt(weighted_area / (N * ADVANCE * LEADING))', shape: `[${glyphCount}]` },
      { num: 65, code: 'pos = eval_quad(pos_bud, pos_mid, pos_open, opening)', shape: `[${glyphCount}×3]` },
      { num: 66, code: 'sway = 0.015 * sin(0.8 * t + z * 0.65) * max(0, y + 1.15)', shape: '[breeze]' },
    ],
  },
  drift: {
    fnName: 'drift(home, N, age)',
    comment: '# outer rim curl-noise dissolve',
    lines: (glyphCount) => [
      { num: 81, code: 'push = normal * (0.25 * a + 0.05 * a * a)', shape: `[${glyphCount}×3]` },
      { num: 82, code: 'rise = vec3(0.0, 0.16, 0.0) * pow(a, 1.5)', shape: '[vec3]' },
      { num: 83, code: 'wind = 0.30 * a * curl(home * 1.6 + seed * 7.31)', shape: '[3D simplex]' },
      { num: 84, code: 'alpha *= 1.0 - smoothstep(1.2, 3.4, age)', shape: '[0..1]' },
    ],
  },
  render_frame: {
    fnName: 'render_frame(t)',
    comment: '# multi-species single-draw pass',
    lines: (glyphCount) => [
      { num: 96, code: 'color = species_ramp(part_type, palette_id, lum)', shape: '[8 ramps]' },
      { num: 97, code: 'lum = (0.08 + 0.64 * key_wrap + 0.24 * back_rim) * ao', shape: `[${glyphCount}×3]` },
      { num: 98, code: 'mv.xy += quad.xy * glyph_size * reveal_scale', shape: 'instanced' },
      { num: 99, code: 'gl_FragColor = vec4(pow(color, 1/2.2), mask * alpha)', shape: '1 draw' },
    ],
  },
};

function renderHighlightedLine(line: string) {
  const parts = line.split(/(\b(?:def|np|sin|cos|exp|pow|sqrt|abs|stack|lerp|smoothstep|curl|vec3|bezier|collar|tails|arch_concave|petal_spiral|cupped_whorl|domed_disc|ray_petals|orthonormal_frame|species_ramp|eval_quad|linspace|pi|GOLDEN|ADVANCE|LEADING)\b|#.*$)/g);
  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('#')) {
      return (
        <span key={idx} className="text-[#f6dce4]/38 italic">
          {part}
        </span>
      );
    }
    if (['np', 'sin', 'cos', 'exp', 'pow', 'sqrt', 'abs', 'stack', 'lerp', 'smoothstep', 'curl', 'vec3', 'bezier', 'collar', 'tails', 'arch_concave', 'petal_spiral', 'cupped_whorl', 'domed_disc', 'ray_petals', 'orthonormal_frame', 'species_ramp', 'eval_quad', 'linspace'].includes(part)) {
      return (
        <span key={idx} className="text-[#d796aa]">
          {part}
        </span>
      );
    }
    if (['pi', 'GOLDEN', 'ADVANCE', 'LEADING'].includes(part)) {
      return (
        <span key={idx} className="text-[#9bc2a3]">
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function CodeInspector({ open, phase, bloom, elapsed, glyphCount, onClose }: CodeInspectorProps) {
  const snippet = PHASE_SNIPPETS[phase];
  const lines = useMemo(() => snippet.lines(glyphCount), [snippet, glyphCount]);

  if (!open) return null;

  return (
    <aside
      id="code-inspector"
      aria-label="Live procedural code inspector"
      className="fixed inset-x-3 z-30 mx-auto max-w-2xl border border-[#f6dce4]/14 bg-[#090809]/84 text-[#f6dce4]/86 shadow-2xl backdrop-blur-md transition-opacity duration-300 sm:inset-x-6"
      style={{
        bottom: 'calc(env(safe-area-inset-bottom, 0px) + 3.6rem)',
      }}
    >
      {/* Breadcrumb Header */}
      <div className="flex items-center justify-between gap-3 border-b border-[#f6dce4]/10 px-3.5 py-2 text-[11px] leading-none">
        <div className="flex min-w-0 items-center gap-1.5 truncate">
          <span className="text-[#f6dce4]/42">episodes/bouquet.py</span>
          <span className="text-[#f6dce4]/28">&gt;</span>
          <span className="truncate font-medium text-[#f6dce4]/92">{snippet.fnName}</span>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden text-[#9bc2a3]/68 sm:inline">{snippet.comment}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close code inspector"
            className="px-1.5 py-0.5 text-[11px] text-[#f6dce4]/45 transition-colors hover:text-[#f6dce4]"
          >
            [×]
          </button>
        </div>
      </div>

      {/* Code Lines */}
      <div className="code-scroll overflow-x-auto px-3.5 py-2.5 text-[11px] leading-[1.62] sm:text-[12px]">
        <pre className="m-0 font-mono">
          {lines.map((row) => (
            <div key={row.num} className="flex items-baseline justify-between gap-4 whitespace-pre">
              <div className="flex items-baseline gap-3">
                <span className="inline-block w-5 select-none text-right text-[#f6dce4]/24">
                  {row.num}
                </span>
                <code className="text-[#f6dce4]/82">{renderHighlightedLine(row.code)}</code>
              </div>
              {row.shape && (
                <span className="shrink-0 select-none text-[10px] tracking-wide text-[#f6dce4]/28">
                  {row.shape}
                </span>
              )}
            </div>
          ))}
        </pre>
      </div>

      {/* Telemetry Footer */}
      <div className="flex items-center justify-between gap-2 border-t border-[#f6dce4]/8 px-3.5 py-1.5 text-[10px] tracking-[0.06em] text-[#f6dce4]/42">
        <span>
          bloom <span className="text-[#d796aa]">{bloom.toFixed(2)}</span>
        </span>
        <span>
          glyphs <span className="text-[#9bc2a3]">{glyphCount.toLocaleString()}</span>
        </span>
        <span>
          t <span className="text-[#f6dce4]/72">{elapsed.toFixed(1)}s</span>
        </span>
      </div>
    </aside>
  );
}

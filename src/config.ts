/**
 * Digital Rose — Personalization Config
 * -------------------------------------
 * You can personalize any shared link without editing code using URL query parameters:
 *   ?to=Maya                          -> sets the entry greeting to "for Maya" (or pass "for Maya" verbatim)
 *   ?title=Still+blooming+for+you     -> overrides the dedication headline
 *   ?msg=A+flower+that+won%27t+wilt.  -> overrides the dedication note
 *   ?from=-+Alex                      -> displays a quiet signature beneath the note
 *   ?code=1                           -> opens the live code inspector by default (?code=0 to keep closed)
 *
 * Example:
 *   https://your-site.example/?to=Maya&msg=Always+in+bloom.&from=Alex&code=0
 */

export interface RoseConfig {
  recipientName: string;
  introLabel: string;
  dedicationTitle: string;
  dedicationNote: string;
  signature: string;
  codePanelDefaultOpen: boolean;
}

export const DEFAULT_CONFIG: RoseConfig = {
  recipientName: 'for you',
  introLabel: 'tap to open',
  dedicationTitle: 'Every bloom, written just for you',
  dedicationNote: "Roses, daisies, and tulips that won't ever wilt.",
  signature: '',
  codePanelDefaultOpen: false,
};

function sanitizeText(raw: string | null, maxLength: number): string | null {
  if (raw === null) return null;
  // Strip control characters and collapse whitespace
  const cleaned = raw.replace(/[\u0000-\u001F\u007F]/g, '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return null;
  return cleaned.slice(0, maxLength);
}

export function resolveConfig(search?: string): RoseConfig {
  const query = search ?? (typeof window !== 'undefined' ? window.location.search : '');
  const params = new URLSearchParams(query);

  const toParam = sanitizeText(params.get('to'), 48);
  const titleParam = sanitizeText(params.get('title'), 90);
  const msgParam = sanitizeText(params.get('msg'), 160);
  const fromParam = sanitizeText(params.get('from'), 48);
  const codeParam = params.get('code');

  let recipientName = DEFAULT_CONFIG.recipientName;
  if (toParam) {
    recipientName = /^for\s+/i.test(toParam) ? toParam : `for ${toParam}`;
  }

  let codePanelDefaultOpen = DEFAULT_CONFIG.codePanelDefaultOpen;
  if (codeParam === '1' || codeParam === 'true') codePanelDefaultOpen = true;
  if (codeParam === '0' || codeParam === 'false') codePanelDefaultOpen = false;

  return {
    recipientName,
    introLabel: DEFAULT_CONFIG.introLabel,
    dedicationTitle: titleParam ?? DEFAULT_CONFIG.dedicationTitle,
    dedicationNote: msgParam ?? DEFAULT_CONFIG.dedicationNote,
    signature: fromParam ?? DEFAULT_CONFIG.signature,
    codePanelDefaultOpen,
  };
}

/**
 * Builds a clean printable-ASCII text corpus that wraps across every surface
 * of the stem, leaves, and petals. Mixes the exact procedural math with gentle
 * poetic dedication phrases.
 */
export function buildSurfaceCorpus(config: RoseConfig): string {
  const phrases: string[] = [
    config.dedicationTitle,
    config.dedicationNote,
    config.recipientName,
    'golden = pi * (3 - sqrt(5))',
    'opening = smoothstep(0.0, 0.55, bloom - 0.45 * (1 - k))',
    'cup = 1.65 * exp(-v * lerp(5.0, 4.0, k^0.8))',
    'lip = smoothstep(0.55, 1.0, v) * lerp(0.18, 1.75, k) * opening',
    'ruffle = sin(5*s + 9*k + 0.9*t) * v^3 * k',
    'bend = 0.10 * sin(1.1 * y) + 0.012 * sin(0.8 * t) * y',
    'azimuth = i * GOLDEN + s * spread',
    'push = normal * (0.25 * a + 0.05 * a * a)',
    'rise = vec3(0, 0.16, 0) * pow(a, 1.5)',
    'wind = 0.30 * a * curl(home * 1.6 + seed)',
    'quiet light unfolding petal by petal',
    'soft edges held in steady motion',
    'velvet shadow, warm rim, still breath',
    'kept safe between the lines of math',
    'lay_text(bouquet, advance=0.66, leading=0.86)',
    'tulip_belly = 0.24 * sin(pi * v^0.78)',
    'daisy_ray = lerp(1.32, -0.14 * v^2, opening)',
    'roses + daisies + tulips gathered in ribbon',
    'chartreuse solidago, dusty lavender sprays',
    "baby's breath mist woven between every bloom",
    'width = 0.27 * sin(pi * u)^0.75',
    'grow_stems() grow_leaves() grow_bouquet()',
    'every curve remembers how to open',
  ];

  if (config.signature) {
    phrases.push(config.signature);
  }

  const joined = phrases
    .join('  *  ')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  return joined.length > 0 ? joined : 'a rose written in light and math';
}

/**
 * Digital Bouquet — Personalization Config
 * ----------------------------------------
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

export interface LoveQuote {
  text: string;
  author: string;
}

export const LOVE_QUOTES: ReadonlyArray<LoveQuote> = [
  { text: 'I cannot exist without you. I am forgetful of everything but seeing you again.', author: 'John Keats' },
  { text: 'My love has made me selfish. I cannot exist without you.', author: 'John Keats' },
  { text: 'Love is my religion—I could die for that.', author: 'John Keats' },
  { text: 'You pierce my soul. I am half agony, half hope.', author: 'Jane Austen' },
  { text: 'If I loved you less, I might be able to talk about it more.', author: 'Jane Austen' },
  { text: 'You have bewitched me, body and soul.', author: 'Jane Austen' },
  { text: 'If all else perished, and he remained, I should still continue to be.', author: 'Emily Bronte' },
  { text: 'He is more myself than I am.', author: 'Emily Bronte' },
  { text: 'Whatever our souls are made of, yours and mine are the same.', author: 'Emily Bronte' },
  { text: 'You are the knife I turn inside myself; that is love.', author: 'Franz Kafka' },
  { text: 'I carry your heart with me (I carry it in my heart).', author: 'E. E. Cummings' },
  { text: 'Love is so short, forgetting is so long.', author: 'Pablo Neruda' },
  { text: 'I crave your mouth, your voice, your hair.', author: 'Pablo Neruda' },
  { text: 'In one kiss, you will know all I have not said.', author: 'Pablo Neruda' },
  { text: 'I want to do with you what spring does with the cherry trees.', author: 'Pablo Neruda' },
  { text: 'I love you without knowing how, or when, or from where.', author: 'Pablo Neruda' },
  { text: 'You came, and I was crazy for you; and you cooled my mind that burned with longing.', author: 'Sappho' },
  { text: 'If equal affection cannot be, let the more loving one be me.', author: 'W. H. Auden' },
  { text: 'Ever has it been that love knows not its own depth until the hour of separation.', author: 'Kahlil Gibran' },
  { text: 'Love consists in this: that two solitudes protect and touch and greet each other.', author: 'Rainer Maria Rilke' },
  { text: 'I love thee to the depth and breadth and height my soul can reach.', author: 'Elizabeth Barrett Browning' },
  { text: 'I am yours, do not give myself back to me.', author: 'Rumi' },
  { text: 'The minute I heard my first love story, I started looking for you.', author: 'Rumi' },
  { text: 'If I had a flower for every time I thought of you, I could walk through my garden forever.', author: 'Alfred Lord Tennyson' },
  { text: 'And I will love thee still, my dear, till all the seas gang dry.', author: 'Robert Burns' },
  { text: 'I wish I had done everything on earth with you.', author: 'F. Scott Fitzgerald' },
  { text: 'I could make a paradise of the whole wide world with you.', author: 'John Keats' },
  { text: 'We loved with a love that was more than love.', author: 'Edgar Allan Poe' },
  { text: 'I seem to have loved you in numberless forms, numberless times.', author: 'Rabindranath Tagore' },
  { text: 'Unable are the loved to die, for love is immortality.', author: 'Emily Dickinson' },
  { text: 'When I saw you I fell in love, and you smiled because you knew.', author: 'Arrigo Boito' },
  { text: 'Tread softly because you tread on my dreams.', author: 'W. B. Yeats' },
  { text: 'I swear I could not love you more than I do right now, and yet I know I will tomorrow.', author: 'Leo Christopher' },
  { text: 'Come live with me and be my love.', author: 'Christopher Marlowe' },
  { text: 'I have found the one whom my soul loves.', author: 'Song of Solomon' },
  { text: 'You are my heart, my life, my one and only thought.', author: 'Arthur Conan Doyle' },
  { text: 'I am homesick for a place I am not sure even exists, yet I see it in you.', author: 'Anonymous' },
  { text: 'To love is to miss someone even when you just saw them.', author: 'Anonymous' },
  { text: 'Come back to me in dreams, where distance cannot reach.', author: 'Anonymous' },
  { text: 'My heart turns toward the warmth of your name.', author: 'Anonymous' },
  { text: 'In every quiet room, my thoughts still reach for you first.', author: 'Anonymous' },
  { text: 'Even in silence, you are the only voice I wait to hear.', author: 'Anonymous' },
  { text: 'I keep saving the best parts of my day just to tell you about them.', author: 'Anonymous' },
  { text: 'If I could fold the distance between us, I would keep you right here.', author: 'Anonymous' },
  { text: 'I have never wanted anyone the way my quiet hours want you.', author: 'Anonymous' },
  { text: 'Some evenings ache with nothing but the thought of you.', author: 'Anonymous' },
  { text: 'You are the wish I keep whispering under my breath.', author: 'Anonymous' },
  { text: 'No matter how far, my heart still leans in your direction.', author: 'Anonymous' },
];

export function pickRandomQuote(excludeText?: string): LoveQuote {
  const pool =
    excludeText && LOVE_QUOTES.length > 1
      ? LOVE_QUOTES.filter((q) => !excludeText.includes(q.text))
      : LOVE_QUOTES;
  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx] ?? LOVE_QUOTES[0];
}

export interface RoseConfig {
  recipientName: string;
  introLabel: string;
  dedicationTitle: string;
  dedicationNote: string;
  signature: string;
  codePanelDefaultOpen: boolean;
  hasCustomDedication: boolean;
}

export const DEFAULT_CONFIG: RoseConfig = {
  recipientName: 'for you',
  introLabel: 'tap to open',
  dedicationTitle: 'Every bloom, written just for you',
  dedicationNote: "Roses, daisies, and tulips that won't ever wilt.",
  signature: '',
  codePanelDefaultOpen: false,
  hasCustomDedication: false,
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

  const hasCustomDedication = Boolean(titleParam || msgParam);
  const quote = hasCustomDedication ? null : pickRandomQuote();

  return {
    recipientName,
    introLabel: DEFAULT_CONFIG.introLabel,
    dedicationTitle: titleParam ?? (quote ? `“${quote.text}”` : DEFAULT_CONFIG.dedicationTitle),
    dedicationNote: msgParam ?? (quote ? `— ${quote.author}` : DEFAULT_CONFIG.dedicationNote),
    signature: fromParam ?? DEFAULT_CONFIG.signature,
    codePanelDefaultOpen,
    hasCustomDedication,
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

/**
 * Original, copyright-free romantic felt-piano melody & warm harmonic cushion.
 * Synthesized 100% locally via Web Audio API (zero external audio files, zero licensing issues).
 *
 * Key: F Major | Tempo: 64 BPM | 12-bar looping ballad (~45 seconds per cycle)
 * Phrase I  (Bars 1–4):  Fmaj9 -> Am7 -> Bbmaj7 -> C6/9      (tender wonder)
 * Phrase II (Bars 5–8):  Dm9 -> Bbmaj9 -> Gm9 -> C9sus4/C9   (blooming affection)
 * Phrase III (Bars 9–12): Bbmaj7 -> Fmaj7/A -> Gm7/C9 -> Fmaj9 (warm swell & resolve)
 */

export interface MelodyNote {
  /** Beat offset inside the 4-beat bar (0..4) */
  beat: number;
  /** MIDI pitch number */
  midi: number;
  /** Duration in beats */
  dur: number;
  /** Relative velocity (0..1) */
  vel: number;
  /** Optional subtle stereo pan offset override */
  role?: 'melody' | 'harmony' | 'sparkle';
}

export interface ScoreBar {
  /** Pad bass/fifth anchor MIDI notes */
  padRoot: number;
  padFifth: number;
  notes: MelodyNote[];
}

export const TEMPO_BPM = 64;
export const BEATS_PER_BAR = 4;
export const BEAT_SECONDS = 60 / TEMPO_BPM; // 0.9375s
export const BAR_SECONDS = BEAT_SECONDS * BEATS_PER_BAR; // 3.75s

const MASTER_ACTIVE_GAIN = 0.72;
const LOOKAHEAD_MS = 120;
const SCHEDULE_AHEAD_SEC = 0.38;

// Tiny 1-sample silent WAV data URI used once on tap to switch older iOS Safari/WebViews
// from the muted "ambient" route to the active "playback" audio session.
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

export function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Helper for soft rolled left-hand accompaniment notes in a 4-beat bar.
 */
function lhRoll(midis: readonly number[], startBeat = 0, step = 0.5, baseVel = 0.32, dur = 3.2): MelodyNote[] {
  return midis.map((midi, i) => ({
    beat: startBeat + i * step,
    midi,
    dur: Math.max(0.8, dur - i * 0.25),
    vel: baseVel * (i === 0 ? 1.08 : i === 1 ? 0.92 : 0.84),
    role: 'harmony',
  }));
}

export const ROMANTIC_SCORE: ReadonlyArray<ScoreBar> = [
  // Bar 1: Fmaj9 — quiet opening sigh
  {
    padRoot: 41, // F2
    padFifth: 48, // C3
    notes: [
      ...lhRoll([53, 60, 67, 69], 0, 0.5, 0.28, 3.6), // F3 C4 G4 A4
      { beat: 0.0, midi: 69, dur: 1.5, vel: 0.72, role: 'melody' }, // A4
      { beat: 1.5, midi: 67, dur: 0.55, vel: 0.56, role: 'melody' }, // G4
      { beat: 2.0, midi: 69, dur: 1.0, vel: 0.68, role: 'melody' }, // A4
      { beat: 3.0, midi: 72, dur: 1.25, vel: 0.74, role: 'melody' }, // C5
    ],
  },
  // Bar 2: Am7 — tender descending answer
  {
    padRoot: 45, // A2
    padFifth: 52, // E3
    notes: [
      ...lhRoll([57, 64, 67, 72], 0, 0.5, 0.27, 3.5), // A3 E4 G4 C5
      { beat: 0.0, midi: 76, dur: 1.5, vel: 0.78, role: 'melody' }, // E5
      { beat: 1.5, midi: 74, dur: 0.55, vel: 0.62, role: 'melody' }, // D5
      { beat: 2.0, midi: 72, dur: 1.45, vel: 0.72, role: 'melody' }, // C5
      { beat: 3.5, midi: 69, dur: 0.65, vel: 0.58, role: 'melody' }, // A4
    ],
  },
  // Bar 3: Bbmaj7 — soft warmth
  {
    padRoot: 46, // Bb2
    padFifth: 53, // F3
    notes: [
      ...lhRoll([46, 53, 57, 62], 0, 0.5, 0.30, 3.6), // Bb2 F3 A3 D4
      { beat: 0.0, midi: 77, dur: 1.3, vel: 0.80, role: 'melody' }, // F5
      { beat: 1.25, midi: 76, dur: 0.8, vel: 0.68, role: 'melody' }, // E5
      { beat: 2.0, midi: 74, dur: 1.05, vel: 0.72, role: 'melody' }, // D5
      { beat: 3.0, midi: 69, dur: 1.15, vel: 0.62, role: 'melody' }, // A4
    ],
  },
  // Bar 4: C6/9 — gentle open longing lift
  {
    padRoot: 48, // C3
    padFifth: 55, // G3
    notes: [
      ...lhRoll([48, 55, 57, 62], 0, 0.5, 0.28, 3.6), // C3 G3 A3 D4
      { beat: 0.0, midi: 72, dur: 1.9, vel: 0.74, role: 'melody' }, // C5
      { beat: 2.0, midi: 74, dur: 1.0, vel: 0.66, role: 'melody' }, // D5
      { beat: 3.0, midi: 76, dur: 1.15, vel: 0.72, role: 'melody' }, // E5
    ],
  },
  // Bar 5: Dm9 — heartfelt bloom
  {
    padRoot: 50, // D3
    padFifth: 57, // A3
    notes: [
      ...lhRoll([50, 57, 60, 64], 0, 0.5, 0.30, 3.6), // D3 A3 C4 E4
      { beat: 0.0, midi: 77, dur: 1.5, vel: 0.82, role: 'melody' }, // F5
      { beat: 1.5, midi: 76, dur: 0.55, vel: 0.66, role: 'melody' }, // E5
      { beat: 2.0, midi: 74, dur: 1.05, vel: 0.74, role: 'melody' }, // D5
      { beat: 3.0, midi: 69, dur: 1.2, vel: 0.64, role: 'melody' }, // A4
    ],
  },
  // Bar 6: Bbmaj9 — rising affection
  {
    padRoot: 46, // Bb2
    padFifth: 53, // F3
    notes: [
      ...lhRoll([46, 53, 57, 60], 0, 0.5, 0.30, 3.6), // Bb2 F3 A3 C4
      { beat: 0.0, midi: 74, dur: 1.0, vel: 0.74, role: 'melody' }, // D5
      { beat: 1.0, midi: 77, dur: 1.0, vel: 0.82, role: 'melody' }, // F5
      { beat: 2.0, midi: 79, dur: 1.5, vel: 0.86, role: 'melody' }, // G5
      { beat: 3.5, midi: 77, dur: 0.65, vel: 0.68, role: 'melody' }, // F5
    ],
  },
  // Bar 7: Gm9 — intimate hush
  {
    padRoot: 43, // G2
    padFifth: 50, // D3
    notes: [
      ...lhRoll([43, 50, 53, 57], 0, 0.5, 0.29, 3.6), // G2 D3 F3 A3
      { beat: 0.0, midi: 76, dur: 1.0, vel: 0.76, role: 'melody' }, // E5
      { beat: 1.0, midi: 74, dur: 1.0, vel: 0.70, role: 'melody' }, // D5
      { beat: 2.0, midi: 70, dur: 1.05, vel: 0.66, role: 'melody' }, // Bb4
      { beat: 3.0, midi: 74, dur: 1.15, vel: 0.72, role: 'melody' }, // D5
    ],
  },
  // Bar 8: C9sus4 -> C9 — suspended breath before the swell
  {
    padRoot: 48, // C3
    padFifth: 55, // G3
    notes: [
      ...lhRoll([48, 55, 58, 65], 0, 0.5, 0.28, 2.2), // C3 G3 Bb3 F4
      { beat: 2.0, midi: 64, dur: 2.1, vel: 0.28, role: 'harmony' }, // E4 resolution
      { beat: 2.25, midi: 58, dur: 1.9, vel: 0.24, role: 'harmony' }, // Bb3
      { beat: 0.0, midi: 77, dur: 1.5, vel: 0.78, role: 'melody' }, // F5
      { beat: 1.5, midi: 76, dur: 0.55, vel: 0.66, role: 'melody' }, // E5
      { beat: 2.0, midi: 72, dur: 1.45, vel: 0.70, role: 'melody' }, // C5
      { beat: 3.5, midi: 67, dur: 0.65, vel: 0.56, role: 'melody' }, // G4
    ],
  },
  // Bar 9: Bbmaj7 — warm emotional swell
  {
    padRoot: 46, // Bb2
    padFifth: 53, // F3
    notes: [
      ...lhRoll([46, 53, 57, 62], 0, 0.5, 0.31, 3.6), // Bb2 F3 A3 D4
      { beat: 0.0, midi: 69, dur: 0.55, vel: 0.66, role: 'melody' }, // A4
      { beat: 0.5, midi: 74, dur: 1.0, vel: 0.76, role: 'melody' }, // D5
      { beat: 1.5, midi: 77, dur: 1.5, vel: 0.86, role: 'melody' }, // F5
      { beat: 3.0, midi: 76, dur: 1.15, vel: 0.74, role: 'melody' }, // E5
    ],
  },
  // Bar 10: Fmaj7/A — soaring peak, still gentle
  {
    padRoot: 45, // A2
    padFifth: 53, // F3
    notes: [
      ...lhRoll([45, 53, 57, 64], 0, 0.5, 0.30, 3.6), // A2 F3 A3 E4
      { beat: 0.0, midi: 72, dur: 1.0, vel: 0.74, role: 'melody' }, // C5
      { beat: 1.0, midi: 81, dur: 1.3, vel: 0.86, role: 'melody' }, // A5
      { beat: 2.25, midi: 79, dur: 0.8, vel: 0.72, role: 'melody' }, // G5
      { beat: 3.0, midi: 77, dur: 1.2, vel: 0.78, role: 'melody' }, // F5
    ],
  },
  // Bar 11: Gm7 -> C9 — tender cadence home
  {
    padRoot: 43, // G2
    padFifth: 50, // D3
    notes: [
      ...lhRoll([43, 50, 53, 58], 0, 0.45, 0.28, 2.0), // Gm7
      ...lhRoll([48, 55, 58, 64], 2.0, 0.45, 0.28, 2.2), // C9
      { beat: 0.0, midi: 74, dur: 1.0, vel: 0.74, role: 'melody' }, // D5
      { beat: 1.0, midi: 77, dur: 1.0, vel: 0.78, role: 'melody' }, // F5
      { beat: 2.0, midi: 76, dur: 1.0, vel: 0.72, role: 'melody' }, // E5
      { beat: 3.0, midi: 74, dur: 0.55, vel: 0.62, role: 'melody' }, // D5
      { beat: 3.5, midi: 72, dur: 0.65, vel: 0.60, role: 'melody' }, // C5
    ],
  },
  // Bar 12: Fmaj9 — peaceful lingering resolve with delicate upper sparkle
  {
    padRoot: 41, // F2
    padFifth: 48, // C3
    notes: [
      ...lhRoll([41, 48, 55, 57], 0, 0.5, 0.30, 3.9), // F2 C3 G3 A3
      { beat: 0.0, midi: 69, dur: 1.05, vel: 0.72, role: 'melody' }, // A4
      { beat: 1.0, midi: 72, dur: 1.05, vel: 0.70, role: 'melody' }, // C5
      { beat: 2.0, midi: 79, dur: 2.4, vel: 0.74, role: 'melody' }, // G5
      { beat: 2.45, midi: 77, dur: 2.0, vel: 0.38, role: 'sparkle' }, // F5
      { beat: 2.9, midi: 81, dur: 1.9, vel: 0.32, role: 'sparkle' }, // A5
    ],
  },
];

/**
 * Generates a velvety 2.0s stereo warm-hall impulse response procedurally.
 */
function createWarmReverbBuffer(ctx: AudioContext): AudioBuffer {
  const duration = 2.0;
  const length = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

  // Deterministic gentle PRNG for smooth satin reverb tail
  let s = 20260214 >>> 0;
  const rand = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (((t ^ (t >>> 14)) >>> 0) / 4294967296) * 2 - 1;
  };

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      // Smooth exponential envelope with very soft 18ms bloom onset
      const onset = Math.min(1, i / (ctx.sampleRate * 0.018));
      const decay = Math.pow(1 - t, 2.85);
      const raw = rand();
      // Gentle one-pole low-pass damping so tail feels warm, never fizzy
      last = last * 0.76 + raw * 0.24;
      data[i] = last * onset * decay * 0.55;
    }
  }

  return buffer;
}

export class RoseAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private warmthFilter: BiquadFilterNode | null = null;
  private dryBus: GainNode | null = null;
  private wetBus: GainNode | null = null;
  private padOscRoot: OscillatorNode | null = null;
  private padOscFifth: OscillatorNode | null = null;
  private padGain: GainNode | null = null;
  private unlockAudioEl: HTMLAudioElement | null = null;
  private readonly handleVisibilityChange: () => void;

  private schedulerTimer: number | null = null;
  private nextBarTime = 0;
  private barIndex = 0;
  private lastPadBar = -1;
  private started = false;
  private muted = false;
  private disposed = false;
  private isMobileAudio = false;

  constructor() {
    this.isMobileAudio =
      typeof navigator !== 'undefined' && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    this.handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        this.resumeIfNeeded();
      }
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
    }
  }

  private enablePlaybackAudioSession(): void {
    // iOS 17+ Safari AudioSession API (bypasses hardware silent switch for intentional playback)
    try {
      const nav = navigator as Navigator & { audioSession?: { type: string } };
      if (nav.audioSession) {
        nav.audioSession.type = 'playback';
      }
    } catch {
      // Ignore unsupported environments
    }

    // Older iOS Safari & in-app WebViews: play a 1-sample silent HTML5 audio clip inside the tap gesture
    try {
      if (!this.unlockAudioEl) {
        const el = document.createElement('audio');
        el.src = SILENT_WAV_DATA_URI;
        el.preload = 'auto';
        el.setAttribute('playsinline', '');
        el.setAttribute('webkit-playsinline', '');
        el.volume = 0.01;
        this.unlockAudioEl = el;
      }
      const p = this.unlockAudioEl.play();
      if (p && typeof p.catch === 'function') {
        void p.catch(() => {
          // Ignore if browser rejects silently
        });
      }
    } catch {
      // Ignore errors cleanly
    }
  }

  private playSilentUnlockBuffer(ctx: AudioContext): void {
    try {
      const buffer = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      // Ignore errors cleanly
    }
  }

  public unlockAndStart(): void {
    if (this.disposed) return;

    this.enablePlaybackAudioSession();

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      try {
        this.ctx = new AudioCtx();
      } catch {
        return;
      }

      // Immediately resume & trigger a 1-sample buffer inside the synchronous user gesture
      this.playSilentUnlockBuffer(this.ctx);
      if (this.ctx.state !== 'running') {
        void this.ctx
          .resume()
          .then(() => {
            if (!this.disposed && !this.muted) {
              this.applyGainTarget(MASTER_ACTIVE_GAIN, 1.4);
              this.scheduleAhead();
            }
          })
          .catch(() => {
            // Ignore autoplay rejection silently
          });
      }

      // Master chain: (dry + warm reverb) -> warmthFilter -> compressor -> masterGain -> speakers
      const master = this.ctx.createGain();
      master.gain.setValueAtTime(0.0001, this.ctx.currentTime);

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-12, this.ctx.currentTime);
      compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      compressor.ratio.setValueAtTime(3.5, this.ctx.currentTime);
      compressor.attack.setValueAtTime(0.012, this.ctx.currentTime);
      compressor.release.setValueAtTime(0.24, this.ctx.currentTime);

      const warmthFilter = this.ctx.createBiquadFilter();
      warmthFilter.type = 'lowpass';
      warmthFilter.frequency.setValueAtTime(1850, this.ctx.currentTime);
      warmthFilter.Q.setValueAtTime(0.55, this.ctx.currentTime);

      const dryBus = this.ctx.createGain();
      dryBus.gain.setValueAtTime(0.84, this.ctx.currentTime);

      const wetBus = this.ctx.createGain();
      wetBus.gain.setValueAtTime(this.isMobileAudio ? 0.34 : 0.38, this.ctx.currentTime);

      dryBus.connect(warmthFilter);
      if (this.isMobileAudio) {
        // Lightweight cross-fed stereo delay reverb for mobile (<1% CPU vs 2s FFT convolution)
        const delayL = this.ctx.createDelay(0.5);
        const delayR = this.ctx.createDelay(0.5);
        delayL.delayTime.setValueAtTime(0.19, this.ctx.currentTime);
        delayR.delayTime.setValueAtTime(0.29, this.ctx.currentTime);

        const dampL = this.ctx.createBiquadFilter();
        const dampR = this.ctx.createBiquadFilter();
        dampL.type = 'lowpass';
        dampR.type = 'lowpass';
        dampL.frequency.setValueAtTime(1150, this.ctx.currentTime);
        dampR.frequency.setValueAtTime(1150, this.ctx.currentTime);

        const fbL = this.ctx.createGain();
        const fbR = this.ctx.createGain();
        fbL.gain.setValueAtTime(0.34, this.ctx.currentTime);
        fbR.gain.setValueAtTime(0.34, this.ctx.currentTime);

        wetBus.connect(delayL);
        wetBus.connect(delayR);
        delayL.connect(dampL);
        delayR.connect(dampR);
        dampL.connect(fbL);
        dampR.connect(fbR);
        fbL.connect(delayR);
        fbR.connect(delayL);
        dampL.connect(warmthFilter);
        dampR.connect(warmthFilter);
      } else {
        const convolver = this.ctx.createConvolver();
        convolver.buffer = createWarmReverbBuffer(this.ctx);
        wetBus.connect(convolver);
        convolver.connect(warmthFilter);
      }

      warmthFilter.connect(compressor);
      compressor.connect(master);
      master.connect(this.ctx.destination);

      // Subtle breathing bass/fifth pad cushion gliding between chord roots
      const padGain = this.ctx.createGain();
      padGain.gain.setValueAtTime(0.095, this.ctx.currentTime);

      const padFilter = this.ctx.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.setValueAtTime(420, this.ctx.currentTime);
      padFilter.Q.setValueAtTime(0.5, this.ctx.currentTime);

      const padRoot = this.ctx.createOscillator();
      padRoot.type = 'sine';
      padRoot.frequency.setValueAtTime(midiToHz(ROMANTIC_SCORE[0].padRoot), this.ctx.currentTime);

      const padFifth = this.ctx.createOscillator();
      padFifth.type = 'triangle';
      padFifth.frequency.setValueAtTime(midiToHz(ROMANTIC_SCORE[0].padFifth) * 1.0012, this.ctx.currentTime);

      const fifthAtten = this.ctx.createGain();
      fifthAtten.gain.setValueAtTime(0.46, this.ctx.currentTime);

      padRoot.connect(padFilter);
      padFifth.connect(fifthAtten);
      fifthAtten.connect(padFilter);
      padFilter.connect(padGain);
      padGain.connect(dryBus);
      padGain.connect(wetBus);

      padRoot.start(this.ctx.currentTime);
      padFifth.start(this.ctx.currentTime);

      this.masterGain = master;
      this.warmthFilter = warmthFilter;
      this.dryBus = dryBus;
      this.wetBus = wetBus;
      this.padOscRoot = padRoot;
      this.padOscFifth = padFifth;
      this.padGain = padGain;
      this.started = true;

      this.barIndex = 0;
      this.lastPadBar = -1;
      this.nextBarTime = this.ctx.currentTime + 0.08;
    } else if (this.ctx.state !== 'running') {
      this.playSilentUnlockBuffer(this.ctx);
      void this.ctx
        .resume()
        .then(() => {
          if (!this.disposed && !this.muted) {
            this.applyGainTarget(MASTER_ACTIVE_GAIN, 0.8);
            this.scheduleAhead();
          }
        })
        .catch(() => {
          // Ignore autoplay rejection silently
        });
    }

    this.applyGainTarget(this.muted ? 0.0 : MASTER_ACTIVE_GAIN, 1.4);
    this.startScheduler();
    this.scheduleAhead();
  }

  public resumeIfNeeded(): void {
    if (this.disposed || !this.started || this.muted || !this.ctx) return;
    if (this.ctx.state !== 'running') {
      this.enablePlaybackAudioSession();
      this.playSilentUnlockBuffer(this.ctx);
      void this.ctx
        .resume()
        .then(() => {
          if (!this.disposed && !this.muted) {
            this.applyGainTarget(MASTER_ACTIVE_GAIN, 0.6);
            this.scheduleAhead();
          }
        })
        .catch(() => {
          // Ignore silently
        });
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!this.started) return;
    this.applyGainTarget(muted ? 0.0 : MASTER_ACTIVE_GAIN, 0.45);
  }

  public setBloomLevel(bloom: number): void {
    if (!this.ctx || !this.warmthFilter || !this.padGain || this.disposed) return;
    const clamped = Math.max(0, Math.min(1, bloom));
    // Warm felt tone opens delicately as the bouquet unfolds (bright enough for phone speakers)
    const cutoff = 1650 + clamped * 1000;
    this.warmthFilter.frequency.setTargetAtTime(cutoff, this.ctx.currentTime, 0.4);
    this.padGain.gain.setTargetAtTime(0.08 + clamped * 0.045, this.ctx.currentTime, 0.5);
  }

  public onReplay(): void {
    if (!this.ctx || this.disposed) return;
    // Gently restart the love theme from Bar 1 when replaying the bloom
    this.barIndex = 0;
    this.lastPadBar = -1;
    this.nextBarTime = this.ctx.currentTime + 0.35;
    if (this.warmthFilter && !this.muted) {
      this.warmthFilter.frequency.setTargetAtTime(1650, this.ctx.currentTime, 0.35);
    }
    this.scheduleAhead();
  }

  private startScheduler(): void {
    if (this.schedulerTimer !== null) return;
    this.schedulerTimer = window.setInterval(() => {
      this.scheduleAhead();
    }, LOOKAHEAD_MS);
  }

  private scheduleAhead(): void {
    if (!this.ctx || this.disposed || this.muted || this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    // Protect against bursts after returning from a backgrounded browser tab
    if (this.nextBarTime < now - 0.5) {
      this.nextBarTime = now + 0.08;
    }

    while (this.nextBarTime < now + SCHEDULE_AHEAD_SEC) {
      const bar = ROMANTIC_SCORE[this.barIndex % ROMANTIC_SCORE.length];
      this.scheduleBar(bar, this.nextBarTime, this.barIndex);
      this.nextBarTime += BAR_SECONDS;
      this.barIndex = (this.barIndex + 1) % ROMANTIC_SCORE.length;
    }
  }

  private scheduleBar(bar: ScoreBar, barStartTime: number, barIdx: number): void {
    if (!this.ctx || !this.padOscRoot || !this.padOscFifth) return;

    // Glide the soft bass/fifth pad cushion to the new chord
    if (barIdx !== this.lastPadBar) {
      this.padOscRoot.frequency.setTargetAtTime(midiToHz(bar.padRoot), barStartTime, 0.38);
      this.padOscFifth.frequency.setTargetAtTime(midiToHz(bar.padFifth) * 1.0012, barStartTime, 0.38);
      this.lastPadBar = barIdx;
    }

    for (let i = 0; i < bar.notes.length; i++) {
      const n = bar.notes[i];
      // Tiny deterministic rubato (±8ms) for an unhurried, human feel
      const rubato = Math.sin((barIdx * 13 + i * 7) * 1.7) * 0.008;
      const startTime = Math.max(this.ctx.currentTime + 0.005, barStartTime + n.beat * BEAT_SECONDS + rubato);
      const durationSec = Math.max(0.28, n.dur * BEAT_SECONDS);
      this.playFeltNote(n.midi, startTime, durationSec, n.vel, n.role ?? 'melody');
    }
  }

  /**
   * Intimate felt-piano note voice with soft hammer attack, gentle 2nd/3rd harmonics,
   * velocity-mapped warmth filter, subtle keyboard stereo pan, and automatic node cleanup.
   */
  private playFeltNote(
    midi: number,
    startTime: number,
    durationSec: number,
    velocity: number,
    role: 'melody' | 'harmony' | 'sparkle'
  ): void {
    if (!this.ctx || !this.dryBus || !this.wetBus) return;
    const ctx = this.ctx;
    const freq = midiToHz(midi);

    const oscFund = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const useThirdPartial = !this.isMobileAudio;
    const osc3 = useThirdPartial ? ctx.createOscillator() : null;

    oscFund.type = 'sine';
    oscFund.frequency.setValueAtTime(freq, startTime);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2.0, startTime);
    osc2.detune.setValueAtTime(1.5, startTime);

    if (osc3) {
      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(freq * 3.0, startTime);
      osc3.detune.setValueAtTime(-1.5, startTime);
    }

    const gFund = ctx.createGain();
    const g2 = ctx.createGain();
    const g3 = osc3 ? ctx.createGain() : null;
    const voiceOut = ctx.createGain();

    const v = Math.max(0.05, Math.min(1, velocity));
    const peak = role === 'melody' ? v * 0.38 : role === 'sparkle' ? v * 0.22 : v * 0.24;
    const attack = role === 'sparkle' ? 0.022 : 0.015;
    const releaseTail = role === 'harmony' ? 1.55 : role === 'sparkle' ? 1.85 : 1.35;
    const totalEnd = startTime + durationSec + releaseTail;

    // Velocity-mapped per-note low-pass filter so soft notes sound warmly felted yet clear on phone speakers
    const noteFilter = ctx.createBiquadFilter();
    noteFilter.type = 'lowpass';
    const baseCut = role === 'sparkle' ? 2450 : role === 'harmony' ? 1280 : 1850;
    noteFilter.frequency.setValueAtTime(Math.min(2850, baseCut * (0.68 + 0.55 * v)), startTime);
    noteFilter.Q.setValueAtTime(0.45, startTime);

    // Envelopes
    gFund.gain.setValueAtTime(0.0001, startTime);
    gFund.gain.linearRampToValueAtTime(1.0, startTime + attack);
    gFund.gain.exponentialRampToValueAtTime(0.28, startTime + durationSec * 0.72);
    gFund.gain.exponentialRampToValueAtTime(0.0001, totalEnd);

    g2.gain.setValueAtTime(0.0001, startTime);
    g2.gain.linearRampToValueAtTime(role === 'sparkle' ? 0.28 : 0.24, startTime + attack);
    g2.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec * 0.5 + 0.35);

    if (g3) {
      g3.gain.setValueAtTime(0.0001, startTime);
      g3.gain.linearRampToValueAtTime(role === 'sparkle' ? 0.11 : 0.075, startTime + attack);
      g3.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec * 0.32 + 0.18);
    }

    voiceOut.gain.setValueAtTime(peak, startTime);

    oscFund.connect(gFund);
    osc2.connect(g2);
    if (osc3 && g3) {
      osc3.connect(g3);
      g3.connect(noteFilter);
    }

    gFund.connect(noteFilter);
    g2.connect(noteFilter);
    noteFilter.connect(voiceOut);

    // Subtle piano keyboard stereo spread (low notes slightly left, high notes slightly right)
    let panNode: StereoPannerNode | null = null;
    if (typeof ctx.createStereoPanner === 'function') {
      panNode = ctx.createStereoPanner();
      const pan = Math.max(-0.24, Math.min(0.24, ((midi - 62) / 24) * 0.22));
      panNode.pan.setValueAtTime(pan, startTime);
      voiceOut.connect(panNode);
      panNode.connect(this.dryBus);
      panNode.connect(this.wetBus);
    } else {
      voiceOut.connect(this.dryBus);
      voiceOut.connect(this.wetBus);
    }

    oscFund.start(startTime);
    osc2.start(startTime);
    osc3?.start(startTime);

    const stopAt = totalEnd + 0.05;
    oscFund.stop(stopAt);
    osc2.stop(stopAt);
    osc3?.stop(stopAt);

    oscFund.onended = () => {
      oscFund.disconnect();
      osc2.disconnect();
      osc3?.disconnect();
      gFund.disconnect();
      g2.disconnect();
      g3?.disconnect();
      noteFilter.disconnect();
      voiceOut.disconnect();
      panNode?.disconnect();
    };
  }

  private applyGainTarget(target: number, timeConstant: number): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(Math.max(0.0001, target), now, timeConstant * 0.33);
  }

  public dispose(): void {
    this.disposed = true;
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    }
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    try {
      this.unlockAudioEl?.pause();
      this.padOscRoot?.stop();
      this.padOscFifth?.stop();
      if (this.ctx && this.ctx.state !== 'closed') {
        void this.ctx.close();
      }
    } catch {
      // Ignore cleanup errors
    }
    this.unlockAudioEl = null;
    this.padOscRoot = null;
    this.padOscFifth = null;
    this.padGain = null;
    this.dryBus = null;
    this.wetBus = null;
    this.warmthFilter = null;
    this.masterGain = null;
    this.ctx = null;
  }
}

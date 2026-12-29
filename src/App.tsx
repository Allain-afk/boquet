import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { CodeInspector } from './components/CodeInspector';
import { buildSurfaceCorpus, resolveConfig } from './config';
import { RoseAudio } from './rose/audio';
import { RoseScene, type RoseSceneHandle } from './rose/RoseScene';
import type { RosePhase, RoseTimelineSnapshot } from './rose/renderer';

export function App() {
  const config = useMemo(() => resolveConfig(), []);
  const corpus = useMemo(() => buildSurfaceCorpus(config), [config]);

  const sceneRef = useRef<RoseSceneHandle>(null);
  const audioRef = useRef<RoseAudio | null>(null);

  const [opened, setOpened] = useState(false);
  const [muted, setMuted] = useState(false);
  const [codeOpen, setCodeOpen] = useState(config.codePanelDefaultOpen);
  const [phase, setPhase] = useState<RosePhase>('grow_stem');
  const [dedicationVisible, setDedicationVisible] = useState(false);
  const [orbitHintVisible, setOrbitHintVisible] = useState(false);
  const [glyphCount, setGlyphCount] = useState(62000);
  const [telemetry, setTelemetry] = useState<{ bloom: number; elapsed: number }>({
    bloom: 0,
    elapsed: 0,
  });
  const [controlsActive, setControlsActive] = useState(true);
  const idleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const audio = new RoseAudio();
    audioRef.current = audio;
    return () => {
      audio.dispose();
      audioRef.current = null;
    };
  }, []);

  const bumpControlsActivity = useCallback(() => {
    setControlsActive(true);
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
    }
    idleTimerRef.current = window.setTimeout(() => {
      setControlsActive(false);
    }, 3400);
  }, []);

  useEffect(() => {
    if (!opened) return;
    bumpControlsActivity();
    const onMove = () => {
      bumpControlsActivity();
      if (!muted) {
        audioRef.current?.resumeIfNeeded();
      }
    };
    window.addEventListener('pointerdown', onMove, { passive: true });
    window.addEventListener('touchstart', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onMove);
      window.removeEventListener('touchstart', onMove);
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
    };
  }, [opened, muted, bumpControlsActivity]);

  const handleOpen = useCallback((e: MouseEvent<HTMLButtonElement>) => {
    // Unlock audio FIRST synchronously inside the user tap gesture (critical for iOS Safari / mobile WebViews)
    audioRef.current?.unlockAndStart();
    if (muted) {
      audioRef.current?.setMuted(true);
    }
    e.currentTarget.blur();
    setOpened(true);
    sceneRef.current?.start();
    bumpControlsActivity();
  }, [muted, bumpControlsActivity]);

  const handleReplay = useCallback(() => {
    setDedicationVisible(false);
    setOrbitHintVisible(false);
    setPhase('grow_stem');
    setTelemetry({ bloom: 0, elapsed: 0 });
    audioRef.current?.onReplay();
    sceneRef.current?.replay();
    bumpControlsActivity();
  }, [bumpControlsActivity]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      if (!next) {
        audioRef.current?.unlockAndStart();
      }
      audioRef.current?.setMuted(next);
      return next;
    });
    bumpControlsActivity();
  }, [bumpControlsActivity]);

  const handleToggleCode = useCallback(() => {
    setCodeOpen((prev) => !prev);
    bumpControlsActivity();
  }, [bumpControlsActivity]);

  const handleBloomUpdate = useCallback((bloom: number) => {
    audioRef.current?.setBloomLevel(bloom);
  }, []);

  const handleTelemetry = useCallback((snapshot: RoseTimelineSnapshot) => {
    setPhase(snapshot.phase);
    setTelemetry({ bloom: snapshot.bloom, elapsed: snapshot.elapsed });
  }, []);

  const handleReady = useCallback((stats: { glyphCount: number }) => {
    setGlyphCount(stats.glyphCount);
  }, []);

  const dedicationBottomStyle = codeOpen
    ? { bottom: 'calc(env(safe-area-inset-bottom, 0px) + 15.2rem)' }
    : { bottom: 'calc(env(safe-area-inset-bottom, 0px) + 3.8rem)' };

  return (
    <main className="rose-backdrop relative h-full w-full overflow-hidden">
      {/* Subtle atmospheric film grain */}
      <div className="rose-grain pointer-events-none fixed inset-0 z-[1]" aria-hidden="true" />

      {/* 3D Procedural Digital Rose Canvas */}
      <RoseScene
        ref={sceneRef}
        corpus={corpus}
        onBloomUpdate={handleBloomUpdate}
        onPhaseChange={setPhase}
        onDedicationVisible={setDedicationVisible}
        onOrbitHintVisible={setOrbitHintVisible}
        onTelemetry={handleTelemetry}
        onReady={handleReady}
      />

      {/* Quiet Entry Gate */}
      <div
        className={`fixed inset-0 z-40 flex flex-col items-center justify-center px-6 text-center transition-opacity duration-1000 ${
          opened ? 'pointer-events-none opacity-0' : 'opacity-100 rose-backdrop'
        }`}
        inert={opened}
      >
        <div className="flex flex-col items-center gap-7">
          <h1
            className="font-normal tracking-[0.22em] text-[#f6dce4]/90"
            style={{ fontSize: 'clamp(1.05rem, 0.85rem + 0.9vw, 1.5rem)' }}
          >
            {config.recipientName}
          </h1>

          <div className="h-px w-10 bg-[#d796aa]/40" aria-hidden="true" />

          <button
            type="button"
            onClick={handleOpen}
            disabled={opened}
            className="rose-pulse min-h-[42px] border border-[#f6dce4]/28 bg-[#0b090a]/45 px-7 py-2.5 text-xs uppercase tracking-[0.24em] text-[#f6dce4] transition-colors duration-300 hover:border-[#f6dce4]/65 hover:bg-[#6d3448]/22"
          >
            {config.introLabel}
          </button>
        </div>
      </div>

      {/* Quiet Dedication Caption (fades in after bloom completes, never covers petals) */}
      <div
        className={`pointer-events-none fixed inset-x-0 z-20 flex flex-col items-center px-6 text-center transition-all duration-[1400ms] ease-out ${
          opened && dedicationVisible
            ? codeOpen
              ? 'hidden opacity-0 sm:flex sm:translate-y-0 sm:opacity-90'
              : 'translate-y-0 opacity-100'
            : 'translate-y-2 opacity-0'
        }`}
        style={dedicationBottomStyle}
      >
        <p
          className="max-w-md font-normal tracking-[0.06em] text-[#f6dce4]/92"
          style={{
            fontSize: 'clamp(0.86rem, 0.78rem + 0.35vw, 1.05rem)',
            textShadow: '0 1px 18px rgba(5, 5, 5, 0.88)',
          }}
        >
          {config.dedicationTitle}
        </p>
        {config.dedicationNote && (
          <p
            className="mt-1.5 max-w-md text-[12px] tracking-[0.04em] text-[#d796aa]/78"
            style={{ textShadow: '0 1px 16px rgba(5, 5, 5, 0.9)' }}
          >
            {config.dedicationNote}
          </p>
        )}
        {config.signature && (
          <p className="mt-2 text-[11px] tracking-[0.14em] text-[#f6dce4]/52">
            {config.signature}
          </p>
        )}
      </div>

      {/* Subtle one-time drag hint */}
      <div
        className={`pointer-events-none fixed inset-x-0 z-20 flex justify-center transition-opacity duration-700 ${
          opened && orbitHintVisible && !codeOpen ? 'opacity-65' : 'opacity-0'
        }`}
        style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 1.05rem)' }}
      >
        <span className="text-[10px] uppercase tracking-[0.22em] text-[#f6dce4]/48">
          drag to orbit
        </span>
      </div>

      {/* Toggleable Live Code Inspector */}
      {opened && (
        <CodeInspector
          open={codeOpen}
          phase={phase}
          bloom={telemetry.bloom}
          elapsed={telemetry.elapsed}
          glyphCount={glyphCount}
          onClose={handleToggleCode}
        />
      )}

      {/* Minimal Floating Corner Controls */}
      {opened && (
        <nav
          aria-label="Rose controls"
          className={`fixed right-3 z-30 flex items-center gap-1.5 transition-opacity duration-500 sm:right-5 ${
            controlsActive || codeOpen ? 'opacity-92' : 'opacity-36 hover:opacity-95 focus-within:opacity-95'
          }`}
          style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 0.85rem)' }}
        >
          <button
            type="button"
            onClick={handleReplay}
            aria-label="Replay bloom animation"
            title="Replay bloom"
            className="flex min-h-[38px] min-w-[38px] items-center justify-center border border-[#f6dce4]/16 bg-[#0b090a]/72 text-[#f6dce4]/78 backdrop-blur-sm transition-colors hover:border-[#f6dce4]/42 hover:text-[#f6dce4] pointer-coarse:min-h-[42px] pointer-coarse:min-w-[42px]"
          >
            <svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </button>

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? 'Unmute ambient audio' : 'Mute ambient audio'}
            aria-pressed={muted}
            title={muted ? 'Unmute audio' : 'Mute audio'}
            className="flex min-h-[38px] min-w-[38px] items-center justify-center border border-[#f6dce4]/16 bg-[#0b090a]/72 text-[#f6dce4]/78 backdrop-blur-sm transition-colors hover:border-[#f6dce4]/42 hover:text-[#f6dce4] pointer-coarse:min-h-[42px] pointer-coarse:min-w-[42px]"
          >
            {muted ? (
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M11 5 6 9H2v6h4l5 4V5z" />
                <line x1="22" y1="9" x2="16" y2="15" />
                <line x1="16" y1="9" x2="22" y2="15" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M11 5 6 9H2v6h4l5 4V5z" />
                <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                <path d="M19 5a10 10 0 0 1 0 14" />
              </svg>
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleCode}
            aria-label={codeOpen ? 'Hide code inspector' : 'Show code inspector'}
            aria-expanded={codeOpen}
            aria-controls="code-inspector"
            title="Toggle code inspector"
            className={`flex min-h-[38px] items-center justify-center border px-2.5 text-[11px] tracking-[0.06em] backdrop-blur-sm transition-colors pointer-coarse:min-h-[42px] ${
              codeOpen
                ? 'border-[#d796aa]/58 bg-[#6d3448]/28 text-[#f6dce4]'
                : 'border-[#f6dce4]/16 bg-[#0b090a]/72 text-[#f6dce4]/78 hover:border-[#f6dce4]/42 hover:text-[#f6dce4]'
            }`}
          >
            &lt;/&gt;
          </button>
        </nav>
      )}
    </main>
  );
}

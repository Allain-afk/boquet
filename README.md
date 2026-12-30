# A Bouquet for You

A quiet, interactive 3D bouquet made of glowing monospace characters. It is a small personal gift page: open it, watch a bouquet grow and bloom, then read the dedication below it.

![Preview of the bouquet](docs/preview.png)

## What it does

- A hand-tied bouquet of 2 roses, 3 tulips, 4 daisies, filler sprays, leaves, and a silk ribbon, built with procedural math and drawn with tens of thousands of glyphs in one WebGL pass.
- A short opening sequence: stems grow, leaves unfold, flowers bloom, and the scene settles into a gentle drift.
- Drag to orbit the camera. Scroll or pinch to zoom.
- A quiet entry gate ("tap to open") starts the animation and unlocks the ambient audio.
- A dedication caption fades in after the bloom. Without a custom message, it rotates through a list of love quotes every 10 seconds.
- A live code inspector shows the math of the current phase, with bloom level, glyph count, and time.
- Controls in the bottom right: replay the bloom, mute or unmute the audio, and toggle the code inspector.
- Responsive layout, reduced-motion support, dynamic resolution scaling on mobile, and a fallback message when WebGL is not available.

## Tech stack

- React 19 and TypeScript
- Vite 6
- Three.js with custom GLSL shaders
- Tailwind CSS 4
- Web Audio API for the ambient sound (no audio files)

## Getting started

```bash
npm install
npm run dev
```

Open the local URL that Vite prints.

To build for production:

```bash
npm run build
npm run preview
```

## Personalize with URL parameters

You can make any shared link personal without editing code:

| Parameter | Effect | Example |
| --- | --- | --- |
| `to` | Greeting on the entry gate | `?to=Maya` |
| `title` | Dedication headline | `?title=Still+blooming+for+you` |
| `msg` | Dedication note | `?msg=A+flower+that+won%27t+wilt.` |
| `from` | Signature under the note | `?from=Alex` |
| `code` | Open the code inspector by default | `?code=1` (or `?code=0`) |

Example:

```
https://your-site.example/?to=Maya&msg=Always+in+bloom.&from=Alex&code=0
```

If you set `title` or `msg`, the rotating quotes are turned off and your text stays.

## Project layout

```
src/
  App.tsx                  Entry gate, caption, controls, state
  config.ts                URL personalization, quotes, text corpus
  index.css                Theme colors, grain, pulse animation
  components/
    CodeInspector.tsx      Live code panel with telemetry
  rose/
    RoseScene.tsx          React wrapper for the renderer
    renderer.ts            Three.js scene, camera, timeline, input
    geometry.ts            Procedural stems, leaves, petals, flowers
    sampling.ts            Area-weighted glyph placement and perf tiers
    shaders.ts             Vertex and fragment shaders
    atlas.ts               Glyph texture atlas
    audio.ts               Procedural ambient audio
```

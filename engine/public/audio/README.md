# Audio Clips Directory (`public/audio/`)

Place `.wav`, `.mp3`, `.ogg`, or `.m4a` files in this folder to reference them in a scene's `audioClips` array via `/audio/<filename>`.

For the complete catalog of all **12 procedural WebAudio synthesizers** (`src/audio/sfx/*.ts`), **7 pre-rendered `.wav` tracks** (`public/audio/*.wav` + `scripts/sfx/*.mjs`), and **8 Gemini TTS voiceover tracks**, see [`docs/AUDIO_CATALOG.md`](../../docs/AUDIO_CATALOG.md).

---

## Bundled `.wav` Tracks in `public/audio/`

Each `.wav` file below is deterministically synthesized by its own modular script in `scripts/sfx/<clipName>.mjs` (orchestrated by `scripts/sfx/index.mjs`):

| File (`public/audio/`) | Generator Script (`scripts/sfx/`) | Duration | Default Vol | Description & Fitting Themes |
| :--- | :--- | :---: | :---: | :--- |
| `history-tension-bgm.wav` | `scripts/sfx/historyTensionBgm.mjs` | `24.0s` | `0.42` | 120 BPM documentary tension underscore (D-minor bass pulse, clock ticks, rising strings, snare & brass climax). Themes: `shorts`, `geopolitics`, `ww1`, `ww2`, `cold_war`, `espionage`. |
| `wartime-march-bgm.wav` | `scripts/sfx/wartimeMarchBgm.mjs` | `24.0s` | `0.45` | 116 BPM wartime tactical march (military snare cadence, timpani downbeats, heroic brass ostinato). Themes: `ww1`, `ww2`, `military`, `strategy`, `war_room`, `airlift`. |
| `telegraph-dispatch.wav` | `scripts/sfx/telegraphDispatch.mjs` | `2.2s` | `0.78` | Intercepted 780 Hz CW Morse code dispatch burst with relay clicks and wax-sealed paper unfold rustle. Themes: `telegram`, `ww1`, `ww2`, `espionage`, `communications`. |
| `bomber-squadron.wav` | `scripts/sfx/bomberSquadron.mjs` | `4.0s` | `0.62` | Multi-engine WW2 radial propeller bomber squadron overflight with Doppler pitch glide and propwash rumble. Themes: `aviation`, `ww2`, `airlift`, `bomber`, `europe`. |
| `artillery-impact.wav` | `scripts/sfx/artilleryImpact.mjs` | `1.8s` | `0.82` | Descending artillery shell whistle followed by concussive sub-bass detonation and rolling battlefield rumble. Themes: `combat`, `ww1`, `ww2`, `explosion`, `artillery`. |
| `zimmermann-telegram-bgm.wav` | `scripts/sfx/zimmermannTelegramBgm.mjs` | `31.6s` | `0.24` | 3-act WWI score: 108 BPM border pizzicato (0–8.0s) → 122 BPM Room 40 espionage/Morse ducked under officer (8.0–21.0s) → 134 BPM war declaration snare & brass (21.0–31.6s). |
| `warsaw-airlift-bgm.wav` | `scripts/sfx/warsawAirliftBgm.mjs` | `34.8s` | `0.24` | 3-act WWII score: 96 BPM nocturnal minor strings ducked under fighter (0–14.8s) → 118 BPM infographic pizzicato (14.8–21.5s) → 132 BPM heroic aviation brass & snare (21.5–34.8s). |

---

## Regenerating Bundled `.wav` Tracks

```sh
agy-node scripts/sfx/index.mjs
```

---

## Example `audioClips` Usage in a Scene

```ts
audioClips: [
  {
    id: 'bgm-tension',
    src: '/audio/history-tension-bgm.wav',
    startTime: 0.0,
    duration: 24.0,
    volume: 0.42,
    label: 'Documentary Tension Pulse & Diplomatic Crisis Score',
  },
  {
    id: 'telegraph-sfx',
    src: '/audio/telegraph-dispatch.wav',
    startTime: 6.5,
    duration: 2.2,
    volume: 0.78,
    label: 'Intercepted Morse Telegraph Dispatch',
  },
]
```

# Animated History Studio — Master Audio & Sound Effects Catalog (`AUDIO_CATALOG.md`)

> Single source of truth for all **12** procedural WebAudio synthesizers (`src/audio/sfx/*.ts`) and **7** pre-rendered `.wav` generators (`scripts/sfx/*.mjs` → `public/audio/*.wav`) in Animated History Studio (mirrored at `skills/history-audio/references/audio-catalog.md`).

---

## 1. Historical Theme-to-Audio Quick Lookup

| Historical Theme / Beat | Recommended BGM (`audioClips`) | Recommended Procedural Cues (`audioCues`) | Recommended `.wav` Foley / SFX (`audioClips`) |
| :--- | :--- | :--- | :--- |
| **Diplomatic Crisis / Espionage / Telegram** (`zimmermann-telegram`, `ww1`, `cold_war`) | `/audio/zimmermann-telegram-bgm.wav` (`31.6s` 3-section WWI score) or `/audio/history-tension-bgm.wav` (`24.0s` D-minor pulse, ducked `0.22–0.32`) | `whoosh`, `morse_beep`, `paper_rustle`, `typewriter_tick`, `stamp_slam`, `tension_pulse` | `/audio/telegraph-dispatch.wav`, `/audio/artillery-impact.wav` |
| **WW2 Airlift / Mobilization / Battle** (`warsaw-airlift-1944`, `ww2`, `aviation`) | `/audio/warsaw-airlift-bgm.wav` (`34.8s` 3-section WWII score) or `/audio/wartime-march-bgm.wav` (`24.0s` 116 BPM military snare & brass, ducked `0.24–0.35`) | `march_snare`, `drum_roll`, `plane_propeller`, `artillery_boom`, `pop`, `victory_brass` | `/audio/bomber-squadron.wav`, `/audio/artillery-impact.wav` |
| **Infographics / Maps / Declarations** (`shorts`, `geopolitics`) | `/audio/history-tension-bgm.wav` | `whoosh`, `pop`, `typewriter_tick`, `stamp_slam`, `drum_roll`, `victory_brass` | `/audio/telegraph-dispatch.wav` |

---

## 2. Procedural WebAudio Synthesizers (`src/audio/sfx/*.ts` — 12 `AudioCueKind` Modules)

Registered in [`src/audio/sfx/index.ts`](../src/audio/sfx/index.ts) (`PROCEDURAL_SFX_MODULES` and `PROCEDURAL_SFX_REGISTRY`):

| `AudioCueKind` | Module File | Category | Default Freq (`Hz`) | Default Dur (`s`) | Sound Description & Synthesis Technique | Fitting Themes |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `'whoosh'` | `src/audio/sfx/whoosh.ts` | `transition` | `520` | `0.36` | Bandpass-swept air rush (`0.4x -> 2.1x -> 0.65x`) for snappy map pans and arrow sweeps. | `shorts`, `map`, `transition`, `arrow`, `documentary` |
| `'stamp_slam'` | `src/audio/sfx/stampSlam.ts` | `impact` | `110` | `0.34` | Heavy desk thud (`freq -> 38 Hz` drop) + crisp paper-slap transient for bold `WAR!` / pill stamps. | `stamp`, `declaration`, `war`, `treaty`, `headline`, `shorts` |
| `'pop'` | `src/audio/sfx/pop.ts` | `foley` | `480` | `0.16` | Fast upward sine pop (`0.55x -> 1.85x`) for city pins, speech bubbles, and stat counters. | `callout`, `ui`, `bubble`, `map_pin`, `infographic`, `shorts` |
| `'morse_beep'` | `src/audio/sfx/morseBeep.ts` | `communications` | `780` | `0.44` | Crisp `780 Hz` CW telegraph dot-dash-dot pattern with tight envelope shaping. | `telegram`, `ww1`, `ww2`, `espionage`, `communications`, `war_room` |
| `'plane_propeller'` | `src/audio/sfx/planePropeller.ts` | `aviation` | `115` | `0.95` | Low-frequency engine fundamental + `16 Hz` blade-chop amplitude-modulated propwash. | `aviation`, `ww2`, `airlift`, `bomber`, `flight_path` |
| `'artillery_boom'` | `src/audio/sfx/artilleryBoom.ts` | `combat` | `90` | `0.85` | Sub-bass shockwave (`freq -> 32 Hz`) + crack transient + lowpass battlefield rumble. | `combat`, `explosion`, `ww1`, `ww2`, `artillery`, `battle` |
| `'drum_roll'` | `src/audio/sfx/drumRoll.ts` | `military` | `220` | `0.72` | Accelerating snare-drum crescendo leading into dramatic reveals or war declarations. | `military`, `suspense`, `reveal`, `war`, `parade`, `shorts` |
| `'march_snare'` | `src/audio/sfx/marchSnare.ts` | `military` | `190` | `0.62` | Crisp military 4-hit snare cadence (`L-R-L-R`) anchored by a field bass downbeat. | `march`, `infantry`, `parade`, `ww1`, `ww2`, `army` |
| `'paper_rustle'` | `src/audio/sfx/paperRustle.ts` | `foley` | `1600` | `0.32` | Highpass/bandpass filtered crinkle burst for opening wax-sealed telegrams and treaties. | `telegram`, `treaty`, `dossier`, `envelope`, `war_room`, `foley` |
| `'typewriter_tick'` | `src/audio/sfx/typewriterTick.ts` | `communications` | `1450` | `0.28` | Rapid mechanical keystrike burst for top-right Date/Era stamps and archival dossiers. | `date_stamp`, `archive`, `telegram`, `typewriter`, `newsroom` |
| `'tension_pulse'` | `src/audio/sfx/tensionPulse.ts` | `musical_cue` | `110` | `0.90` | Deep D-minor documentary suspense pulse (`1.0x` + `1.5x` fifth harmonic) for turning points. | `suspense`, `geopolitics`, `espionage`, `cold_war`, `crisis`, `documentary` |
| `'victory_brass'` | `src/audio/sfx/victoryBrass.ts` | `musical_cue` | `293.66` | `0.90` | Ascending heroic brass triad (`1.0x`, `1.25x`, `1.5x`) with lowpass sawtooth horn warmth. | `victory`, `fanfare`, `treaty`, `heroic`, `finale`, `documentary` |

---

## 3. Pre-Rendered `.wav` Audio Generators (`scripts/sfx/*.mjs` — 7 Catalog Entries)

Registered in [`scripts/sfx/index.mjs`](../scripts/sfx/index.mjs) (`WAV_SFX_MODULES`) and [`src/audio/sfx/index.ts`](../src/audio/sfx/index.ts) (`AUDIO_CLIP_CATALOG`). Regenerate via `agy-node scripts/sfx/index.mjs`.

| Clip ID & `src` Path | Generator Module | Category | Duration (`s`) | Default Vol | Description | Themes |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| **`history-tension-bgm`**<br>`/audio/history-tension-bgm.wav` | `scripts/sfx/historyTensionBgm.mjs` | `bgm` | `24.0s` | `0.42` | 24-second historical Shorts underscore pairing a pulsing D-minor sub-bass ostinato, crisp documentary clock ticks, rising string pads, and a dramatic snare crescendo. | `shorts`, `geopolitics`, `ww1`, `ww2`, `cold_war`, `espionage`, `documentary` |
| **`wartime-march-bgm`**<br>`/audio/wartime-march-bgm.wav` | `scripts/sfx/wartimeMarchBgm.mjs` | `bgm` | `24.0s` | `0.45` | 116 BPM military field score combining disciplined snare cadence, resonant timpani downbeats, heroic brass fifths, and urgent minor-key strings. | `ww1`, `ww2`, `military`, `strategy`, `war_room`, `airlift`, `shorts` |
| **`telegraph-dispatch`**<br>`/audio/telegraph-dispatch.wav` | `scripts/sfx/telegraphDispatch.mjs` | `sfx` | `2.2s` | `0.78` | CW 780 Hz wireless Morse code dispatch burst layered with mechanical telegraph relay clicks and crisp envelope paper rustle. | `telegram`, `ww1`, `ww2`, `espionage`, `communications`, `war_room` |
| **`bomber-squadron`**<br>`/audio/bomberSquadron.wav` | `scripts/sfx/bomberSquadron.mjs` | `ambient` | `4.0s` | `0.62` | Multi-engine radial propeller drone with Doppler flyover pitch curve, blade-chop modulation, and deep airframe wind wash. | `aviation`, `ww2`, `airlift`, `bomber`, `europe` |
| **`artillery-impact`**<br>`/audio/artilleryImpact.mjs` | `scripts/sfx/artilleryImpact.mjs` | `sfx` | `1.8s` | `0.82` | Descending incoming artillery whistle culminating in a concussive sub-bass detonation and rolling battlefield debris rumble. | `combat`, `ww1`, `ww2`, `explosion`, `artillery`, `battle` |
| **`zimmermann-telegram-bgm`**<br>`/audio/zimmermann-telegram-bgm.wav` | `scripts/sfx/zimmermannTelegramBgm.mjs` | `bgm` | `31.6s` | `0.24` | Dynamic 3-section WWI Shorts score: 108 BPM border pizzicato (`0.0–8.0s`) → 122 BPM Room 40 espionage staccato & Morse motif ducked under officer dialogue (`8.0–21.0s`) → 134 BPM war declaration snare, timpani & brass climax (`21.0–31.6s`). | `ww1`, `espionage`, `telegram`, `zimmermann`, `shorts`, `war_room`, `geopolitics` |
| **`warsaw-airlift-bgm`**<br>`/audio/warsaw-airlift-bgm.wav` | `scripts/sfx/warsawAirliftBgm.mjs` | `bgm` | `34.8s` | `0.24` | Dynamic 3-section WWII documentary score: 96 BPM nocturnal minor strings & distant snare ducked under Polish fighter dialogue (`0.0–14.8s`) → 118 BPM troop-ratio pizzicato (`14.8–21.5s`) → 132 BPM heroic aviation brass & driving snare (`21.5–34.8s`). | `ww2`, `warsaw`, `airlift`, `aviation`, `resistance`, `documentary`, `shorts` |

---

## 4. Bundled Gemini TTS Showcase Voiceovers (`public/audio/*.wav` — 8 Clips)

Generated with `gemini-3.8-flash-tts` (`24 kHz` 16-bit mono WAV) via `scripts/generate_audio.mjs` and synced to showcase scene act boundaries and 8 FPS speaking mouth windows:

| WAV File (`public/audio/`) | Scene | Preset / Voice | Measured Dur (`s`) | Scheduled Window |
| :--- | :--- | :--- | :---: | :--- |
| `zimmermann-act1-narrator.wav` | `zimmermann-telegram` | `shorts_narrator` (`Fenrir`) | `7.400s` | `0.20s–7.60s` |
| `zimmermann-act2-narrator.wav` | `zimmermann-telegram` | `shorts_narrator` (`Fenrir`) | `5.470s` | `8.30s–13.77s` |
| `zimmermann-act2-officer.wav` | `zimmermann-telegram` | `british_officer` (`Iapetus`) | `6.490s` | `14.10s–20.59s` |
| `zimmermann-act3-narrator.wav` | `zimmermann-telegram` | `shorts_narrator` (`Fenrir`) | `9.670s` | `21.30s–30.97s` |
| `warsaw-act1-narrator.wav` | `warsaw-airlift-1944` | `documentary_narrator` (`Charon`) | `9.100s` | `0.20s–9.30s` |
| `warsaw-act1-soldier.wav` | `warsaw-airlift-1944` | `soldier` (`Orus`) | `4.780s` | `9.60s–14.38s` |
| `warsaw-act2-narrator.wav` | `warsaw-airlift-1944` | `documentary_narrator` (`Charon`) | `5.900s` | `15.10s–21.00s` |
| `warsaw-act3-narrator.wav` | `warsaw-airlift-1944` | `documentary_narrator` (`Charon`) | `12.390s` | `21.80s–34.19s` |

---

## 5. Gemini TTS Voiceover Integration (`docs/VOICE_CATALOG.md`)
For narration, character voices, and multi-speaker dialogue (`tts`, `dialogue`, `voice-design`, `voices`, `check-key`, `set-key`), see **[`docs/VOICE_CATALOG.md`](./VOICE_CATALOG.md)** (`skills/history-voiceover/SKILL.md`).

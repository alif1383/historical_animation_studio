# Animated History Studio — Master Audio & Sound Effects Catalog (`AUDIO_CATALOG.md`)

> Single source of truth for all **12** procedural WebAudio synthesizers (`src/audio/sfx/*.ts`) and **19** pre-rendered `.wav` generators (`scripts/sfx/*.mjs` → `public/audio/*.wav`) in Animated History Studio (mirrored at `skills/history-audio/references/audio-catalog.md`).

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

## 3. Pre-Rendered `.wav` Audio Generators (`scripts/sfx/*.mjs` — 19 Catalog Entries)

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
| **`great-hedge-bgm`**<br>`/audio/great-hedge-bgm.wav` | `scripts/sfx/greatHedgeBgm.mjs` | `bgm` | `59.55s` | `0.23` | Dynamic 4-section colonial Indian salt-hedge score: 112 BPM D-Dorian map pizzicato → 124 BPM Victorian office staccato ducked under Clerk & Hume → 130 BPM customs-patrol snare & timpani → dry comedic pulse & sweeping ironic brass finale. | `india`, `british_raj`, `colonial`, `salt_tax`, `shorts`, `bureaucracy`, `documentary` |
| **`kettle-war-bgm`**<br>`/audio/kettle-war-bgm.wav` | `scripts/sfx/kettleWarBgm.mjs` | `bgm` | `54.67s` | `0.23` | Dynamic 4-act Baroque satire & naval standoff score: 112 BPM D-minor blockade pizzicato → 122 BPM Viennese march → 128 BPM cannonball snare roll & dry comic captain beat → courtly treaty strings & ironic brass cadence. | `18th-century`, `baroque`, `dutch`, `austria`, `naval`, `comedy`, `shorts` |
| **`qilin-giraffe-bgm`**<br>`/audio/qilin-giraffe-bgm.wav` | `scripts/sfx/qilinGiraffeBgm.mjs` | `bgm` | `46.92s` | `0.23` | Dynamic 5-section Ming maritime & imperial court score in D-major / A-pentatonic: Treasure Fleet pizzicato → ceremonial Nanjing arrival → comedic qilin inspection → regal court timpani → triumphant brass finale. | `ming`, `china`, `africa`, `maritime`, `comedy`, `imperial`, `shorts` |
| **`lobster-war-bgm`**<br>`/audio/lobster-war-bgm.wav` | `scripts/sfx/lobsterWarBgm.mjs` | `bgm` | `49.78s` | `0.24` | Dynamic 5-section Cold-War maritime comedy & naval tension score: jaunty Atlantic pizzicato → cheeky French staccato → dry kangaroo sting → 134 BPM zero-shot naval snare → warm 1964 quota treaty brass resolution. | `brazil`, `france`, `naval`, `maritime`, `cold_war`, `diplomacy`, `comedy`, `shorts` |
| **`persian-royal-road-bgm`**<br>`/audio/persian-royal-road-bgm.wav` | `scripts/sfx/persianRoyalRoadBgm.mjs` | `bgm` | `51.70s` | `0.23` | Dynamic 5-section Achaemenid D-Hijaz/D-major score: Royal Road plucked hook → Susa Palace decree ducked under Darius I → 134 BPM galloping relay infographic → Aegean lyre ducked under Herodotus → 2024–2025 archaeology brass finale. | `persia`, `ancient`, `iran`, `turkey`, `greece`, `archaeology`, `comedy`, `shorts` |
| **`nepal-carried-cars-bgm`**<br>`/audio/nepal-carried-cars-bgm.wav` | `scripts/sfx/nepalCarriedCarsBgm.mjs` | `bgm` | `53.65s` | `0.23` | Dynamic 5-section 1922–1956 Himalayan caper score: D-pentatonic map pizzicato → Rana Palace staccato → 130 BPM mountain porter march → sparse deadpan porter beat → 1956 Tribhuvan Highway D-major brass finale. | `nepal`, `himalayas`, `cars`, `1920s`, `comedy`, `geography`, `shorts` |
| **`britain-window-tax-bgm`**<br>`/audio/britain-window-tax-bgm.wav` | `scripts/sfx/britainWindowTaxBgm.mjs` | `bgm` | `53.60s` | `0.23` | Dynamic 5-section Georgian satire score: Baroque map hook → William III Parliament strings → street brick-slam caper → London/Bath/Edinburgh snare drive → 1851 repeal & 1863 myth-busted brass finale. | `britain`, `georgian`, `tax`, `1696`, `parliament`, `comedy`, `shorts` |
| **`morocco-us-treaty-bgm`**<br>`/audio/morocco-us-treaty-bgm.wav` | `scripts/sfx/moroccoUsTreatyBgm.mjs` | `bgm` | `51.98s` | `0.23` | Dynamic 5-section Atlantic & Marrakesh diplomacy score: 1777 ports-open pizzicato → Sultan Mohammed III court → 1784 *Betsey* capture → frantic Congress ticks → 1786 Treaty of Peace and Friendship brass resolution. | `morocco`, `usa`, `diplomacy`, `1777`, `maritime`, `treaty`, `comedy`, `shorts` |
| **`whisky-war-bgm`**<br>`/audio/whisky-war-bgm.wav` | `scripts/sfx/whiskyWarBgm.mjs` | `bgm` | `49.30s` | `0.23` | Dynamic 5-section Arctic caper score: 1973 deadlock pizzicato → Canadian landing march → mischievous Danish schnapps takeover → 136 BPM flag-swap tug-of-war → 2022 Ottawa land-border brass finale. | `canada`, `denmark`, `greenland`, `arctic`, `diplomacy`, `comedy`, `shorts` |
| **`emu-war-bgm`**<br>`/audio/emu-war-bgm.wav` | `scripts/sfx/emuWarBgm.mjs` | `bgm` | `47.65s` | `0.23` | Dynamic 5-section 1932 Outback caper score: Campion crisis pizzicato → Canberra war-room march → Walgoolan gallop & Lewis-gun jam silence → Meredith tank beat → Emu Victory D-major brass finale. | `australia`, `emu_war`, `1932`, `military`, `comedy`, `shorts` |
| **`st-louis-marathon-bgm`**<br>`/audio/st-louis-marathon-bgm.wav` | `scripts/sfx/stLouisMarathonBgm.mjs` | `bgm` | `50.20s` | `0.23` | Dynamic 6-section 1904 ragtime caper score: World's Fair ragtime pizzicato → dehydration tick pulse → Judge car-disqualification sting → Carvajal trot → dry doctor beat → Olympic anti-doping brass finale. | `olympics`, `1904`, `st-louis`, `marathon`, `usa`, `cuba`, `comedy`, `shorts` |
| **`samurai-rome-bgm`**<br>`/audio/samurai-rome-bgm.wav` | `scripts/sfx/samuraiRomeBgm.mjs` | `bgm` | `47.80s` | `0.23` | Dynamic 5-section 1613–1620 Keicho Embassy score: Japanese pentatonic pizzicato → Sendai decree march → oceanic gallop → Roman courtier & papal brass → 1620 sakoku gate-slam punchline. | `japan`, `samurai`, `mexico`, `spain`, `rome`, `maritime`, `comedy`, `shorts` |

---

## 4. Bundled Gemini TTS Showcase Voiceovers (`public/audio/*.wav` — All 14 Scenes)

Generated with `gemini-3.8-flash-tts` (`24 kHz` 16-bit mono WAV) via `scripts/generate_audio.mjs` and synced to showcase scene act boundaries and 8 FPS speaking mouth windows. In addition to the core `zimmermann-*`, `warsaw-*`, and `great-hedge-*` clips below, every promoted scene ships its own slug-prefixed voiceover WAVs in `public/audio/`: `kettle-war-*.wav` (6), `qilin-giraffe-*.wav` (6), `lobster-war-*.wav` (7), `persian-royal-road-*.wav` (6), `nepal-carried-cars-*.wav` (6), `britain-window-tax-*.wav` (6), `morocco-us-treaty-*.wav` (6), `whisky-war-*.wav` (6), `emu-war-*.wav` (6), `st-louis-marathon-*.wav` (6), and `samurai-rome-*.wav` (6).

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
| `great-hedge-act1-narrator.wav` | `great-hedge-of-india-1869` | `shorts_narrator` (`Fenrir`) | `8.420s` | `0.15s–8.57s` |
| `great-hedge-act2-clerk.wav` | `great-hedge-of-india-1869` | `british_officer` (`Iapetus`) | `5.700s` | `8.90s–14.60s` |
| `great-hedge-act2-narrator.wav` | `great-hedge-of-india-1869` | `shorts_narrator` (`Fenrir`) | `4.450s` | `14.70s–19.15s` |
| `great-hedge-act2-hume.wav` | `great-hedge-of-india-1869` | `diplomat` (`Algieba`) | `5.240s` | `19.25s–24.49s` |
| `great-hedge-act3a-narrator.wav` | `great-hedge-of-india-1869` | `shorts_narrator` (`Fenrir`) | `5.930s` | `24.76s–30.69s` |
| `great-hedge-act3b-narrator.wav` | `great-hedge-of-india-1869` | `shorts_narrator` (`Fenrir`) | `6.840s` | `30.96s–37.80s` |
| `great-hedge-act4a-reformer.wav` | `great-hedge-of-india-1869` | `prime_minister` (`Rasalgethi`) | `5.120s` | `38.08s–43.20s` |
| `great-hedge-act4b-finale.wav` | `great-hedge-of-india-1869` | `shorts_narrator` (`Fenrir`) | `15.500s` | `43.68s–59.18s` |

---

## 5. Gemini TTS Voiceover Integration (`docs/VOICE_CATALOG.md`)
For narration, character voices, and multi-speaker dialogue (`tts`, `dialogue`, `voice-design`, `voices`, `check-key`, `set-key`), see **[`docs/VOICE_CATALOG.md`](./VOICE_CATALOG.md)** (`skills/history-voiceover/SKILL.md`).

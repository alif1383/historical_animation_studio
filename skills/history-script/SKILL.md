---
name: history-script
description: "Create a complete, fast-paced vertical 9:16 historical Short script — including a 0-2s hook, act-by-act visual & map beats, Date/Era stamps, bottom-center kinetic yellow subtitle beats, geographic anchors, historical character voice casting & acting direction sheets, and dynamic tension/war/victory BGM/SFX cue sheets — whenever the user's prompt is brief, high-level, or lacks script detail. Load before coding or generating audio whenever the user hasn't already provided a detailed script."
---

# Historical Shorts Scriptwriting & Production Blueprint Skill

Load this skill **first** whenever the user gives a high-level, brief, or open-ended historical prompt (e.g., *"Make a 30-second Short on how the Zimmermann Telegram dragged the US into WWI"*, *"Explain the 1944 Warsaw Airlift in 25 seconds"*, *"Tell the story of the Battle of Midway"*).

> [!TIP]
> If the user wants **topic ideas** or gives a very broad prompt without a chosen event (e.g., *"Give me a funny history Short idea"*), run **`skills/history-topic-researcher/SKILL.md`** (`history-topic-researcher` subagent) first to pick an under-covered, non-controversial, fact-checked historical story before scripting.

If the user has **already** provided a detailed beat-by-beat script with verbatim narration/dialogue, map coordinates, date stamps, voices, and pacing, skip this skill (or use only the missing sections to fill gaps).

The goal of this skill is to produce a crisp **Production Script Blueprint** that hooks viewers in the first `2 seconds`, anchors every event in accurate geography and dates, **and** locks down every map region, asset, voice, subtitle beat, and target filename so downstream **map, asset, scene-code, SFX/BGM, and voiceover subagents can execute side-by-side in parallel**.

---

## 1. Historical Shorts Craft — What Makes a Viral History Short

### Fast Vertical 9:16 Shorts Arc (`20s–55s` Target)
Shorts viewers scroll away in under `2 seconds`. Never open with a slow fade-in, a generic title card, or throat-clearing exposition. Start **in media res** with a sharp question, shock stat, or decisive date.

| Story Beat | Typical Timing | Purpose |
| :--- | :--- | :--- |
| **Beat 1 — The 2-Second Hook** | `0.0s–2.5s` | Bold visual contrast + immediate stakes (e.g., *"In March 1916, US troops were already..."* or *"In August 1944, Warsaw was surrounded..."*), anchored with a **Date/Era stamp** (`dateLabel`), a sharp map zoom or soldier squad, and kinetic yellow subtitle punch words. |
| **Beat 2 — Geographic & Historical Context** | `~25%` | Establish *where* and *who*: color factions on the Mercator map (`countryColors` / `customRegions`), highlight key cities (`WARSAW`, `COLUMBUS, N.M.`, `LONDON`), or cut to an interior (`war_room_office`, `wooden_barracks`) or infographic (`28,000` vs `40,000` scale comparison). |
| **Beat 3 — Escalation / Turning Point** | `~35%` | Animate the decisive move — a dashed flight route (`bomber_plane`), transatlantic cable/arrow (`arrow`), intercepted `wax_envelope`, or urgent War Room briefing. Shift BGM from `tensionPulse` into driving `marchSnare` / `drumRoll`. |
| **Beat 4 — Climax & Impact** | `~25%` | Land the consequence with snappy `hold: true` comic cuts: tilted red `WAR!` stamp, `explosion_burst`, or full airlift push. |
| **Beat 5 — Payoff / Takeaway** | `~15%` | Crisp final historical outcome or lingering fact in the last `2–4s` — end cleanly on a punchy beat with zero dead air. |

### Historical Storytelling Principles
- **Accuracy & Epistemic Honesty First**: Verify key dates, faction alignments, city locations, quotes, and troop/casualty figures with `search_web` before writing. Do not invent fake dates or misplace cities. If a detail has weak historical backing, say so plainly (*"This detail does not have strong historical evidence..."*), and if scholars disagree, note it neutrally (*"Historians hold multiple viewpoints on this..."*).
- **Introduce Lesser-Known Historical Figures**: Whenever mentioning a historical figure who is not universally famous, immediately explain **who they are** (role, nationality, or relevance in 2–6 punchy words on first mention, e.g., *"German foreign secretary Arthur Zimmermann"*, *"Polish commander Tadeusz Komorowski"*) so viewers never have to guess.
- **Visual Faction Cohesion for Group Comparisons**: Whenever comparing or pitting two or more groups/factions (e.g., Romans vs. Greeks, Sparta vs. Athens, Union vs. Confederacy), define a **Faction Visual Identity** in the Production Script Blueprint so every unit/character in Group A shares unmistakable unifying traits (uniform/armor color, helmet/headgear silhouette, flag/emblem, shield/prop style) that clearly contrast with Group B at a glance.
- **Stylized Censored Action Beats (YouTube Shorts Safe)**: When a beat includes slapstick battle impacts, cannonballs, duels, or historical mishaps, write crisp comedic action while keeping violence stylized and YouTube-safe using **`censor_patch`** props (`'blur_splat'`, `'mosaic_grid'`, `'censored_bar'`) and **`censoredImpact`** on `CharacterNode`/`NodeKeyframe` (`'head_blur'`, `'torso_blur'`, `'mosaic_head'`), rendered with `#censor-blur`. Never depict graphic gore.
- **Mandatory Action Blocking & Quick-Cut Rule (`1.5s–3.5s` Visual Cadence)**: **Never** leave a lone character standing still talking for `> 3–4s`. Script continuous physical blocking—characters sprinting into an office with urgent news (`armPose: 'running_pump'` / `'holding_paper'`), whip-turns across `facingAngle` (`'side_right'` → `'three_quarter_right'` → `'front'`), expressive curved gestures (`'pointing_up'`, `'frantic_wave'`, `'head_scratch'`), and crisp `1.5s–3.5s` camera punch-ins or angle cuts—to maximize vertical Shorts retention.
- **Mandatory Comedic / OverSimplified Humor Beats**: Every Short **MUST** include `1–2` punchy comedic beats (such as a sudden `hold: true` reaction close-up where a character reacts to an absurd historical blunder with `deadpan_squint`, `squint_suspicious`, `panic`, `skeptical`, or `facepalm_groan` + `headTilt` + `head_scratch` / `shrug` / `facepalm`).
- **Visual Variety Every `1.5–3.5` Seconds + Location-Driven & Situation-Appropriate Backdrops**: Alternate rapidly between **Map Beats** (faction colors, arrows, animated planes/ships, city markers), **Outdoor Battlefield Clash Beats** (`kind: 'battlefield'` or regional `'map'`), **Interior Action/Dialogue Beats** (`war_room_office`, `diplomatic_hall`, `wooden_barracks`), **Comedic Reaction Close-Ups**, and **Infographic Scale Beats** (`infographic_backdrop` + `crowd_formation` + `stat_counter` + tilted `stamp_banner`).
  - **Mandatory Location-Driven Background Changes**: Whenever consecutive acts/scenes take place in different locations (e.g., castle courtyard → dark forest, cottage interior → village street, road → dragon's lair, beach → meadow, war room → battlefield), visibly change the background (`MapNode` or `BackdropNode`) to signal the location change.
  - **Mandatory Situation-Appropriate Backdrops**: Always match the background to the situation being described — for example, when two armies are set to clash, they **MUST** be shown outdoors on a battlefield (`kind: 'battlefield'` or a regional `'map'`), **NEVER** inside a home, office, or barracks.
- **Punchy Spoken Narration (`130–165` WPM) — Zero Filler Words & Ultra-Tight Pacing**: Write short, active, conversational sentences (`1–2` clauses per breath, zero academic filler). **NEVER** write disfluencies or filler stalling words (`"uh"`, `"um"`, `"umm"`, `"uhh"`, `"er"`, `"hmm"`) into scripts or TTS transcripts. Keep pauses between words and lines minimal for maximum Shorts retention — steer `--style` with *"crisp, tight, energetic zero-hesitation pacing with minimal pauses between words"*, avoid `<short pause>` tags unless a split-second comedic beat truly needs one, tighten gaps between voice clips to `~0.05–0.15s`, and keep act-cut buffers snappy (`~0.10–0.25s`). Let the narrator drive momentum while historical figures deliver crisp 1-sentence punchlines.
- **100% Verbatim Word-Synced Kinetic Yellow Subtitles (`1–3` Words Per Beat)**: Every narration/dialogue line must be paired with `SubtitleCue[]` (`1–3` uppercase words per flash, `#FFD426` bold italic with thick black outline) that **100% match the exact verbatim spoken words in order** (excluding non-verbal vocal tags like `<gasp>` / `<short pause>`). **NEVER** paraphrase, summarize into topic keywords, skip spoken words, invent unvoiced words, or show subtitles during silent gaps; time every chunk strictly inside `[clip.startTime, clip.startTime + actualWavDuration]` (weighted by word/syllable length and punctuation/`<short pause>` beats), clear of the bottom `150px` Shorts UI safe-zone.
- **Top-Right Date/Era Stamps (`dateLabel`)**: Whenever the timeline jumps to a new date or era, set `dateLabel` (e.g., `'MARCH 1916 - FEB 1917'`, `'APRIL 6, 1917'`, `'AUGUST 1944'`) inside the top-right safe-zone (`x <= 450`, `y >= 110`).

---

## 2. Continuity, Safe-Zones & Hero Scale Rules (Bake Into the Script)

1. **9:16 Vertical Framing (`540×960`) & Shorts Safe-Zones**:
   - Keep all essential map cities, arrows, faces, `dateLabel`, `stamp_banner`, and `subtitles` inside the safe region: `top >= 110px`, `bottom <= 810px` (`960 - 150`), `left >= 24px`, `right <= 450px` (`540 - 90` clears right-side Like/Comment/Share buttons).
2. **Geographic Anchors Before Map Moves**:
   - Inspect `<workspace>/docs/MAP_CATALOG.md` (`skills/history-map/references/map-catalog.md`) to confirm exact ISO A3 codes (`USA`, `GBR`, `POL`, `DEU`, `MEX`, `RUS`/`USSR`, etc.), city IDs (`WARSAW`, `COLUMBUS, N.M.`, `LONDON`), and custom historical polygons (`customRegions`) when borders differ from modern borders (e.g., 1944 Axis-occupied Europe, 1914 Austria-Hungary).
3. **Snappy Cuts & Zero Dead Air**:
   - Use `hold: true` for instant OverSimplified-style comic cuts between locations, reaction close-ups, and infographics (`0.0s` transition lag). Smooth `30 FPS` easing (`easeOutCubic`, `easeInOutCubic`, `easeOutBack`) is reserved for character sprints, camera pans/zooms, `headTilt` reactions, arrow/plane progress, and counter pop-ins.
4. **Object & Unit Permanence**:
   - Never pop soldiers, planes, envelopes, or furniture in/out randomly mid-beat without a clear entrance, animation, or location cut.
5. **Hero Vertical Shorts Scale (`540×960`)**:
   - Frame single interior hero characters at **`38%–48%` of stage height (`~360–460px` tall; `scale: 2.8–3.3`)**—reaching ~3/4 the height of 4-drawer filing cabinets—foreground 3-soldier squads at **`36%–45%` height (`scale: 2.5–3.0`)** spanning `75%–88%` of stage width, and comedic reaction close-ups (`zoom: 1.5–1.95, hold: true`) filling `55%–75%` of the frame with face and upper torso.

---

## 3. Voice Casting & Sound Direction Sheet

Before writing spoken lines, inspect `<workspace>/docs/VOICE_CATALOG.md` (or `skills/history-voiceover/references/voice-catalog.md`) to cast a **distinct, fitting voice** for the narrator and every speaking historical figure.

For **every** speaking role, define:
- **Voice Selection**: Exact `--character <preset>` (`30+` historical presets like `shorts_narrator`, `history_narrator`, `documentary_narrator`, `british_officer`, `american_general`, `diplomat`, `soldier`, `newsreel_announcer`) or `--voice <VoiceName>` (`30` Gemini prebuilt voices) chosen by `gender`, `ageGroup`, `roughness`, `pitch`, `energy`, and `accentAffinity`.
- **How They Should Sound (`--style` Acting Direction)**: Specific vocal direction — pace, urgency, authority, regional accent (`British RP`, `1940s transatlantic newsreel`, `crisp American`, `weary frontline soldier`).
- **Inline Expressive Tags**: Gemini 3.8 tags (`<gasp>`, `<sigh>`, `<laugh>`, `<short pause>`) placed naturally inside `--text`, keeping stage directions strictly inside `--style`.

### Script-Level Dialogue & Mouth-Sync Rules
- **Ultra-Tight Sequential Turns (`~0.05–0.15s` Gaps)**: Schedule consecutive voice lines back-to-back with tight `~0.05–0.15s` Shorts gaps for maximum retention (never slow `0.25–0.6s` dead-air pauses). Never overlap speakers unless explicitly marked **`[INTENTIONAL OVERLAP]`**.
- **Snappy Line Completion Before Cuts (`~0.10–0.25s` Buffer)**: Size each beat so every spoken line finishes cleanly (`+0.10–0.25s` snappy buffer before cutting, zero cut-offs or audio bleed) unless explicitly marked **`[INTENTIONAL CUT-OFF]`**.
- **8 FPS On-Screen Mouth Animation & 100% Verbatim Kinetic Subtitles (No Speech Bubbles)**: **Do NOT place speech or thought text bubbles above characters.** Display all spoken narration and character dialogue exclusively via the bottom-center bold italic yellow (`#FFD426`) kinetic `subtitles[]` layer (`1–3` uppercase words per beat, covering **100% of the exact verbatim spoken words in order** — never paraphrased or shown in silent gaps — timed strictly within `[clip.startTime, clip.startTime + actualWavDuration]`), while tagging every on-screen speaker so animators drive `isSpeaking: true` + `mouthFrameIndex` (`8 FPS`) during their exact spoken WAV window.

---

## 4. Dynamic Music (BGM) & Sound Effects Cue Sheet

Inspect available assets, voices, SFX, and safe-zone tokens cheaply via **`agy-node scripts/studio-cli.mjs context --theme <tag> --json`** (0 LLM tokens — avoids reading large catalog docs) and plan the audio arc alongside the script:

- **Dynamic BGM Arc (Tension → Escalation/War → Victory/Resolution)**:
  - *Beat 1 Hook / Mystery / Diplomacy*: Tight `tension_pulse` or low pizzicato/morse pulse (`volume: 0.22–0.32` under voiceover).
  - *Beat 2–3 Mobilization / Battle / Airlift*: Faster tempo, `march_snare`, `drum_roll`, `plane_propeller`, `artillery_boom`.
  - *Beat 4–5 Climax / Resolution*: `stamp_slam` on `WAR!` stamps, `victory_brass` fanfare or somber resolving chord.
- **Foley & Map SFX**: Pair map zooms/transitions with `whoosh`, text/stat pops with `pop`, telegrams/cables with `morse_beep` / `typewriter_tick` / `paper_rustle`, and unit landings with `stamp_slam` or `artillery_boom`. List any new custom SFX/BGM to build as isolated files (`src/audio/sfx/<name>.ts` or `scripts/sfx/<name>.mjs`).

---

## 5. Output Format — Parallel-Ready Production Script Blueprint

```markdown
# Production Script Blueprint: <Historical Topic>

- **Scene ID & File**: `<scene-id>` → `src/scenes/<sceneName>.ts`
- **Format & Duration**: `9:16 Vertical (540×960)` · `~<N>s` (`30 FPS`)
- **Date/Era Progression**: e.g. `MARCH 1916 - FEB 1917` → `JAN 1917` → `APRIL 6, 1917`

## Map Geography & Faction Visual Identity Plan
| Beat | Map Bounds / `fitCountries` | `countryColors` / `customRegions` | `cityMarkers` & `regionLabels` | `arrows` / `unitOverlays` |
| :--- | :--- | :--- | :--- | :--- |
| Beat 1 | `fitCountries(['USA', 'MEX'])` | `USA: '#F2A6B8'`, `MEX: '#F5D56B'` | `COLUMBUS, N.M.` | Magenta arrow + 3 US soldiers |

*(Whenever 2+ factions/groups appear or are compared, specify each faction's shared visual identity — uniform/armor color, helmet/headgear style, flag/emblem, shield/prop style — so Group A and Group B are unmistakable at a glance.)*

## Cast, Backdrops, Props & Voice Direction
| Role / Node ID | Asset (`kind` / New File) | Voice (`--character` / `--voice`) | How They Should Sound (`--style`) | Notes (Scale / Helmet / Mouth) |
| :--- | :--- | :--- | :--- | :--- |
| `narrator` | *(off-screen)* | `--character shorts_narrator` | Fast, punchy, witty MapLore YouTube Shorts narrator | — |
| `officer-uk` | `officer` | `--character british_officer` (`Iapetus`) | Crisp British RP intelligence officer, urgent | `scale: 2.9`, `three_quarter_right` → `front`, `head_scratch` / `panic` reaction, `8 FPS` mouth sync |

## Dynamic BGM & SFX Plan
- **BGM**: Multi-section `scripts/sfx/<bgmName>.mjs` → `/audio/<bgm-name>.wav` (`tension` → `war march` → `climax brass`, ducked `0.25` under voice).
- **SFX**: `whoosh`, `stamp_slam`, `morse_beep`, `pop`, `artillery_boom`, etc.

## Beat-by-Beat Script & Kinetic Subtitles
### Beat 1 (`<beat-id>`, `0.0s–7.5s`) — <Location> · Date Stamp: `<DATE>`
- **Visual & Camera**: Map zoom or backdrop (`war_room_office`), props (`stamp_banner`, `stat_counter`), `hold: true` cut at end.
- **Narration / Dialogue** *(sequential; exact timestamps finalized after WAV generation)*:
  1. **Narrator** → `/audio/<scene>_beat1.wav`: `"US troops pulled out of Mexico..."`
- **Kinetic Subtitles (100% Verbatim Only)** *(consecutive `1–3` uppercase word chunks matching every spoken word above, zero paraphrasing, zero silent-gap subtitles)*: `["US TROOPS", "PULLED OUT", "OF MEXICO"]`
- **SFX**: `whoosh` at `0.1s`, `stamp_slam` at `5.2s`.
```

> [!TIP]
> **Reuse-First Lean Budget**: Prefer existing rigs (`soldier`, `officer`, `leader`, `crowd_formation`), backdrops, props, flags, and the 12 procedural SFX cues before adding new ones; keep any custom prop/backdrop concise (`0–2` per Short, `<= 250 LOC` target each). Once this blueprint is written, run **1 `flash` Audio+VO worker** (and optionally **1 `flash` Assets worker**) concurrently while authoring `src/scenes/<sceneName>.ts`!

# Animated History Studio — Plugin Rules

These rules are always active when the Animated History Studio plugin is enabled. Detailed workflows and schemas live in each domain skill (Single Source of Truth) — **always load the matching skill before acting** rather than guessing APIs.

---

## 1. Standalone Bundled Engine & VCS (`agy-node`, `ensure_engine.mjs`, `vcs.mjs`)

The entire History Studio engine plus pure-JS dependencies (`vendor/typescript`, `vendor/mp4-muxer`, `vendor/vitest-shim`, `vendor/isomorphic-git`) and zero-dependency Node CLIs live inside `<plugin-root>/engine/`. Users only need **Antigravity** installed (no external `node`, `pnpm`, `python`, or `git`).

- **Bootstrap / Resolve `<workspace>`**:
  ```bash
  agy-node "<plugin-root>/scripts/ensure_engine.mjs" --workspace "<workspace>"
  ```
  - If `agy-node` is not yet on `PATH` (fresh Antigravity install), run the bundled bootstrapper once — it creates the `agy-node` shim in `$ANTIGRAVITY_APP_DATA_DIR/bin` and forwards arguments directly:
    - **Windows (PowerShell)**: `& "<plugin-root>/scripts/bootstrap-node.cmd" "<plugin-root>/scripts/ensure_engine.mjs" --workspace "<workspace>"`
    - **macOS / Linux**: `sh "<plugin-root>/scripts/bootstrap-node.sh" "<plugin-root>/scripts/ensure_engine.mjs" --workspace "<workspace>"`
  - If `<workspace>/src/engine/schema.ts` exists, uses `<workspace>` directly.
  - Otherwise (default — **Option A**), copies `<plugin-root>/engine/` into the conversation's isolated scratch folder (`<appDataDir>/brain/<conversation-id>/scratch/animated-history-studio`) and prints `Engine ready at: <resolved_path>`. Always use that `<resolved_path>` as `<workspace>`.
  - Pass `--scaffold` only when the user explicitly asks to initialize a directory on disk; pass `--in-place` only when editing the plugin template itself.
- **VCS (`scripts/vcs.mjs`)**: Auto-selects native `git` or bundled `isomorphic-git`:
  `agy-node scripts/vcs.mjs check` → `init` (if needed) → `status` → `commit -m "<message>"` → `log -n 5`.

---

## 2. Skill Routing (Load Before Acting)

| Task / Trigger | Mandatory Skill |
| :--- | :--- |
| User wants video ideas, gives a broad/open historical prompt, or needs fact/controversy vetting | `skills/history-topic-researcher/SKILL.md` (`agents/history-topic-researcher.md`) |
| User prompt is brief, high-level, or lacks detailed historical script/beats/voice specs | `skills/history-script/SKILL.md` |
| Designing or editing world/regional maps, countries, cities, relief, arrows, or routes | `skills/history-map/SKILL.md` |
| Designing or editing scenes, beats, timelines, camera, safe-zones, date stamps, or subtitles | `skills/history-animation/SKILL.md` |
| Creating or modifying custom / photo-modeled historical characters, flags, backdrops, or props | `skills/history-asset-builder/SKILL.md` |
| Voiceover, narration, historical character speech, dialogue, or Gemini TTS API key setup | `skills/history-voiceover/SKILL.md` |
| Sound effects (`audioCues` / WAV), dynamic tension/war/victory BGM, or external `audioClips` | `skills/history-audio/SKILL.md` |
| Build verification, headless `.mp4` CLI export, live `:5176` preview, or asset promotion | `skills/history-studio-export/SKILL.md` |
| YouTube OAuth 2.0 setup, Shorts MP4 inspection, or YouTube Data API v3 upload | `skills/history-youtube-upload/SKILL.md` |

---

## 3. Orchestration, Side-by-Side Parallel Subagents & Engineering Standards

Use the single main orchestrator **`history-video-director`** (or act as orchestrator directly) to spin up **isolated parallel subagents** for every independent piece of work:

- **Parallel Research (`>= 3` Subagents for Changes `> 100` LOC)**: Any code change exceeding `100` lines MUST first spin up at least 3 parallel read-only researcher subagents (`TypeName: "research"`, always including a **Minimalism & Reuse Researcher**), passing exact paths to `docs/ARCHITECTURE.md`, `docs/STYLE_GUIDE.md`, `docs/MAP_CATALOG.md`, `docs/AUDIO_CATALOG.md`, `docs/VOICE_CATALOG.md`, and `docs/PLANS.md`.
- **Side-by-Side Parallel Execution (Code + Map + Assets + Audio + Voiceover Simultaneously)**: Once the script/file blueprint is ready, launch independent write-enabled worker subagents **at the same time in parallel** (via `define_subagent` with `EnableWriteTools: true`, or `TypeName: "self"` — never use read-only `research` for file writers and do not recursively invoke `history-video-director` for leaf worker tasks) so sound generation never blocks code and vice versa:
  - Isolated **Character / Backdrop / Prop Subagent(s)** (`src/assets/characters/<name>.ts`, `src/assets/backdrops/<name>.ts`, `src/assets/props/<name>.ts`)
  - Isolated **Scene / Map Choreography Code Subagent(s)** (`src/scenes/<sceneName>.ts`, etc.)
  - Isolated **Per-SFX & Dynamic BGM Subagent(s)** (`src/audio/sfx/<name>.ts` and/or `scripts/sfx/<name>.mjs` → `public/audio/<name>.wav`, strictly one standalone file per SFX/BGM)
  - Isolated **Voiceover Subagent** (`public/audio/<line>.wav` via `generate_audio.mjs`, returning exact measured WAV durations)
- **Strict File-Ownership Isolation**: Parallel subagents must **never** concurrently edit shared barrel, schema, registry, or catalog files (`src/engine/schema.ts`, `src/assets/*/index.ts`, `src/audio/sfx/index.ts`, `src/scenes/index.ts`, `src/ui/app.ts`, `docs/*.md`). The orchestrator wires all barrels, reconciles returned `local SVG bounds × node.scale` against the `540×960` stage proportions, plugs measured WAV durations into the scene timeline & kinetic subtitles, and updates docs in one clean integration pass.
- **Hierarchical Planning & Code Quality**:
  - For large engine/feature refactors, decompose work hierarchically (macro phases → micro sub-plans saved in `docs/plans/` and indexed in `docs/PLANS.md`); for historical Shorts creation, use the `history-script` Production Script Blueprint.
  - Import all colors, strokes, frame rates, safe-zones, filter IDs, and dimensions from `src/theme/tokens.ts` — never hardcode magic values.
  - Reuse shared engine primitives (`svgUtils.ts`, `filters.ts`, `timeline.ts`, `clock.ts`, `map/projection.ts`, `map/mapRenderer.ts`, `soundEngine.ts`).
  - Keep `docs/ARCHITECTURE.md`, `docs/STYLE_GUIDE.md`, `docs/MAP_CATALOG.md`, `docs/AUDIO_CATALOG.md` (mirrored to `skills/history-audio/references/audio-catalog.md`), `docs/VOICE_CATALOG.md` (mirrored to `skills/history-voiceover/references/voice-catalog.md`), and `docs/PLANS.md` up to date.
  - Compile under `strict: true`, run `agy-node scripts/studio-cli.mjs typecheck`, `test`, and `build` after every change, visually verify rendered scenes in the browser (`agy-node scripts/studio-cli.mjs dev`) to catch layout/scale/safe-zone/map bugs, and commit atomically via `agy-node scripts/vcs.mjs commit -m "..."`.

---

## 4. Non-Negotiable Production Guardrails

Details, tables, and code patterns for each guardrail live in the linked skill:

1. **Topic Research & Script First When Undetailed** (`history-topic-researcher`, `history-script`): If the user wants historical ideas or gives a broad/open prompt without a chosen subject, spawn `history-topic-researcher` (`invoke_subagent`) first to surface non-controversial, obscure/funny stories verified via `search_web` with explicit weak-evidence / multiple-viewpoints disclosures. Then generate the fast-paced `20–55s` Shorts arc (hook in first `2s`), immediately introduce any lesser-known historical figure on first mention (2–6 words explaining role/nationality/relevance, e.g., *"German foreign secretary Arthur Zimmermann"*), define a **Faction Visual Identity** whenever comparing 2+ groups, write **zero filler/disfluency words** (`"uh"`, `"um"`, `"umm"`, `"uhh"`, `"er"`, `"hmm"`), and prepare geographic anchors, top-right Date/Era stamps, bottom-center kinetic yellow subtitle beats (`1–3` uppercase words), character voice casting & `--style` direction sheet, and dynamic tension/war/victory BGM/SFX cue sheet before building.
2. **Vertical 9:16 Shorts Format & Safe-Zones** (`history-animation`):
   - Primary logical stage is **`540×960`** (`9:16`, exporting at `1080×1920` `1080p` or `720×1280` `720p`; optional future 16:9 horizontal presets `1080p-landscape` / `720p-landscape`).
   - Keep critical map labels, characters, stat counters, date stamps, optional bottom-right `#hud-watermark`, and kinetic subtitles clear of YouTube/TikTok/Reels HUD overlaps using `TOKENS.safeZone` (`top: 110`, `bottom: 150`, `right: 90`, `left: 24`) and `TOKENS.watermark` (`position: 'bottom-right'`, `offsetFromBottom: 118` on `540×960` — clear of YouTube bottom HUD & below centered subtitles).
   - Crisp vector **MapLore / OverSimplified** historical aesthetic: smooth **30 FPS** easing (`linear`, `easeOutCubic`, `easeInOutCubic`, `easeOutBack`) + snappy `hold: true` comic cuts, **NO** crayon fills, **NO** paper texture, **NO** `#crayon-stroke`, **NO** `bookFrame`, and **NO** 6 FPS line-boil.
3. **Accurate World Maps & Historical Geography** (`history-map`):
   - Always use the bundled Natural Earth 50m world countries, 1,200+ cities, and historical cities supplement (`src/map/`) with Mercator projection helpers (`latLonToMap`, `fitCountries`) and shaded-relief terrain (`#map-relief` multiply overlay).
   - Never hand-draw crude fake country silhouettes when `countryColors`, `customRegions` (`[lat, lon][]`), city markers, solid/dashed arrows, and map-anchored units/explosions are built in.
4. **Historical Staging, Location-Appropriate Backdrops, Locomotion Stop-on-Arrival & Hero Proportions** (`history-animation`, `history-asset-builder`, `history-script`):
   - **Mandatory Location-Driven Background Changes**: Whenever consecutive scenes or acts take place in different locations (e.g., castle courtyard -> dark forest, cottage interior -> village street, road -> dragon's lair, beach -> meadow, war room -> battlefield), visibly change the background (`MapNode` or `BackdropNode` — `wooden_barracks`, `war_room_office`, `infographic_backdrop`, `diplomatic_hall`, `battlefield`) using `hold: true` cuts to signal the location shift.
   - **Mandatory Situation-Appropriate Backdrops**: Always match the background to the situation being described — for example, when two armies are set to clash, they **MUST** be shown outdoors on a battlefield (`kind: 'battlefield'` or a regional `'map'`), **NEVER** inside a home, office, or barracks.
   - **Mandatory Locomotion Stop-on-Arrival Rule**: Whenever any character or moving object finishes translating to a destination (e.g., running into frame and stopping at center), its locomotion animation (`state: 'marching'`, `armPose`/`leftArmPose`/`rightArmPose`: `'running_pump'`, leg/arm stride) **MUST** stop at the exact arrival moment — or slightly (`~0.1–0.2s`) before arrival — via explicit arrival keyframes (`state: 'idle'`, `armPose: 'relaxed'`) backed by `timeline.ts`'s `isNodeActivelyTranslating` safeguard so characters **NEVER** keep running in place after reaching their destination.
   - **Visual Faction Cohesion for Group Comparisons**: Whenever comparing or pitting two+ groups/factions (e.g., Romans vs. Greeks, Sparta vs. Athens, Union vs. Confederacy), ensure every unit in Group A shares unmistakable unifying visual characteristics (`uniformColor`/armor color, `helmetStyle`/headgear silhouette, `flagCode` emblem, shield/prop style) that contrast cleanly with Group B at a glance.
   - **Action Blocking & Quick Cuts (`1.5s–3.5s`)**: Never leave a lone character standing still talking for `> 3–4s`; use sprint entrances, `facingAngle` turns, curved `armPose` shifts, `hold: true` comic cuts, `zoom: 1.5–1.95` reaction punch-ins, and `1–2` comedic OverSimplified reaction beats (`deadpan_squint`, `panic`, `skeptical`, `facepalm_groan`, `headTilt`, `head_scratch`, `shrug`). Keep any slapstick battle/duel/musket/cannonball impact YouTube-safe using stylized cartoon censorship (`#censor-blur`, `PropKind: 'censor_patch'` with `'blur_splat' | 'mosaic_grid' | 'censored_bar'`, or `CharacterNode.censoredImpact` `'head_blur' | 'torso_blur' | 'mosaic_head'`).
   - Enforce **in-scene object & unit permanence** and **hero 9:16 vertical proportions** on `540×960` (single foreground hero `38%–48%` stage height `scale: 2.8–3.3`, foreground 3-soldier squad `36%–45%` height `scale: 2.5–3.0` spanning `75%–88%` width, reaction close-up `55%–75%` frame height, 4-drawer cabinets along side/rear walls taller than heroes).
5. **Multi-Angle Character Rigging, Expressive Arms, Flags & Kinetic Subtitles (No Speech Bubbles)** (`history-asset-builder`, `history-animation`):
   - Support 5 `FacingAngle` views, 14 curved Bezier `ArmPose` poses (`armPose`/`leftArmPose`/`rightArmPose`), 14 `CharacterExpression` emotions, and `headTilt`, plus canonical `+X` forward facing (`flipX: false` = right).
   - **Do NOT place speech or thought text bubbles above characters** (`speechText` / `speechStyle` / `speechTail`): display all spoken narration and character dialogue exclusively via the bottom-center bold italic yellow (`#FFD426`) kinetic `subtitles[]` layer (`1–3` uppercase words per beat) while animating on-screen speakers' mouths at stepped **`8 FPS`** (`isSpeaking` + `mouthFrameIndex`) across all angles and expressions.
   - **100% Verbatim Word-Synced Subtitles Rule**: Every `SubtitleCue` in `scene.subtitles[]` **MUST 100% match the exact verbatim words being spoken in the audio at that exact moment** — split each spoken transcript (excluding non-verbal vocal tags like `<gasp>` / `<short pause>`) into consecutive `1–3` uppercase word chunks covering every spoken word in order. **NEVER** paraphrase, summarize into topic labels/keywords, skip spoken words, invent unvoiced words, or display subtitles during silent gaps. Time each chunk's `[startTime, endTime]` strictly inside its parent WAV's measured `[clip.startTime, clip.startTime + actualWavDuration]` window (weighted by word/syllable length and punctuation/`<short pause>` beats) and leave silent gaps subtitle-free.
6. **Voiceover & Gemini TTS Rules** (`history-voiceover`):
   - Run `generate_audio.mjs check-key` upfront before building any voiced Short. **Do NOT fall back to the OS synthesizer by default** — if unconfigured, **proactively ask the user** for their free `$0` Google AI Studio API key (`https://aistudio.google.com/apikey`, no credit card required, unlocking all 30 voices & 30+ historical presets for free), note `--os-fallback` is not recommended, and save their key persistently with `set-key`.
   - Consult `docs/VOICE_CATALOG.md` to cast voices by gender, age, roughness, pitch, accent, and historical theme.
   - **Zero Filler Words & Ultra-Tight Minimal-Pause Pacing**: Never include `"uh"`, `"um"`, `"umm"`, `"uhh"`, `"er"`, `"hmm"`, or stalling disfluencies in scripts or TTS transcripts. Steer Gemini TTS `--style` explicitly with *"crisp, tight, energetic zero-hesitation pacing with minimal pauses between words"*, avoid `<short pause>` tags unless a split-second comedic beat truly needs one, tighten gaps between consecutive voice clips to **`~0.05–0.15s`**, and keep act-cut buffers snappy (`~0.10–0.25s` after the final spoken word).
   - Let every voice **complete before beat/scene cuts** (`~0.10–0.25s` snappy buffer, zero cut-off) unless purposefully scripting an `[INTENTIONAL CUT-OFF]`; always **end voices at or before any character/scene change** (cap `AudioClipCue.duration`, set `isSpeaking: false`, zero bleed); **animate the speaking character's mouth area at 8 FPS** while talking; **sync every `SubtitleCue` 100% verbatim** to its WAV's exact spoken words within `[clip.startTime, clip.startTime + actualWavDuration]` (leaving silent gaps subtitle-free); and **never overlap multiple speakers** unless specifically intended.
7. **Audio Catalog & Dynamic BGM** (`history-audio`): Consult `docs/AUDIO_CATALOG.md` first; author each new SFX/BGM in its own standalone file via isolated subagents; **shift BGM tempo, rhythm, and mood across story beats** (suspenseful tension pulse → urgent war drums/marches → triumphant victory brass, ducked `0.20–0.35` under voiceovers).
8. **Export, Preview, Watermark, Proactive YouTube Offer & Asset Promotion** (`history-studio-export`, `history-youtube-upload`): Run `test` + `build` → `agy-node scripts/studio-cli.mjs export --scene <sceneId> --resolution 1080p` (optionally passing `--watermark "<text>"` or setting `scene.watermark?: WatermarkConfig | string | false` / `?watermark=<text>`, defaulting to `bottom-right` at `offsetFromBottom: 118` clear of YouTube bottom HUD & below centered subtitles) → start `agy-node scripts/studio-cli.mjs dev` (`IsDaemon: true`) → deliver clickable `.mp4` link + preview URL (or note if dev server couldn't start) → **in that very first reply right after creating & exporting the video**, check `agy-node scripts/studio-cli.mjs youtube check-auth` and **proactively ask the user** whether they want to upload it to YouTube (and if YouTube OAuth isn't configured yet, ask if they want to add/set up YouTube Shorts upload support right now via `skills/history-youtube-upload/SKILL.md`) → whenever new assets were created in `<workspace>`, ask the user whether to promote them into `<plugin-root>/engine/` via `agy-node "<plugin-root>/scripts/ensure_engine.mjs" --promote-from "<workspace>"`.

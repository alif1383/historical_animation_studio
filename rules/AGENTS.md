# Animated History Studio — Plugin Rules

Always active when Animated History Studio is enabled. Detailed schemas, examples, and APIs live in each domain skill (Single Source of Truth) — **load only the matching skill(s) you need** rather than repeating rules.

---

## 1. Standalone Engine, Multi-Video Slots & VCS (`agy-node`)

All tooling (`vendor/typescript`, `vendor/mp4-muxer`, `vendor/vitest-shim`, `vendor/isomorphic-git`) and zero-dependency CLIs are bundled inside `<plugin-root>/engine/`. No external `node`, `pnpm`, `python`, or `git` is needed.

- **Bootstrap / Resolve `<workspace>`**:
  - `agy-node "<plugin-root>/scripts/ensure_engine.mjs" --workspace "<workspace>"` *(if `agy-node` is missing from `PATH`, run via `<plugin-root>/scripts/bootstrap-node.cmd` on Windows or `bootstrap-node.sh` on macOS/Linux)*.
  - Uses `<workspace>` directly if `<workspace>/src/engine/schema.ts` exists; otherwise copies into the isolated conversation scratch folder (`<appDataDir>/brain/<conversation-id>/scratch/animated-history-studio`). Pass `--scaffold` only to initialize a new on-disk project; `--in-place` only when editing the plugin template.
- **Multi-Video Isolated Slots & Collection** *(zero-copy `vendor/` junction/symlink)*:
  - Create per-video slot: `agy-node "<plugin-root>/scripts/ensure_engine.mjs" --workspace "<main>" --slot "<slug>" --json`
  - Collect non-destructively back into `<main>`: `agy-node "<plugin-root>/scripts/ensure_engine.mjs" --workspace "<main>" --collect-from "<slot1>" --collect-from "<slot2>" --json` *(returns `copied[]`, `shared_files_to_wire[]`, `conflicts[]`)*.
- **Zero-Token CLI Utilities** *(inside `<workspace>`)*:
  - `agy-node scripts/studio-cli.mjs context [--theme <tag>] --json` *(compact API/asset/voice/SFX lookup — use instead of reading large catalog docs)*
  - `agy-node scripts/studio-cli.mjs lint --scene <id> --json` *(deterministic XML/WAV/subtitle/stop-on-arrival validator)*
  - `agy-node scripts/studio-cli.mjs snapshot --scene <id> --grid 3x2 --json` *(1-image 6-frame contact sheet with safe-zone overlays)*
  - `agy-node scripts/vcs.mjs check|init|status|commit -m "..."|log` *(native `git` or bundled `isomorphic-git`)*.

---

## 2. Skill Routing (Load On Demand)

| Task / Trigger | Authoritative Skill |
| :--- | :--- |
| Topic discovery, obscure humor, `search_web` fact-vetting | `skills/history-topic-researcher/SKILL.md` (`agents/history-topic-researcher.md`) |
| Brief/high-level prompt → full Shorts script & blueprint | `skills/history-script/SKILL.md` |
| Natural Earth maps, cities, relief, routes, arrows | `skills/history-map/SKILL.md` |
| Scenes, 9:16 safe-zones, 30 FPS choreography, subtitles | `skills/history-animation/SKILL.md` |
| Custom / photo-modeled characters, flags, backdrops, props | `skills/history-asset-builder/SKILL.md` |
| Gemini TTS voiceovers, `--subtitles` auto-timing, API key | `skills/history-voiceover/SKILL.md` |
| Procedural SFX, dynamic BGM, `audioClips` | `skills/history-audio/SKILL.md` |
| Verification, `lint`, `snapshot`, MP4 export, `:5176`, promote | `skills/history-studio-export/SKILL.md` |
| YouTube OAuth 2.0, schedule inspection & Shorts upload | `skills/history-youtube-upload/SKILL.md` |

---

## 3. Lean Parallel Orchestration & Model Tiering

Use **`history-video-director`** as orchestrator. Maximize speed and minimize token/quota usage:

- **Multi-Video Parallel Default (`N >= 2` Videos)**: Never build multiple requested videos sequentially. Run pre-flight once in main agent (`ensure_engine.mjs`, `generate_audio.mjs check-key`, `history-topic-researcher` on `Model: "flash"` for `N` distinct slugs, `--slot <slug>` per video) → spawn `N` isolated `TypeName: "history-video-director"` subagents concurrently (waves of `3–4` if `N > 4`; subagents skip `:5176` `dev`, `ask_question`, `set-key`/`voice-design`, YouTube upload, and `--promote-from`) → collect via `--collect-from`, wire `shared_files_to_wire[]`, verify, launch ONE `:5176` `dev`, deliver all `N` links, and make one consolidated YouTube + `--promote-from` offer.
- **No Research Subagents for Standard Video Creation**: Run `studio-cli.mjs context --theme <tag> --json` (0 LLM tokens) instead of spawning read-only researchers. Reserve `2–3` parallel `Model: "flash"` read-only researchers strictly for **engine/architecture refactors (`> 100` LOC)**, keeping plans in `docs/plans/` indexed by `docs/PLANS.md`.
- **1–2 Batched `Model: "flash"` Leaf Workers Per Video** *(down from 8–11; reserve `TypeName: "history-video-director"` strictly for full-video slots)*:
  - **Topic Researcher (`Model: "flash"`)** when discovering/vetting ideas.
  - **Audio + VO Worker (`Model: "flash"`)**: runs all `generate_audio.mjs tts --start-time <sec> --subtitles --json` calls and writes the single dynamic BGM `.mjs` script.
  - **Custom Assets Worker (`Model: "flash"`, optional)**: skip if existing rigs/backdrops/props suffice; otherwise author all `1–2` lean custom props/backdrops (`<= 250 LOC` target each, reuse-first) in **one** worker rather than 1 worker per file.
- **Zero-Collision Isolation & Code Standards**: Leaf workers never edit shared barrels/registries (`schema.ts`, `*/index.ts`, `ui/app.ts`, `docs/*.md`); the director integrates in one pass. Import tokens from `src/theme/tokens.ts`, compile with `strict: true`, pass `lint` + `typecheck` + `test` + `build` + 1-image `snapshot --grid 3x2`, keep living docs synced, and commit via `scripts/vcs.mjs`.

---

## 4. Non-Negotiable Production Guardrails

1. **Fact-Checked, Tight, Zero-Filler Scripts** (`history-topic-researcher`, `history-script`): Vet obscure/non-controversial topics via `search_web` with explicit weak-evidence/multi-viewpoint disclosures; `20–55s` vertical arc with `0–2s` hook, 2–6 word role intros for lesser-known figures on first mention, Faction Visual Identity for 2+ groups, zero disfluencies (`"uh"/"um"/"hmm"`), and `~0.05–0.15s` voice gaps / `~0.10–0.25s` cut buffers.
2. **Crisp 9:16 MapLore/OverSimplified Aesthetic & Safe-Zones** (`history-animation`, `history-map`): `540×960` stage (`TOKENS.safeZone` + optional bottom-right watermark at `offsetFromBottom: 118`), smooth 30 FPS easing + `hold: true` comic cuts, Natural Earth 50m maps (`src/map/`, `#map-relief`), NO crayon/paper/boil/`bookFrame`.
3. **Staging, Backdrops, Stop-on-Arrival & Safety** (`history-animation`, `history-asset-builder`): Visibly swap backdrops on every location shift; use outdoor `battlefield` or regional `map` for clashes (never indoors); stop locomotion (`idle`/`relaxed`) at or `~0.1–0.2s` before arrival; keep `1.5–3.5s` action cuts, hero vertical proportions (`38–48%` height), 1–2 comedic reactions, and stylized `#censor-blur` (`censor_patch`/`censoredImpact`) for battle mishaps.
4. **Subtitles, 8 FPS Mouth Sync & Gemini TTS** (`history-voiceover`, `history-audio`): Check Gemini API key upfront (`check-key`; never default to `--os-fallback`, ask user for free `$0` AI Studio key + `set-key`). **No overhead speech/thought bubbles** — use bottom-center `#FFD426` **100% verbatim** `1–3` uppercase word `subtitles[]` generated via `tts --subtitles` strictly inside `[clip.startTime, clip.startTime + actualWavDuration]` (silent gaps subtitle-free), `8 FPS` `isSpeaking: true` mouth sync, zero bleed/unintentional overlap, and dynamic multi-section BGM ducked `0.20–0.35`.
5. **Verify, Export, Preview, YouTube Offer & Promotion** (`history-studio-export`, `history-youtube-upload`): Run `lint` → `typecheck`/`test`/`build` → 1-image `snapshot --grid 3x2` QA → headless `export --resolution 1080p` → start `dev` (`IsDaemon: true`) → deliver `.mp4` + preview link(s) → **in that very first post-export reply**, run `youtube check-auth` and proactively offer YouTube upload / OAuth setup (uploading sequentially in **2–3h windows**, **never between 12:00 AM and 7:00 AM local time**, rolling overnight slots to 7:30 AM) → offer `--promote-from` whenever reusable assets were created.

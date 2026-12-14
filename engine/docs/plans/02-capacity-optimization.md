# Plan — Plugin Capacity & Token Efficiency Optimization (`docs/plans/02-capacity-optimization.md`)

> **Status**: `Completed`
> **Master Index**: [`docs/PLANS.md`](../PLANS.md)

## Goal
Cut per-video LLM token, vision, and subagent quota consumption by **~65–75%** while preserving 100% of Animated History Studio's visual, historical, audio, and export quality guardrails.

## Phases
- [x] **Phase 1: Zero-Token CLI Tooling & Fast Slot Seeding**
  - Add `studio-cli.mjs context [--theme <tag>] [--json]` (compact ~300–500-token API & catalog summary replacing ~10k-token markdown reads).
  - Add `studio-cli.mjs lint --scene <id> [--json]` (deterministic zero-LLM scene/subtitle/WAV/XML/stop-on-arrival linter).
  - Add `studio-cli.mjs snapshot --scene <id> [--grid 3x2|4x2|2x2] [--out <png>]` (single composite PNG contact sheet with safe-zone overlay replacing 10–16 individual screenshot reads).
  - Export `buildVerbatimSubtitleCues()` in `engine/scripts/generate_audio.mjs` (+ `--subtitles` / `--json` on `tts` & `info`), synced identically to both skill script mirrors.
  - Use deletion-safe same-volume file hardlinks (`copyVendorFastSync`, with cross-volume copy fallback) for read-only `vendor/` inside `scripts/ensure_engine.mjs` isolated slots & scratch dirs.
- [x] **Phase 2: Prompt Slimming, Subagent Consolidation & Model Tiering**
  - Slim `rules/AGENTS.md` (~20.4 KB → ~5–6 KB) and `agents/history-video-director.md` (~26.3 KB → ~7–8 KB) via strict Single Source of Truth (zero duplicated multi-paragraph skill rules).
  - Eliminate mandatory `>= 3` research subagents for standard video creation (use `studio-cli.mjs context --json`; reserve parallel `Model: "flash"` researchers strictly for engine/architecture refactors).
  - Consolidate per-video leaf work to 1–2 `Model: "flash"` workers (`Audio+VO` worker + optional batched `Assets` worker with reuse-first `<= 250 LOC` cap) + `Model: "flash"` for `history-topic-researcher`.
  - Update targeted skills (`history-script`, `history-asset-builder`, `history-voiceover`, `history-audio`, `history-animation`, `history-studio-export`) to use `context`, `tts --subtitles`, `lint`, and `snapshot`.
- [x] **Phase 3: Unit Tests, Living Docs & Verification**
  - Add `engine/tests/capacityOptimization.test.ts` testing `buildVerbatimSubtitleCues`, `context --json`, `lint --json`, `snapshot --grid 2x2`, and deletion-safe `vendor/` hardlink slot seeding.
  - Update `engine/docs/ARCHITECTURE.md`, `engine/docs/PLANS.md`, and `README.md`.
  - Run `typecheck`, `test`, `build`, measure exact prompt size savings, and commit atomically.

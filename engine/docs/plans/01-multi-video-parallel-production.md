# Micro-Plan — Multi-Video Parallel Production & Merge (`docs/plans/01-multi-video-parallel-production.md`)

> **Status**: `Completed`
> **Parent**: [`00-macro-plan.md`](./00-macro-plan.md)
> **Research Synthesis**: Completed via 4 parallel read-only researchers (Agent & Rules, Engine Bootstrap & CLI, Registries & Merge Surface, Minimalism & Reuse Auditor).

---

## Key Research Findings Incorporated
1. **Default Scratch Dir Collision**: `ensure_engine.mjs` resolves a single `<appDataDir>/brain/<conversationId>/scratch/animated-history-studio` path and short-circuits on `isEngineRoot(candidateWorkspace)` before evaluating `--scratch`. Adding `--slot <slug>` ahead of that check guarantees per-video isolation even inside an open History Studio workspace while seeding from `<mainWorkspace>` (inheriting existing project assets).
2. **Non-Destructive Merge Collection**: `--promote-from` copies with `overwrite = true` and would clobber shared registries (`schema.ts`, `scenes/index.ts`, `ui/app.ts`, `assets/*/index.ts`, `docs/*.md`) across parallel slots. A dedicated `--collect-from <dir>` (repeatable) copies absent leaf files (`src/`, `public/`, `scripts/sfx/`, `tests/`, `exports/`), skips byte-identical files, and reports differing `SHARED_INTEGRATION_FILES`/`docs/` in `shared_files_to_wire[]` and unexpected non-barrel collisions in `conflicts[]` — zero overwrites, zero brittle AST parsing.
3. **Headless Export Concurrency**: `studio-cli.mjs export` already binds ephemeral port `0` + `--remote-debugging-port=0`, but `tempProfile` used `history-cli-export-${Date.now()}` (millisecond collision hazard). Switch to `fs.mkdtempSync(path.join(os.tmpdir(), ...))` + reliable cleanup.
4. **Gemini TTS Concurrency**: `generate_audio.mjs` lacked retry backoff on HTTP `429`/`503` (immediately falling through to alternate models) and wrote `config.json` directly via `fs.writeFileSync`. Add exponential backoff on `429`/`503` before fallback + atomic temp-file rename in `writePluginConfig`, synced to both `skills/*/scripts/generate_audio.mjs` mirrors.
5. **Port `:5176`, Prompts & Quotas**: Isolated `history-video-director` subagents must skip `:5176` daemon startup, interactive `ask_question` prompts, `set-key`/`voice-design`, YouTube auth/upload, and `--promote-from`. The main agent runs `check-key` and `history-topic-researcher` once upfront, spawns waves of up to 3–4 parallel isolated `history-video-director` subagents, runs `--collect-from` + one atomic registry merge + verification + ONE `:5176` preview server, and presents one consolidated delivery with sequential YouTube upload & single promotion prompt.

---

## Concrete Implementation Items

### Phase 1: Isolation, Collection & Concurrency Hardening
- [x] **1.1** Extend `scripts/ensure_engine.mjs` with `sanitizeSlotSlug()`, `getDefaultScratchEngineDir(slot)`, `resolveEngine({ ..., slot })`, `SHARED_INTEGRATION_FILES`, `collectFromWorkspaces({ fromWorkspaces, toWorkspace })`, and `--slot` / repeatable `--collect-from` CLI flags.
- [x] **1.2** Harden `engine/scripts/studio-cli.mjs` `runHeadlessExportInternal` `tempProfile` using `fs.mkdtempSync` for collision-free concurrent exports.
- [x] **1.3** Harden `engine/scripts/generate_audio.mjs` (`writePluginConfig` atomic temp rename + `synthesizeWithGeminiTts` jittered retry backoff on HTTP `429`/`503`/`500`) and sync identically to `skills/history-voiceover/scripts/generate_audio.mjs` and `skills/history-audio/scripts/generate_audio.mjs`.

### Phase 2: Agent Instructions, Rules & Targeted Skill Updates
- [x] **2.1** Update `agents/history-video-director.md` with **Multi-Video Batch Mode (Default Whenever User Wants 2+ Videos)** (Phase A pre-flight, Phase B parallel isolated `history-video-director` subagents with Isolated Video Director Mode contract & handoff manifest, Phase C `--collect-from` + main-agent merge/verify/single `:5176` preview/consolidated delivery) and clarify the recursion note.
- [x] **2.2** Update `rules/AGENTS.md` (Section 1 `--slot`/`--collect-from` flags; Section 3 default parallel multi-video orchestration & recursion rule).
- [x] **2.3** Apply concise targeted multi-video notes to `agents/history-topic-researcher.md`, `skills/history-topic-researcher/SKILL.md`, `skills/history-voiceover/SKILL.md`, `skills/history-studio-export/SKILL.md`, `skills/history-youtube-upload/SKILL.md`, and `README.md`.

### Phase 3: Unit Tests, Living Docs & Verification
- [x] **3.1** Add `engine/tests/ensureEngine.test.ts` verifying slug sanitization, isolated slot seeding (including from a custom open workspace), non-destructive multi-slot `--collect-from`, `shared_files_to_wire` & `conflicts` reporting, and CLI `--json` round-trip.
- [x] **3.2** Update `engine/docs/ARCHITECTURE.md`, `engine/docs/PLANS.md`, and plan statuses.
- [x] **3.3** Run `agy-node scripts/studio-cli.mjs typecheck`, `test`, and `build` inside `engine/`, confirm all tests pass, and commit atomically.

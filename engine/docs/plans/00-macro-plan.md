# Macro Plan — Parallel Multi-Video Production (`docs/plans/00-macro-plan.md`)

> **Status**: `Completed`
> **Master Index**: [`docs/PLANS.md`](../PLANS.md)

## Goal
Make **parallel multi-video production** the default method in **Animated History Studio** whenever the user requests two or more videos (`N >= 2`), instead of creating videos sequentially one by one. The main agent spawns isolated `history-video-director` subagents — each working inside its own isolated engine directory (`--slot <slug>`) — and then deterministically collects and merges every video's files, registries, exports, and docs back into the primary workspace.

---

## Phases

| Phase | Scope | Micro-Plan | Status |
| :--- | :--- | :--- | :--- |
| **Phase 1: Isolation, Collection & Concurrency Hardening** | Add `--slot <slug>` and deterministic non-destructive `--collect-from <dir>` to `scripts/ensure_engine.mjs`; harden `studio-cli.mjs` headless export temp-profile uniqueness and `generate_audio.mjs` atomic config writes + `429`/`503` retry backoff (mirrored to skill scripts). | [`01-multi-video-parallel-production.md`](./01-multi-video-parallel-production.md) | **Completed** |
| **Phase 2: Agent Instructions, Rules & Targeted Skill Updates** | Update `agents/history-video-director.md`, `rules/AGENTS.md`, `agents/history-topic-researcher.md`, `skills/history-topic-researcher/SKILL.md`, `skills/history-voiceover/SKILL.md`, `skills/history-studio-export/SKILL.md`, `skills/history-youtube-upload/SKILL.md`, and `README.md` to make parallel isolated `history-video-director` fan-out & main-agent merge-back the default for multi-video requests. | [`01-multi-video-parallel-production.md`](./01-multi-video-parallel-production.md) | **Completed** |
| **Phase 3: Unit Tests, Living Docs & Verification** | Add concise unit/integration tests (`engine/tests/ensureEngine.test.ts` + concurrency checks), update `docs/ARCHITECTURE.md` and `docs/PLANS.md`, run `typecheck`, `test`, `build`, and commit atomically. | [`01-multi-video-parallel-production.md`](./01-multi-video-parallel-production.md) | **Completed** |

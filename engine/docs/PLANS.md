# Master Plans Registry (`docs/PLANS.md`)

> Single source of truth indexing hierarchical macro plans, phase micro-plans (`docs/plans/`), and completion statuses for **Animated History Studio**. Keep header statuses and table rows synchronized whenever plans are added or completed.

---

## Plan Index

| ID / Plan | Scope | Path | Status |
| :--- | :--- | :--- | :--- |
| **Plugin v1.0 Foundation** | Standalone 9:16 vector historical Shorts engine, Natural Earth 50m world map, MapLore/OverSimplified assets, Gemini TTS + 12 modular SFX, Studio UI + Atlas Explorer, 2 showcase Shorts (`zimmermann-telegram`, `warsaw-airlift-1944`), full skills & test suite | *(Bootstrapped in repo)* | **Completed** |
| **Multi-Video Parallel Production (Macro)** | Default parallel multi-video production via isolated `history-video-director` subagents (`--slot`), deterministic non-destructive merge collection (`--collect-from`), concurrency hardening, agent/rule/skill instructions, and tests | [`docs/plans/00-macro-plan.md`](plans/00-macro-plan.md) | **Completed** |
| **Phase 1–3: Multi-Video Parallel & Merge** | Tooling isolation/collection, export/TTS concurrency hardening, `history-video-director` + `AGENTS.md` + skills updates, unit tests & docs | [`docs/plans/01-multi-video-parallel-production.md`](plans/01-multi-video-parallel-production.md) | **Completed** |
| **Capacity & Token Efficiency Optimization** | Zero-token `context`/`lint`/`snapshot` CLI tools, deterministic `buildVerbatimSubtitleCues`, deletion-safe `vendor/` hardlinks, `~60%` base prompt slimming, `flash` model tiering & 1–2 batched workers per video | [`docs/plans/02-capacity-optimization.md`](plans/02-capacity-optimization.md) | **Completed** |

---

## Hierarchical Planning Convention (For Large Refactors & Multi-Phase Features)
When undertaking a multi-phase engine or UI upgrade:
1. Create a macro plan under `docs/plans/00-macro-plan.md` breaking the task into logical phases.
2. Before starting each major phase, run parallel read-only researchers (including a Minimalism & Reuse Researcher) and write a phase micro-plan under `docs/plans/<NN>-<phase-name>.md`.
3. Register every plan file in the table above with `Planned`, `Active`, or `Completed` status and update it atomically alongside code, docs, and `scripts/vcs.mjs` commits.
4. For authoring individual historical Shorts videos, follow `skills/history-script/SKILL.md` to create a parallel-ready **Production Script Blueprint**.

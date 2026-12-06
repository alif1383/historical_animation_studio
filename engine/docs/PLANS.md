# Master Plans Registry (`docs/PLANS.md`)

> Single source of truth indexing hierarchical macro plans, phase micro-plans (`docs/plans/`), and completion statuses for **Animated History Studio**. Keep header statuses and table rows synchronized whenever plans are added or completed.

---

## Plan Index

| ID / Plan | Scope | Path | Status |
| :--- | :--- | :--- | :--- |
| **Plugin v1.0 Foundation** | Standalone 9:16 vector historical Shorts engine, Natural Earth 50m world map, MapLore/OverSimplified assets, Gemini TTS + 12 modular SFX, Studio UI + Atlas Explorer, 2 showcase Shorts (`zimmermann-telegram`, `warsaw-airlift-1944`), full skills & test suite | *(Bootstrapped in repo)* | **Active** |

---

## Hierarchical Planning Convention (For Large Refactors & Multi-Phase Features)
When undertaking a multi-phase engine or UI upgrade:
1. Create a macro plan under `docs/plans/00-macro-plan.md` breaking the task into logical phases.
2. Before starting each major phase, run parallel read-only researchers (including a Minimalism & Reuse Researcher) and write a phase micro-plan under `docs/plans/<NN>-<phase-name>.md`.
3. Register every plan file in the table above with `Planned`, `Active`, or `Completed` status and update it atomically alongside code, docs, and `scripts/vcs.mjs` commits.
4. For authoring individual historical Shorts videos, follow `skills/history-script/SKILL.md` to create a parallel-ready **Production Script Blueprint**.

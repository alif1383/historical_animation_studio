---
name: history-topic-researcher
description: "Pre-production historical topic discovery and epistemic fact-verification skill. Finds obscure, under-covered, non-controversial historical stories packed with natural irony, absurdity, or eccentric characters for OverSimplified/MapLore Shorts; verifies every date, quote, and statistic via web search; and explicitly discloses weak evidence or scholarly disagreements."
---

# Historical Topic Researcher & Fact-Verification Skill

Load this skill **before** `history-script` whenever the user asks for **video ideas**, gives a **broad or open-ended prompt** (e.g., *"Find me a funny WWI story for a Short"*, *"What are 3 weird historical events I could turn into Shorts?"*), or proposes a topic whose facts, dates, or scholarly consensus need verification.

---

## 1. Topic Selection Criteria

1. **Avoid Controversial Topics by Default**:
   - Skip modern partisan politics, ongoing armed conflicts, hate/extremism, religious polemics, or graphic atrocities—unless the user explicitly asks for them.
   - Aim for engaging, advertiser-friendly, widely shareable historical Shorts.
2. **Prefer Obscure & Under-Covered Stories**:
   - Look past overdone YouTube cliches (e.g., *Titanic*, *D-Day*, *Julius Caesar's assassination*) toward surprising lesser-known episodes, bizarre diplomatic blunders, eccentric commanders, forgotten border incidents, or strange military mishaps.
3. **Prefer Built-In Humor, Irony, or Absurdity**:
   - Prioritize stories where real historical figures made hilariously petty, overconfident, chaotic, or ironic decisions that naturally fuel *OverSimplified* / *MapLore* comedic reaction beats (`deadpan_squint`, `skeptical`, `panic`, `facepalm_groan`, `headTilt`, `head_scratch`, `shrug`).

---

## 2. Mandatory Evidence & Epistemic Honesty Rules

Every pitch or dossier **MUST** obey these verification rules before handing off to `history-script`:

1. **Verify via `search_web` Against Reputable Sources**:
   - Confirm exact dates, locations, troop numbers, spellings, quotes, and outcomes using `search_web` (academic encyclopedias, museum/archive publications, university presses, peer-reviewed summaries). Never fabricate dates, quotes, or casualty numbers from memory.
2. **Explicitly Disclose Weak or Disputed Evidence**:
   - Whenever a famous anecdote, quote, or casualty figure is apocryphal, exaggerated, or relies on a single late source, explicitly flag it:
     > *"This detail does not have strong historical evidence..."*
   - Explain clearly whether to **omit** it or **frame it humorously as legend/rumor** in the script (e.g., *"According to later legend..."*).
3. **Explicitly Present Multiple Historical Viewpoints**:
   - Whenever historians disagree on causes, motives, scale, or outcomes, explicitly state:
     > *"Historians hold multiple viewpoints on this..."*
   - Summarize the main scholarly interpretations neutrally so the script avoids presenting contested interpretations as settled fact.

---

## 3. Stylized Censored Action Beats (YouTube Shorts Safety)

When a historical story includes a duel, cannonball, guillotine, mutiny, or battlefield blow that adds punchy comedic or dramatic impact:
- **Never** depict realistic gore or graphic violence.
- Flag the beat for **stylized cartoon censorship** using the engine's built-in primitives (`censoredImpact: 'head_blur' | 'torso_blur' | 'mosaic_head'` on `CharacterNode`/`NodeKeyframe`, or `PropNode` `kind: 'censor_patch'` with `'blur_splat' | 'mosaic_grid' | 'censored_bar'` filtered through `#censor-blur`). That keeps the joke/action unmistakable in silhouette while staying blurred and YouTube-friendly.

---

## 4. Output Format — Pitch & Evidence Dossier

Return **3–5 video pitches** (for open idea requests), **1 deep-dive dossier** (for a chosen topic), or **`N` distinct, non-overlapping dossiers** (when `history-video-director` prepares a parallel multi-video batch — ensuring distinct eras, regions, and punchlines plus a unique kebab-case `Recommended Scene ID / Slug` per video for `--slot <slug>` isolation and `<slug>_` filename prefixing) using this exact structure:

```markdown
# Historical Research Dossier: <Topic / Theme>

## Pitch 1: <Catchy Shorts Title>
- **Recommended Scene ID / Slug**: `<unique-kebab-case-slug>` (e.g., `emu-war-1932` — used for `--slot` & file prefixes)
- **Why It Works (Obscurity + Humor/Irony)**: 1–2 sentences on why viewers won't expect this.
- **0–2s Hook**: Punchy opening visual + 1-sentence hook.
- **Date / Era Progression**: e.g., `MAY 1812` → `NOV 1812`
- **Geographic Anchors (Map)**: Countries (`ISO-A3`), cities, routes/arrows.
- **Comedic Reaction Beats**: 1–2 absurd moments ideal for `deadpan_squint` / `panic` / `facepalm_groan` close-ups (plus any stylized `censoredImpact` / `censor_patch` beat if applicable).
- **Verified Key Facts**:
  - Bullet list of verified dates, names, and numbers.
- **Evidence & Viewpoints Audit**:
  - **Weak / Disputed Details**: State *"This detail does not have strong historical evidence..."* for any shaky claim and recommend omit vs. frame-as-rumor.
  - **Scholarly Debate**: State *"Historians hold multiple viewpoints on this..."* where historians differ, summarizing each view briefly.
  - **Sources**: Clickable URLs from `search_web`.
```

---
name: history-voiceover
description: Generate expressive studio-grade historical narration, Shorts hooks, character voices, multi-speaker dialogue, and custom voice designs using Google AI Studio's Generate Speech (Gemini TTS) API for Animated History Studio. Includes API key setup (no default OS fallback), 30 voices + 34 historical presets, 8 FPS mouth-sync, and scene-cut hygiene.
---

# Historical Voiceover Skill (Google AI Studio Generate Speech / Gemini TTS)

Use this skill whenever generating **historical narration**, **Shorts hooks**, **character speech**, **multi-speaker war-room/diplomatic dialogue**, or **Google AI Studio Generate Speech** for Animated History Studio.

This skill uses Google AI Studio's **Generate Speech (Gemini TTS)** API (`gemini-3.8-flash-tts`, `gemini-3.8-flash-lite-tts`, `gemini-2.5-flash-preview-tts`, plus `/v1beta/voices`) via the bundled zero-dependency Node CLI `scripts/generate_audio.mjs`.

> [!TIP]
> **Lean Parallel Production**: Run a single **`Model: "flash"` Audio + VO Worker** concurrently while the director writes `src/scenes/<sceneName>.ts`. Pass **`--start-time <sec> --subtitles --json`** to `generate_audio.mjs tts` (or `info --text "..." --start-time <sec> --json`) to auto-generate exact measured WAV durations, `AudioClipCue`, and **100% verbatim `SubtitleCue[]`** chunks with zero manual timestamp math!

---

## Resolve `<plugin-root>` & `agy-node`
1. `<plugin-root>`: Current workspace if it contains `plugin.json` and `skills/history-voiceover/SKILL.md`, otherwise `~/.gemini/config/plugins/animated_history_studio` (or `animated-history-studio`).
2. `agy-node`: Use `agy-node` on `PATH` (or bootstrap via `& "<plugin-root>/scripts/bootstrap-node.cmd"` on Windows PowerShell / `sh "<plugin-root>/scripts/bootstrap-node.sh"` on macOS/Linux).

---

## Step 1: Check Whether the Google AI Studio API Key is Configured

```bash
agy-node "<plugin-root>/skills/history-voiceover/scripts/generate_audio.mjs" check-key
```

Checked in priority order: `--api-key` → `GEMINI_API_KEY` / `GOOGLE_API_KEY` / `GOOGLE_GENAI_API_KEY` env → `~/.gemini/config/animated_history_studio/config.json` → fallback `~/.gemini/config/animated_picture_book_studio/config.json` → `.env` files.

- If `check-key` exits `0` (`API key configured`) → proceed to **Step 3**.
- If `check-key` exits `1` → follow **Step 2**.

> [!NOTE]
> **Multi-Video Batch Safety**: When producing multiple videos in parallel (`--slot <slug>`), run `check-key` (and `set-key` if missing) **once in the main orchestrator before spawning video subagents**. Parallel subagents must only run read-only `tts`/`dialogue`/`info` commands with explicit `--output "<slotDir>/public/audio/<slug>_<clip>.wav"` paths (prefixing every WAV with `<slug>_` to guarantee zero merge collisions) and must never call `set-key` or `voice-design` concurrently. `generate_audio.mjs` includes automatic jittered backoff retries on transient HTTP `429`/`503` responses for parallel RPM resilience.

---

## Step 2: When No API Key is Provided (No Default OS Synthesizer Fallback)

> [!CAUTION]
> **Do NOT Fall Back to the OS Synthesizer by Default!**
> When no API key is configured, `generate_audio.mjs` exits with code `1` rather than generating robotic OS speech. Never pass `--os-fallback` / `--offline` unless the user explicitly insists after being warned.

Explain clearly to the user:
1. **Why we stopped**: Without a Google AI Studio API key, we cannot call Gemini TTS for studio-grade historical narration and character voices.
2. **All 30 prebuilt voices & 34 historical presets are 100% FREE ($0 cost, no credit card required)**:
   - Open **[https://aistudio.google.com/apikey](https://aistudio.google.com/apikey)** (or **[https://aistudio.google.com/generate-speech](https://aistudio.google.com/generate-speech)** → **"Get API key"**).
   - Sign in, click **"Create API key"**, and paste the `AIzaSy...` key in chat.
3. **Save persistently across all sessions**:
   ```bash
   agy-node "<plugin-root>/skills/history-voiceover/scripts/generate_audio.mjs" set-key "<USER_API_KEY>"
   agy-node "<plugin-root>/skills/history-voiceover/scripts/generate_audio.mjs" check-key
   ```

*(Note: Paid Tier 1+ unlocks custom `voice-design` via `POST /v1beta/voices` and higher RPM/RPD; all 30 prebuilt voices, 34 presets, `--style` accents/acting, inline vocal tags, and `dialogue` are 100% free on unbilled keys.)*

---

## Step 3: Consult the Voice & Historical Casting Catalog

> **Mandatory Casting Rule**: Always consult [`references/voice-catalog.md`](references/voice-catalog.md) (mirrored at `<workspace>/docs/VOICE_CATALOG.md` and exported from `src/audio/voices.ts` as `VOICE_CATALOG` and `CHARACTER_VOICE_PRESET_CATALOG`) before casting voices.

Filter voices & presets directly from CLI:
```bash
agy-node "<plugin-root>/skills/history-voiceover/scripts/generate_audio.mjs" voices --theme ww1
agy-node "<plugin-root>/skills/history-voiceover/scripts/generate_audio.mjs" voices --gender male --roughness warm_clear
agy-node "<plugin-root>/skills/history-voiceover/scripts/generate_audio.mjs" voices --accent "British"
agy-node "<plugin-root>/skills/history-voiceover/scripts/generate_audio.mjs" voices --character british_officer
```

---

## Step 4: Generate Single-Speaker (`tts`) & Multi-Speaker (`dialogue`) Voiceovers

### Single-Speaker (`tts`)
```bash
# Fast YouTube Shorts narrator preset (Fenrir) — tight zero-hesitation pacing + auto verbatim subtitles
agy-node "<plugin-root>/skills/history-voiceover/scripts/generate_audio.mjs" tts \
  "In March 1916, US troops chased Pancho Villa deep into Mexico." \
  --character shorts_narrator \
  --style "Crisp, tight, energetic zero-hesitation pacing with minimal pauses between words" \
  --name zimmermann_beat1 \
  --start-time 0.2 \
  --subtitles \
  --output "<workspace>/public/audio/zimmermann_beat1.wav"

# British War-Room Officer preset (Iapetus) with custom acting direction
agy-node "<plugin-root>/skills/history-voiceover/scripts/generate_audio.mjs" tts \
  "<gasp> Sir, we just intercepted a coded German telegram to Mexico!" \
  --character british_officer \
  --style "Crisp, urgent British RP Room 40 intelligence officer, minimal pauses between words" \
  --name zimmermann_officer \
  --output "<workspace>/public/audio/zimmermann_officer.wav"
```

- **Models (`--model`)**: `gemini-3.8-flash-tts` *(default)*, `gemini-3.8-flash-lite-tts` *(fast batch)*, `gemini-2.5-flash-preview-tts` *(legacy)*.
- **Zero Filler Words & Ultra-Tight Minimal-Pause Pacing**:
  - **Zero disfluencies**: **NEVER** write `"uh"`, `"um"`, `"umm"`, `"uhh"`, `"er"`, `"hmm"`, or filler stalling words into scripts or `--text` transcripts.
  - **Minimal pauses for maximum retention**: Always steer `--style` explicitly with *"crisp, tight, energetic zero-hesitation pacing with minimal pauses between words"* (or append *"minimal pauses between words"* to character `--style` prompts).
  - **Inline Vocal Tags (Gemini 3.8)**: `<gasp>`, `<sigh>`, `<laugh>`, `<yawn>`, `<short pause>`. **Avoid `<short pause>` tags** unless a split-second comedic beat truly requires one, and keep all acting/accent instructions strictly inside `--style "..."` so they are never read aloud.

### Multi-Speaker Dialogue (`dialogue`)
```bash
agy-node "<plugin-root>/skills/history-voiceover/scripts/generate_audio.mjs" dialogue \
  "Officer: We decoded the Zimmermann cipher! | General: <gasp> Germany offered Mexico the American Southwest?" \
  --speakers "Officer:Iapetus,General:Alnilam" \
  --styles "Officer:Crisp urgent British RP|General:Shocked commanding American baritone" \
  --name war_room_dialogue \
  --output "<workspace>/public/audio/war_room_dialogue.wav"
```

### Custom Voice Design (`voice-design` — Paid Tier 1+ Only)
```bash
agy-node "<plugin-root>/skills/history-voiceover/scripts/generate_audio.mjs" voice-design \
  "A crackling 1940s BBC wartime radio announcer with brisk British RP diction" \
  --name bbc_1944 \
  --output "<workspace>/public/audio/bbc_1944_sample.wav"
```

---

## Step 5: Measure Exact Duration & Wire Into Scene Timeline

Inspect any WAV file's exact duration and auto-generate both a ready-to-paste `AudioClipCue` and **100% verbatim `SubtitleCue[]`** (`buildVerbatimSubtitleCues`):
```bash
agy-node "<plugin-root>/skills/history-voiceover/scripts/generate_audio.mjs" info \
  "<workspace>/public/audio/zimmermann_beat1.wav" \
  --start-time 0.2 \
  --text "In March 1916, US troops chased Pancho Villa deep into Mexico." \
  --json
```

---

## Step 6: Mandatory Voiceover Timing, 8 FPS Mouth Sync & Cutoff Hygiene

1. **Complete Every Voice Before Beat/Scene Cuts (Snappy `~0.10–0.25s` Buffer)**:
   - Size each act/beat (`endTime >= clip.startTime + actualWavDuration + 0.10..0.25s`) so narration finishes cleanly with zero cut-off or dead air before a `hold: true` comic cut—unless explicitly scripted as **`[INTENTIONAL CUT-OFF]`**.
2. **Zero Audio Bleed Across Character or Scene Changes**:
   - Whenever the speaking character leaves or the scene cuts to a new location, cap `AudioClipCue.duration <= transitionTime - startTime` and set `isSpeaking: false`.
   - **No Overhead Speech/Thought Bubbles**: **Do NOT place speech or thought text bubbles above characters** (`speechText` / `speechStyle`). Display all spoken narration and character dialogue exclusively via the bottom-center bold italic yellow (`#FFD426`) kinetic `subtitles[]` layer (`1–3` uppercase words per beat, synced to the voiceover WAV timestamps).
3. **Stepped 8 FPS Speaking Mouth Animation**:
   - Set `isSpeaking: true` (and `state: 'talking'` when appropriate) across the exact `[startTime, startTime + duration]` window of any on-screen speaking character (`officer` / `soldier` / `leader`) so `mouthFrameIndex` (`8 FPS`) animates their mouth cleanly, returning to `isSpeaking: false` when silent.
4. **Never Overlap Speakers Unintentionally (`~0.05–0.15s` Ultra-Tight Gaps)**:
   - Schedule consecutive voice clips sequentially with an ultra-tight Shorts gap (`~0.05–0.15s`, replacing slow `0.25–0.6s` gaps), unless explicitly marked **`[INTENTIONAL OVERLAP]`**.
   - Generating one `.wav` per line makes per-character 8 FPS mouth sync and exact `SubtitleCue[]` alignment straightforward and verifiable.

---

## Step 7: 100% Verbatim Word-Synced Subtitles (`SubtitleCue[]`)

Every bottom-center bold italic yellow (`#FFD426`) `SubtitleCue` in `scene.subtitles[]` **MUST 100% match the exact verbatim words being spoken in the audio at that exact moment**:

1. **Strip Non-Verbal Vocal Tags Only**: Remove inline Gemini vocal direction tags (`<gasp>`, `<sigh>`, `<laugh>`, `<yawn>`, `<short pause>`) before splitting into subtitle text, while preserving every spoken word verbatim.
2. **Consecutive `1–3` Uppercase Word Chunks Covering 100% of Spoken Words**:
   - Split the exact spoken transcript in order into consecutive `1–3` uppercase word chunks (e.g., `"In March 1916, <short pause> US troops chased Pancho Villa"` → `"IN MARCH"`, `"1916,"`, `"US TROOPS"`, `"CHASED PANCHO VILLA"`).
   - **NEVER** paraphrase, summarize into topic labels/keywords (e.g., never turn a full sentence into `"MEXICO BORDER"`), skip spoken words, or invent unvoiced words.
3. **Strict Timing Within `[clip.startTime, clip.startTime + actualWavDuration]`**:
   - Allocate each chunk's `[startTime, endTime]` strictly inside its parent WAV's measured `[clip.startTime, clip.startTime + actualWavDuration]` window (`firstChunk.startTime >= clip.startTime`, `lastChunk.endTime <= clip.startTime + actualWavDuration`).
   - Weight each chunk's duration proportionally by word/syllable length plus brief pause budgets on punctuation (`,`, `.`, `!`, `?`, `—`) and `<short pause>` tags.
4. **Silent Gaps Stay Subtitle-Free**:
   - **NEVER** display subtitles during unvoiced gaps between clips, intro hooks before speech starts, or silent outro frames.

---

## Step 8: Voiceover Subagent Return Contract & Sync Verification

When returning results from a voiceover task or wiring `src/scenes/<sceneName>.ts`:
1. Return for every generated file: `filePath` (`/audio/<name>.wav`), `clip.startTime`, exact measured `actualWavDuration` (`generate_audio.mjs info`), exact spoken transcript, and the verbatim `SubtitleCue[]` array timed strictly inside `[clip.startTime, clip.startTime + actualWavDuration]`.
2. **Verify Before Finishing**:
   - Concatenating all `SubtitleCue.text` values for a clip reproduces **100% of the spoken words** in exact order (modulo case/punctuation, excluding `<gasp>`/`<short pause>` tags).
   - Zero `SubtitleCue` windows extend outside a matching `AudioClipCue`'s `[startTime, startTime + duration]`.
   - Zero `SubtitleCue` entries sit over silent gaps, and every on-screen speaker has `isSpeaking: true` across that exact `[startTime, startTime + duration]` window.

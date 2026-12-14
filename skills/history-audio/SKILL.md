---
name: history-audio
description: Add, edit, sync, or generate historical sound effects (SFX), dynamic tension/war/victory background music (BGM), and external audio clips for Animated History Studio. Covers modular procedural WebAudio cues (`audioCues`), pre-rendered WAV tracks (`scripts/sfx/*.mjs`), external `audioClips`, and isolated parallel SFX subagents. (For narration/character speech, use `history-voiceover`.)
---

# Historical Audio Skill (SFX, Dynamic BGM & `audioClips`)

This skill covers **sound effects, dynamic background music, and `audioClips` integration** in **Animated History Studio** (`<workspace>`).

> [!IMPORTANT]
> - **For narration, Shorts hooks, or historical character speech**, load **`skills/history-voiceover/SKILL.md`**.
> - **Parallel Side-by-Side Execution**: Run isolated SFX/BGM subagents **concurrently alongside** map, asset, scene-code, and voiceover subagents. Each SFX subagent creates only its own standalone file (`src/audio/sfx/<sfxName>.ts` or `scripts/sfx/<clipName>.mjs`) and returns metadata so the orchestrator wires shared registries (`schema.ts`, `index.ts`, `AUDIO_CATALOG.md`) cleanly with zero file collisions.

---

## Mode A — Built-in Procedural WebAudio Cues (`audioCues`)

`HistorySoundEngine` (`src/audio/soundEngine.ts`) synthesizes sound effects in-browser via WebAudio (`audioCues: AudioNoteCue[]`), triggered at **30 FPS** frame steps (`soundEngine.triggerCuesForFrame(cues, prevTime, curTime)`) and mixed offline via `soundEngine.renderOfflineAudio(cues, start, dur, 48000, audioClips)` during MP4 export.

```ts
// src/engine/schema.ts
interface AudioNoteCue {
  time: number;        // Scene timestamp in seconds
  freq: number;        // Base frequency in Hz
  duration: number;    // Duration in seconds
  kind?: AudioCueKind; // Default: 'whoosh'
}
```

### 12 Procedural `AudioCueKind` Modules (`src/audio/sfx/*.ts`)

See [`references/audio-catalog.md`](references/audio-catalog.md) and `<workspace>/docs/AUDIO_CATALOG.md` for full parameters and pre-rendered `.wav` tracks.

| `AudioCueKind` | Module (`src/audio/sfx/`) | Default Freq / Dur | Character / Usage |
|---|---|---:|---|
| `whoosh` | `whoosh.ts` | `520 Hz` / `0.36s` | Map zoom/pan transitions & directional arrows |
| `stamp_slam` | `stampSlam.ts` | `110 Hz` / `0.34s` | Heavy rubber stamp slam (`WAR!`, `LEFT WEEKS AGO`, treaty seals) |
| `pop` | `pop.ts` | `480 Hz` / `0.16s` | Callouts, city pins, speech bubbles, stat counters |
| `morse_beep` | `morseBeep.ts` | `780 Hz` / `0.44s` | CW telegraph Morse code bursts in war rooms |
| `plane_propeller` | `planePropeller.ts` | `115 Hz` / `0.95s` | Radial bomber/fighter flyover & blade chop |
| `artillery_boom` | `artilleryBoom.ts` | `90 Hz` / `0.85s` | Artillery detonation, shockwave & comic explosion burst |
| `drum_roll` | `drumRoll.ts` | `220 Hz` / `0.72s` | Military snare drum roll crescendo before reveals |
| `march_snare` | `marchSnare.ts` | `190 Hz` / `0.62s` | Infantry march snare & bass drum cadence |
| `paper_rustle` | `paperRustle.ts` | `1600 Hz` / `0.32s` | Telegram dispatch, wax envelope & dossier unfold |
| `typewriter_tick` | `typewriterTick.ts` | `1450 Hz` / `0.28s` | Date/era stamp keystrikes & archival dispatches |
| `tension_pulse` | `tensionPulse.ts` | `110 Hz` / `0.90s` | Documentary suspense sub-bass & string pulse |
| `victory_brass` | `victoryBrass.ts` | `293.66 Hz` / `0.90s` | Heroic historical brass fanfare & treaty climax |

### Adding a New Procedural or WAV SFX (Batched `Model: "flash"` Audio+VO Worker)
*(For Shorts, prefer reusing the 12 built-in procedural `AudioCueKind` cues so `PROCEDURAL_SFX_MODULES` stays length 12, and combine custom BGM script generation with Gemini TTS voiceovers inside a single `Model: "flash"` Audio+VO worker.)*
1. **Procedural WebAudio (`src/audio/sfx/<sfxName>.ts`)**:
   - Add the new kind literal to `AudioCueKind` in `src/engine/schema.ts`.
   - Create `src/audio/sfx/<sfxName>.ts` exporting a `ProceduralSfxModule` (`kind`, `title`, `category`, `description`, `themes`, `defaultFreqHz`, `defaultDurationSec`, `synthesize`).
   - Register in `src/audio/sfx/index.ts` (`PROCEDURAL_SFX_MODULES` + `PROCEDURAL_SFX_REGISTRY`).
2. **Pre-Rendered `.wav` Clip (`scripts/sfx/<clipName>.mjs` → `public/audio/<clip-name>.wav`)**:
   - Create `scripts/sfx/<clipName>.mjs` exporting metadata (`id`, `filename`, `src`, `title`, `category`, `durationSec`, `defaultVolume`, `description`, `themes`) + `synthesize(outDir)`.
   - Register in `scripts/sfx/index.mjs` (`WAV_SFX_MODULES`) and `src/audio/sfx/index.ts` (`AUDIO_CLIP_CATALOG`), then run `agy-node scripts/sfx/index.mjs`.
3. Update both `docs/AUDIO_CATALOG.md` and `skills/history-audio/references/audio-catalog.md`, then verify with `studio-cli.mjs test` and `build`.

---

## Mode B — Dynamic Background Music & External Audio (`audioClips`)

```ts
// src/engine/schema.ts
interface AudioClipCue {
  id?: string;
  src: string;        // e.g. '/audio/history-tension-bgm.wav'
  startTime: number;  // Scene timestamp (sec)
  duration?: number;  // Max play duration (sec)
  offsetSec?: number; // Source start offset (sec)
  volume?: number;    // 0.0..2.0 (duck BGM to 0.20–0.35 under voiceover)
  label?: string;
}
```

### Mandatory Dynamic BGM & Audio Choreography Rules
- **Shift BGM Tempo & Energy Across Historical Beats**:
  - *Hook / Mystery / Espionage*: Tight `history-tension-bgm.wav` or `tension_pulse` + `morse_beep` (`volume: 0.20–0.32` under narration).
  - *Mobilization / Airlift / Battle*: Shift into driving `wartime-march-bgm.wav`, `march_snare`, `drum_roll`, `plane_propeller`, `artillery_boom`.
  - *Climax / Declaration / Resolution*: Land `stamp_slam` on `WAR!` stamps and resolve with `victory_brass`.
- **Voice Clip Cutoff Hygiene**: Keep BGM ducked (`0.20–0.35`) below speech (`0.90–1.0`), cap `AudioClipCue.duration` so voices never bleed across scene/speaker cuts, and keep ultra-tight `~0.05–0.15s` gaps between consecutive speakers.

---

## Mode C — Ad-Hoc WAV Generation & Duration Inspection (`generate_audio.mjs`)

```bash
# Generate a procedural WAV clip into <workspace>/public/audio/
agy-node "<plugin-root>/skills/history-audio/scripts/generate_audio.mjs" sfx stamp_slam --duration 0.34 --name war-stamp --start-time 18.5

# Available sfx presets:
# whoosh | stamp_slam | pop | morse_beep | plane_propeller | artillery_boom |
# drum_roll | march_snare | paper_rustle | typewriter_tick | tension_pulse |
# victory_brass | chord | sweep | tone
# (aliases: morse, stamp, explosion, snare, fanfare, paper, tick)

# Inspect exact WAV duration & get ready-to-paste AudioClipCue snippet
agy-node "<plugin-root>/skills/history-audio/scripts/generate_audio.mjs" info ./public/audio/<clip>.wav --start-time 2.5
```

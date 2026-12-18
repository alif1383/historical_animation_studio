---
name: history-studio-export
description: >-
  Start the Animated History Studio dev server (:5176), preview vertical 9:16
  historical Shorts in the browser, export headless H.264/AAC .mp4 videos
  (1080x1920 / 720x1280 + 16:9 landscape presets), and promote new workspace
  assets back into the plugin template.
---

# Animated History Studio — Dev Server, Preview & MP4 Export

This skill is the turnkey runbook for verifying builds, running headless `.mp4` exports, launching the `:5176` Studio dev server, and promoting new assets in **Animated History Studio**.

> [!IMPORTANT]
> Resolve `<workspace>` first via `agy-node "<plugin-root>/scripts/ensure_engine.mjs" --workspace "<workspace>"` (see `rules/AGENTS.md` for `agy-node` bootstrap and Option A scratch-workspace details). This skill does **not** edit scene code — it verifies, exports, previews, and promotes.

---

## Step 1 — Deterministic Lint, Typecheck, Tests, Build & 1-Image Contact-Sheet QA

```bash
# Run from <workspace>
agy-node scripts/studio-cli.mjs lint --scene <sceneId>     # 0-token XML/WAV/subtitle/stop-on-arrival validator
agy-node scripts/studio-cli.mjs typecheck                  # bundled vendor/typescript tsc --noEmit
agy-node scripts/studio-cli.mjs test                       # runs tests/*.test.ts via vendor/vitest-shim
agy-node scripts/studio-cli.mjs build                      # compiles production bundle into dist/
agy-node scripts/studio-cli.mjs snapshot --scene <sceneId> --grid 3x2 --out "<tmp>/qa.png" --json  # 1-image 6-frame QA sheet
```

Inspect the single contact-sheet PNG via `read_file` (safe-zone overlay ON by default; replaces 10–16 individual screenshot reads), delete any temp QA PNG, and fix any lint/compilation/visual failures before exporting.

---

## Step 2 — Direct Headless CLI Video Export (Primary Method)

Export a vertical 9:16 (or optional 16:9 landscape) `.mp4` directly from the terminal:

```bash
agy-node scripts/studio-cli.mjs export --scene <sceneId> --resolution 1080p
```

### Flags & Resolution Presets (`VIDEO_RESOLUTION_PRESETS` in `src/engine/videoExporter.ts`)
- `--scene <sceneId>` — Scene ID or registry key (`zimmermann-telegram`, `warsaw-airlift-1944`, `1`, `2`, `zimmermann`, `warsaw`, or any custom scene in `SCENE_REGISTRY`)
- `--resolution <preset>`:
  - `'1080p'` *(default)*: **`1080 × 1920`** (`9:16` Vertical Shorts Full HD, `8 Mbps` H.264 + AAC)
  - `'720p'`: **`720 × 1280`** (`9:16` Vertical Shorts HD, `5 Mbps` H.264 + AAC)
  - `'1080p-landscape'`: **`1920 × 1080`** (`16:9` Horizontal Full HD, `8 Mbps`)
  - `'720p-landscape'`: **`1280 × 720`** (`16:9` Horizontal HD, `5 Mbps`)
- `--speed <rate>` — Export playback speed multiplier (`0.5`–`2.0`, default **`1.25`** with pitch-preserving WSOLA audio time-stretching so voiceovers stay natural and snappy)
- `--footage <actId>` — Export a single story beat/act
- `--watermark "<text>"` — Render an optional semi-transparent corner watermark (`#hud-watermark`, defaulting to `bottom-right` at `offsetFromBottom: 118` on `540×960`, clear of YouTube bottom HUD & below centered subtitles)
- `--timeout <sec>` — Export timeout override

### How CLI Export Works
1. Starts an ephemeral local Studio HTTP server in-process.
2. Auto-detects an installed Chromium/Edge binary on the OS (e.g., `msedge.exe` on Windows, or `HISTORY_BROWSER_BIN`) in `--headless=new` mode.
3. Renders all 30 FPS SVG frames (`evaluateAndRenderScene`), mixes procedural `audioCues` and `audioClips` via `HistorySoundEngine.renderOfflineAudio()`, encodes H.264 + AAC via `WebCodecs` + `vendor/mp4-muxer` (`fastStart: 'in-memory'`, fallback `MediaRecorder` + `patchMp4Duration()`), writes `<workspace>/exports/<filename>.mp4`, and prints the saved path.

---

## Step 3 — Launch (or Attempt to Launch) the Live Studio Dev Server (`:5176`)

Always attempt to start the Studio dev server as a background daemon (`IsDaemon: true`) so the user can inspect, scrub, toggle Shorts Safe-Zones, and explore the World Atlas:

```
run_command:
  CommandLine: agy-node scripts/studio-cli.mjs dev
  WorkingDirectory: <workspace>
  IsDaemon: true
  WaitMsBeforeAsync: 3000
```

Default URL: **http://localhost:5176**

- **If started cleanly**: Keep it running and give the user both the clickable `.mp4` file link and `http://localhost:5176/?scene=<sceneId>&autoplay=1`.
- **If it could not be started** (e.g., port conflict or environment restriction): Still provide the exported `.mp4` link and tell the user clearly that the live preview server could not be started.
- **Multi-Video Batch Mode**: Isolated `--slot <slug>` subagents may safely run headless CLI `export` concurrently (each binds ephemeral HTTP port `0` and an OS-unique Chromium temp profile), but **must NOT start `:5176` `dev` servers or prompt the user**. After merging all slots via `--collect-from`, the main agent launches **one** `:5176` `dev` server from `<mainWorkspace>` so every merged video is available in the Scene Switcher, delivers all `N` `.mp4` + preview links together, and prompts once for YouTube upload and `--promote-from`.

### URL Parameters (Live Studio Preview)

| Parameter | Example | Effect |
|---|---|---|
| `?scene=<id\|key>` | `?scene=zimmermann-telegram` | Load scene (`zimmermann-telegram`, `warsaw-airlift-1944`, `1`, `2`) |
| `?footage=<actId>` | `?footage=beat-2-war-room` | Loop a single beat/act |
| `?t=<seconds>` | `?t=10.5` | Seek to timestamp |
| `?autoplay=1\|0` | `?autoplay=1` | Auto-play on mount |
| `?safe_zone=1\|0` | `?safe_zone=1` | Show Shorts UI safe-zone overlay (`#chk-safe-zone`) |
| `?relief=1\|0` | `?relief=1` | Toggle `#map-relief` shaded terrain (`#chk-map-relief`) |
| `?watermark=<text>` | `?watermark=@MyHistoryChannel` | Override or set `#hud-watermark` corner text (also editable via Studio toolbar watermark input) |
| `?auto_export=1` | `?auto_export=1&resolution=1080p` | Auto-trigger export (`document.body.dataset.exportState`) |
| `?resolution=<preset>` | `?resolution=720p` | `1080p`, `720p`, `1080p-landscape`, `720p-landscape` |

---

## Fallback — Browser Subagent Export (Only if CLI Export Finds No OS Browser)
If `studio-cli.mjs export` cannot find a Chromium/Edge binary on disk, launch the dev server on `:5176`, open `http://localhost:5176/?scene=<sceneId>&auto_export=1&resolution=1080p`, and wait until `document.body.dataset.exportState === 'done'` (saving via `POST /__studio/save-export` into `<workspace>/exports/`).

---

## Step 4 — Deliver Final Video, Preview Link & Asset Promotion

1. **Clickable MP4 Link**:
   `[<filename>.mp4](file:///<workspace>/exports/<filename>.mp4)`
2. **Live Studio URL** *(or note if dev server could not start)*:
   `http://localhost:5176/?scene=<sceneId>&autoplay=1`
3. **Mandatory First-Reply Prompt — Offer YouTube Shorts Upload / Setup**:
   - In your **very first reply right after creating and exporting the `.mp4`**, check `agy-node scripts/studio-cli.mjs youtube check-auth` and **proactively ask the user** whether they want to upload the video to YouTube.
   - If YouTube OAuth is **not configured yet**, ask if they want to add/set up YouTube Shorts upload support right now (loading **`skills/history-youtube-upload/SKILL.md`**).
   - Once confirmed/authenticated, run `agy-node scripts/studio-cli.mjs upload --scene <sceneId> --resolution 1080p --privacy private` (auto-exporting if needed and returning `shortsUrl`, `watchUrl`, and `studioUrl`).
4. **Ask to Promote New Assets**:
   Whenever new characters, backdrops, props, map regions, SFX/BGM/voiceovers, or scenes were created in `<workspace>` (such as a scratch workspace), ask the user if they want to promote them into `<plugin-root>/engine/` so future conversations inherit them. If confirmed, run:
   ```bash
   agy-node "<plugin-root>/scripts/ensure_engine.mjs" --promote-from "<workspace>"
   ```

---

## Filename Convention (`buildVideoFilename`)

```
history-<sceneId>[-<footageId>]-<resolution>-<9x16|16x9>.mp4
```

Examples:
- `history-zimmermann-telegram-1080p-9x16.mp4`
- `history-warsaw-airlift-1944-720p-9x16.mp4`
- `history-zimmermann-telegram-1080p-landscape-16x9.mp4`

> [!CAUTION]
> Do **not** stop the `:5176` Studio dev server after export unless the user explicitly asks (in multi-video batches, only the main orchestrator runs `:5176` on the merged workspace).

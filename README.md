# Animated History Studio

> Create crisp vector MapLore / OverSimplified-style vertical 9:16 historical Shorts and documentary videos from a single prompt, with an accurate Natural Earth 50m world map engine, expressive officers and soldiers, Gemini TTS voiceovers, dynamic SFX, and MP4 export.

## Example Videos

*Click either thumbnail (or link below) to watch the exported 9:16 historical Short with Gemini TTS voiceovers, kinetic subtitles, and dynamic BGM:*

<table>
  <tr>
    <td align="center" width="50%">
      <a href="https://drive.google.com/file/d/1SHiLNkYPL2A-59GQ3_xoznb5GmVhDPaJ/view?usp=sharing" target="_blank" rel="noopener noreferrer">
        <img src="assets/examples/persian-royal-road-500bc-thumb.png" alt="Watch Example: The Persian Royal Road (~500 BCE)" width="270" />
      </a>
      <br />
      <strong>The Persian Royal Road (~500 BCE)</strong> · <code>51.7s</code>
      <br />
      <a href="https://drive.google.com/file/d/1SHiLNkYPL2A-59GQ3_xoznb5GmVhDPaJ/view?usp=sharing" target="_blank" rel="noopener noreferrer">▶ Watch Example Video</a>
    </td>
    <td align="center" width="50%">
      <a href="https://drive.google.com/file/d/1VatR_3LQNQyYfrqKslOJtWCYccPe5rjC/view?usp=sharing" target="_blank" rel="noopener noreferrer">
        <img src="assets/examples/morocco-us-treaty-1777-thumb.png" alt="Watch Example: The Moroccan–U.S. Treaty of 1777" width="270" />
      </a>
      <br />
      <strong>The Moroccan–U.S. Treaty of 1777</strong> · <code>52.0s</code>
      <br />
      <a href="https://drive.google.com/file/d/1VatR_3LQNQyYfrqKslOJtWCYccPe5rjC/view?usp=sharing" target="_blank" rel="noopener noreferrer">▶ Watch Example Video</a>
    </td>
  </tr>
</table>

---

## Overview

**Animated History Studio** is a **100% standalone, zero-dependency** Antigravity plugin that bundles the complete MapLore / OverSimplified-style History Video Engine inside `<plugin-root>/engine/`, including pre-bundled pure-JS compilers and libraries (`vendor/typescript`, `vendor/mp4-muxer`, `vendor/vitest-shim`, `vendor/isomorphic-git`) and zero-dependency CLI tools (`scripts/studio-cli.mjs`, `scripts/vcs.mjs`, `scripts/generate_audio.mjs`).

It runs out-of-the-box on **any machine with only Antigravity installed (`agy-node`)**—no external `node`, `npm`, `pnpm`, `git`, or `python` installation is required.

### Bundled Vertical 9:16 Showcase Scenes
- **The Zimmermann Telegram (`zimmermann-telegram`, 31.6s)** — US-Mexico border map (`MARCH 1916 - FEB 1917`, `COLUMBUS, N.M.`, `LEFT WEEKS AGO`, `PULLED`) -> London War Room (`LONDON`, `BRITISH`) -> Transatlantic `WAR!` map (`APRIL 6, 1917`, `GERMANY`).
- **The Warsaw Airlift (`warsaw-airlift-1944`, 34.8s)** — Night wooden A-frame barracks (`ARMY`) -> Clean white infographic (`28,000` / `40,000` perspective troop formation + scale figure) -> Shaded-relief Europe map (`AUGUST 1944`, `BRITAIN`, `ITALY BASES`, `WARSAW`, dashed yellow bomber routes, `AXIS FLAK`).

---

## Installation

### Option 1: Antigravity CLI
```bash
agy plugin install github.com/alif1383/animated_history_studio
```

### Option 2: Manual Install
Clone into your global plugins folder:
```bash
git clone https://github.com/alif1383/animated_history_studio.git ~/.gemini/config/plugins/animated-history-studio
```

---

## Optional Voiceover & Narration Setup (Gemini TTS API Key)

You can generate complete animated history Shorts using **kinetic yellow subtitles, dynamic music, and procedural SFX with no API key at all**.

If you also want **studio-grade historical narration, character voiceovers, or multi-speaker dialogue**, configure a Google AI Studio API key:

1. Create a free key at **[Google AI Studio API Keys](https://aistudio.google.com/apikey)**.
2. Save it once via CLI:
   ```bash
   agy-node ~/.gemini/config/plugins/animated-history-studio/skills/history-voiceover/scripts/generate_audio.mjs set-key "<YOUR_API_KEY>"
   ```
   *(Saved locally in `~/.gemini/config/animated_history_studio/config.json`; also automatically falls back to `~/.gemini/config/animated_picture_book_studio/config.json` or `GEMINI_API_KEY` if present.)*

---

## Quick Start (Standalone CLI)

Bootstrap `agy-node` and resolve an isolated workspace:
```powershell
# Windows
& "<plugin-root>\scripts\bootstrap-node.cmd"
agy-node "<plugin-root>\scripts\ensure_engine.mjs" --json
# Multi-video parallel isolation & merge helpers (used automatically by history-video-director)
agy-node "<plugin-root>\scripts\ensure_engine.mjs" --workspace "<main-workspace>" --slot "<scene-slug>" --json
agy-node "<plugin-root>\scripts\ensure_engine.mjs" --workspace "<main-workspace>" --collect-from "<slot-1>" --collect-from "<slot-2>" --json
```

Inside your resolved engine workspace (`cd <engine_dir>`):
```bash
agy-node scripts/studio-cli.mjs context --theme ww1 --json
agy-node scripts/studio-cli.mjs lint --all --json
agy-node scripts/studio-cli.mjs snapshot --scene zimmermann-telegram --grid 3x2
agy-node scripts/studio-cli.mjs typecheck
agy-node scripts/studio-cli.mjs test
agy-node scripts/studio-cli.mjs build
agy-node scripts/studio-cli.mjs dev --port 5176
agy-node scripts/studio-cli.mjs export --scene zimmermann-telegram --resolution 1080p
agy-node scripts/studio-cli.mjs youtube check-auth
agy-node scripts/studio-cli.mjs upload --scene zimmermann-telegram --resolution 1080p --privacy private
```
*(Voiceover CLI also supports `generate_audio.mjs tts "..." --start-time 0.2 --subtitles --json` for deterministic 100% verbatim subtitle timing.)*

### Optional YouTube Shorts Upload Setup
Upload exported 9:16 `.mp4` Shorts directly via the zero-dependency YouTube Data API v3 CLI (`scripts/youtube_upload.mjs`, see [`skills/history-youtube-upload/SKILL.md`](skills/history-youtube-upload/SKILL.md)):
1. Enable **YouTube Data API v3** in Google Cloud Console and create a **Desktop app** OAuth Client ID (`client_secret_*.json`).
2. Save & authenticate outside the repo (`~/.gemini/config/animated_history_studio/youtube-auth.json`):
   ```bash
   agy-node scripts/studio-cli.mjs youtube set-client "<path_to_client_secret.json>"
   agy-node scripts/studio-cli.mjs youtube login
   agy-node scripts/studio-cli.mjs upload --scene zimmermann-telegram --resolution 1080p --privacy private
   ```

### Export Presets
- `1080p` — `1080x1920` (9:16 Vertical Shorts Full HD, default)
- `720p` — `720x1280` (9:16 Vertical Shorts HD)
- `1080p-landscape` — `1920x1080` (16:9 Documentary Full HD)
- `720p-landscape` — `1280x720` (16:9 Documentary HD)

---

## Plugin Contents

- `agents/` — `history-video-director` (main orchestrator supporting both single Shorts and default parallel multi-video production via isolated `--slot` subagents merged back into one workspace) and `history-topic-researcher` (pre-script obscure/funny historical idea discovery & `search_web` fact-vetting subagent).
- `skills/` — Modular playbooks: `history-topic-researcher`, `history-script`, `history-map`, `history-animation`, `history-asset-builder`, `history-voiceover`, `history-audio`, `history-studio-export`, and `history-youtube-upload`.
- `engine/src/map/` — Bundled Natural Earth 50m world countries (`>= 177`), 1,200+ world cities + historical battlefields/capitals supplement, Web Mercator projection (`MAP_WORLD_SIZE = 4096`), `#map-relief` shaded topography, custom historical border polygons, and animated arrows/travelers.
- `engine/src/assets/` — 41 SVG mini-flags, rectangular-torso OverSimplified-style `soldier`, `officer`, `leader`, and `crowd_formation` rigs with 5 facing angles, 14 arm poses, 14 expressions, optional YouTube-safe `censoredImpact`, and 8 FPS mouth cadence, crisp vector backdrops (`wooden_barracks`, `war_room_office`, `infographic_backdrop`, `diplomatic_hall`), and props (`bomber_plane`, `battleship`, `explosion_burst`, `wax_envelope`, `stamp_banner`, `stat_counter`, `censor_patch`).
- `engine/src/engine/` — Centralized `TOKENS` (`540x960` logical 9:16 stage + Shorts safe-zone insets), `#map-relief` / `#drop-shadow` / `#sticker-shadow` / `#censor-blur` SVG filters, 30 FPS smooth easing + `hold: true` comic cuts, SVG renderer with Date/Era stamps & kinetic yellow subtitles, and WebCodecs MP4 exporter.
- `engine/src/audio/` — 12 procedural historical SFX modules, `HistorySoundEngine`, and 30 Gemini voices with 30+ historical voice presets.
- `engine/src/ui/app.ts` — Dark-slate 9:16 Studio UI with Shorts Safe-Zone toggle, Scene Switcher, Timeline Scrubber, Live Node Telemetry, Asset Catalog, 1080p/720p MP4 Export, and interactive **World Atlas Explorer**.

---

## License

Released under the [MIT License](LICENSE). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for bundled third-party and public-domain notices.

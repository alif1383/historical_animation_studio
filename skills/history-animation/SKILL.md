---
name: history-animation
description: "How to create, edit, and style vertical 9:16 historical Shorts animations, scenes, acts, timelines, camera choreography, Date/Era stamps, kinetic yellow subtitles, audio cues, and visual styling in Animated History Studio. Activate whenever authoring or editing scenes, timelines, camera pans/zooms, safe-zones, or visual styling."
---

# Historical Shorts Animation & Scene Authoring Skill

This skill is the authoritative guide for authoring and editing animated historical Shorts in **Animated History Studio** (`<workspace>`).

> [!IMPORTANT]
> - If the user's prompt is brief or lacks story/geography/voice detail, load **`skills/history-script/SKILL.md`** first to create the Production Script Blueprint.
> - For map geography (`MapNode`, `fitCountries`, `customRegions`, `arrows`, `unitOverlays`), also load **`skills/history-map/SKILL.md`**.
> - For the complete asset catalog, TypeScript schema (`schema.ts`), `TOKENS`, and `SCENE_REGISTRY`, see [references/catalog-and-schema.md](references/catalog-and-schema.md).

---

## 1. Core Visual Philosophy (MapLore / OverSimplified Historical Shorts)

Every scene renders in a crisp, bold vector historical aesthetic:
- **Primary Format (`540 × 960` Vertical 9:16 Shorts)**: Exports at `1080×1920` (`1080p`) or `720×1280` (`720p`), with optional 16:9 horizontal presets (`1080p-landscape`, `720p-landscape`).
- **Shorts Safe-Zones (`TOKENS.safeZone`)**: Keep essential faces, map labels, date stamps, stat counters, and subtitles inside `top: 110`, `bottom: 150`, `left: 24`, `right: 90` (`x: 24..450`, `y: 110..810`) so YouTube Shorts / TikTok / Reels UI buttons never overlap critical visuals.
- **Crisp Vector Lines & Topographic Relief**: Clean dark ink outlines (`#1C1B18`), flat/gradient vector fills (`TOKENS.colors.*`), shaded map relief (`#map-relief`), soft `#drop-shadow`, and tight `#sticker-shadow`.
- **Smooth 30 FPS Easing + Snappy `hold: true` Comic Cuts**: Use `linear`, `easeOutCubic`, `easeInOutCubic`, or `easeOutBack` for pans/zooms/routes, `hold: true` for instant OverSimplified comic cuts, and stepped **8 FPS** (`mouthFrameIndex`) for speaking mouths.
- **Strictly Forbidden**: Children's storybook crayon fills, watercolor paper textures, `#crayon-stroke`, `bookFrame`, and 6 FPS line-boil jitter.

---

## 2. Centralized Design Tokens (`src/theme/tokens.ts`)

Always import visual constants from `TOKENS` — never hardcode hex colors, safe-zones, or font stacks:

```typescript
import { TOKENS, svgUrl } from '../theme/tokens';
```

- `TOKENS.canvas`: `{ width: 540, height: 960, viewBox: '0 0 540 960', aspectRatio: '9 / 16' }`
- `TOKENS.safeZone`: `{ top: 110, bottom: 150, right: 90, left: 24 }`
- `TOKENS.timing`: `{ fps: 30, frameDurationMs: 1000 / 30, mouthFps: 8, sampleSceneDurationSec: 24 }`
- `TOKENS.filters.ids`: `{ mapRelief: 'map-relief', dropShadow: 'drop-shadow', stickerShadow: 'sticker-shadow', censorBlur: 'censor-blur' }`
- `TOKENS.watermark`: `{ defaultPosition: 'bottom-right', defaultOpacity: 0.72, insetRight: 22, insetLeft: 24, offsetFromBottom: 118, offsetFromTop: 26, fontSize: 15, subtextFontSize: 10, ... }` (`y = 842` on `540×960`: bottom-right corner, clear of YouTube bottom HUD & below centered subtitles)
- `TOKENS.colors` (including censor accents `cartoonCrimson`, `censorBar`, `censorTape`, `censorFrost`), `TOKENS.strokes`, `TOKENS.typography`

---

## 3. Render Pipeline (`src/engine/renderer.ts`)

`evaluateAndRenderScene(scene, timeSec, options)` renders in strict back-to-front layers:
1. **Stage Base**: Solid dark slate (`TOKENS.colors.slateDeep`).
2. **Nodes Sorted by `zIndex` inside `#camera-rig`**:
   - **Backdrops (`type: 'backdrop'`)**: `wooden_barracks`, `war_room_office`, `infographic_backdrop`, `diplomatic_hall`, `battlefield`, or `solid`.
   - **Maps (`type: 'map'`)**: Delegated to `renderMapLayer()` (`src/map/mapRenderer.ts`) with Natural Earth 50m countries, `#map-relief` multiply shading, `customRegions`, `cities`, `regionLabels`, animated `arrows` + `traveler` icons, and `unitOverlays`.
   - **Characters (`type: 'character'`)**, **Props (`type: 'prop'`)**, and **Annotations (`type: 'annotation'`)** (passing `facingAngle`, `armPose`, `leftArmPose`, `rightArmPose`, `headTilt`, `expression`, and `censoredImpact`).
3. **No Character Speech/Thought Bubbles — 100% Verbatim Kinetic Yellow Subtitles Only**: **Do NOT place speech or thought text bubbles (`speechText` / `speechStyle`) above characters.** Display all spoken narration and character dialogue exclusively via the bottom-center bold italic yellow (`#FFD426`) kinetic `subtitles[]` layer (`1–3` uppercase words per beat), while driving `isSpeaking: true` (`8 FPS` `mouthFrameIndex`) on speaking characters during their exact WAV window. *(Note: `renderer.ts` retains internal `CHARACTER_SPEECH_ANCHORS` / clamped bubble support solely for backward schema compatibility.)*
   - **Mandatory Verbatim Sync Rule**: Every `SubtitleCue` in `scene.subtitles[]` **MUST 100% match the exact verbatim words being spoken in the audio at that exact moment** — split the exact spoken transcript (excluding non-verbal vocal tags like `<gasp>` / `<short pause>`) into consecutive `1–3` uppercase word chunks covering every spoken word in order. **NEVER** paraphrase, summarize into topic labels/keywords, skip spoken words, invent unvoiced words, or display subtitles during silent gaps. Time each chunk's `[startTime, endTime]` strictly within its parent WAV's measured `[clip.startTime, clip.startTime + actualWavDuration]` window (weighted by word/syllable length and punctuation/`<short pause>` beats), leaving silent gaps subtitle-free.
4. **HUD Layer (`#layer-hud`, unaffected by camera pan/zoom)**:
   - **Top-Right Date/Era Stamp (`#hud-date-stamp`)**: Uses `activeAct.dateLabel ?? scene.dateLabel` in bold condensed uppercase white with dark outline.
   - **Bottom-Center Kinetic Shorts Subtitles (`#hud-subtitles`)**: Renders verbatim word-synced `subtitles: SubtitleCue[]` (`1–3` uppercase `#FFD426` bold italic words with `easeOutBack` pop-in above `safeZone.bottom`).
   - **Optional Safe-Zone Guide (`#hud-safe-zone`)**: Toggled via `showSafeZoneOverlay: true` or `#chk-safe-zone` in Studio UI.
   - **Optional Corner Watermark (`#hud-watermark`)**: Configured via `scene.watermark?: WatermarkConfig | string | false` or `RenderSceneOptions.watermark` (`?watermark=<text>` / `--watermark "<text>"`), defaulting to `position: 'bottom-right'` at `offsetFromBottom: 118` (`540×960` — not too low, clear of YouTube bottom HUD & below centered subtitles; also supports `'bottom-left'` and `'top-left'`).

---

## 4. Continuity, Quick-Cut Blocking, Hero Proportions & Character Acting

1. **Mandatory Location-Driven Background Changes & Situation-Appropriate Backdrops**:
   - **Location-Driven Background Changes**: Whenever consecutive scenes or acts take place in different locations (e.g., castle courtyard -> dark forest, cottage interior -> village street, road -> dragon's lair, beach -> meadow, war room -> battlefield), visibly switch the active `MapNode` or `BackdropNode` (`wooden_barracks`, `war_room_office`, `infographic_backdrop`, `diplomatic_hall`, `battlefield`) using `hold: true` cuts to signal the location change.
   - **Situation-Appropriate Backdrops**: Always match the background to the situation being described — for example, when two armies are set to clash, they **MUST** be shown outdoors on a battlefield (`kind: 'battlefield'` or a regional `'map'`), **NEVER** inside a home, office, or barracks.
2. **Quick-Cut Visual Cadence (`1.5s–3.5s`), Action Blocking & Mandatory Locomotion Stop-on-Arrival**:
   - Never park a lone character statically talking for `> 3–4s`. Animate physical blocking (e.g., sprinting in from off-screen with `armPose: 'running_pump'` / `'holding_paper'`, whip-turning `facingAngle` from `'side_right'` → `'three_quarter_right'` → `'front'`, shifting `armPose` / `leftArmPose` / `rightArmPose`, and cutting cleanly via `hold: true` or `zoom: 1.5–1.95` camera punch-ins every `2–4s`).
   - **Mandatory Locomotion Stop-on-Arrival Rule**: Whenever any character or moving object finishes moving to a destination (e.g., running into frame and stopping at the center), its movement animation (`state: 'marching'`, `armPose`/`leftArmPose`/`rightArmPose`: `'running_pump'`, leg/arm stride) **MUST** stop at the exact arrival moment — or slightly (`~0.1–0.2s`) before arrival — so characters **NEVER** keep running in place after reaching their destination. Always author explicit arrival keyframes (`state: 'idle'`, `armPose: 'relaxed'`) at the arrival timestamp; in addition, `timeline.ts` (`isNodeActivelyTranslating`) provides an automatic engine safeguard that downgrades `'marching'` → `'idle'` and `'running_pump'` → `'relaxed'` once translation completes (`keyframes.length > 0`).
3. **Comedic Reaction Beats**: Include `1–2` punchy *OverSimplified*-style humor beats per Short using sudden `hold: true` reaction close-ups (`camera zoom: 1.5–1.95`), `headTilt` (`±8–14°`), expressive curved arms (`'head_scratch'`, `'facepalm'`, `'shrug'`, `'chin_think'`, `'frantic_wave'`), and comic expressions (`'deadpan_squint'`, `'squint_suspicious'`, `'skeptical'`, `'panic'`, `'awkward_sweat'`, `'facepalm_groan'`).
4. **In-Scene Object Permanence**: Never pop characters, vehicles, or envelopes out of visibility mid-beat without an exit animation or location cut.
5. **Hero Vertical Shorts Proportion Table (`540×960` Stage)**:

| Shot / Framing | Target Stage Coverage (`540×960`) | Recommended `scale` / `camera.zoom` | Visual Anchor Notes |
|---|---|---|---|
| **Single Foreground Hero (Interior)** | **`38%–48%`** of stage height (`~360–460px` tall) | `scale: 2.8–3.3` | Reaches `~3/4` height of 4-drawer filing cabinets; never dwarfed by furniture. |
| **Foreground Trio / Squad (e.g. 3 Soldiers)** | **`36%–45%`** of stage height, **`75%–88%`** of stage width | `scale: 2.5–3.0` | Spaced cleanly inside `safeZone` with `three_quarter_right` / `front` / `three_quarter_left` staging. |
| **Comedic / Dramatic Reaction Close-Up** | Face & upper torso fill **`55%–75%`** of frame | `camera: { zoom: 1.5–1.95, hold: true }` | Snap-cut punch-in on `deadpan_squint`, `panic`, `facepalm_groan`, or `shocked`. |

6. **Multi-Angle Facing, Arm Poses, `headTilt` & 8 FPS Mouth Sync**:
   - **5 `FacingAngle` values**: `'front' | 'three_quarter_right' | 'three_quarter_left' | 'side_right' | 'side_left'` (plus `flipX` canonical `+X` mirror).
   - **14 `ArmPose` values** (`armPose`, `leftArmPose`, `rightArmPose`): `'relaxed' | 'relaxed_out' | 'head_scratch' | 'chin_think' | 'hands_on_hips' | 'pointing_up' | 'pointing_forward' | 'frantic_wave' | 'holding_paper' | 'holding_rifle' | 'salute' | 'facepalm' | 'shrug' | 'running_pump'`.
   - **14 `CharacterExpression` emotions**: `'neutral' | 'angry' | 'worried' | 'determined' | 'shocked' | 'smug' | 'sad' | 'squint_suspicious' | 'deadpan_squint' | 'skeptical' | 'panic' | 'awkward_sweat' | 'excited' | 'facepalm_groan'`.
   - **Smooth `headTilt`** (degrees around neck pivot) interpolates smoothly or snaps with `hold: true`.
   - **8 FPS Mouth Sync**: Set `isSpeaking: true` on any voiced on-screen character across their exact `[startTime, startTime + duration]` window and return to `isSpeaking: false` when silent.
7. **Stylized Censored Cartoon Violence / Comedic Blur (`#censor-blur`, `censor_patch`, `censoredImpact`)**:
   - Keep historical battle, duel, musket, or cannonball mishaps punchy, funny, clearly readable in silhouette, and safe for YouTube Shorts without graphic gore:
     - **On Characters (`CharacterNode` / `NodeKeyframe`)**: Set `censoredImpact?: CensoredImpactKind` (`'none' | 'head_blur' | 'torso_blur' | 'mosaic_head'`) to apply frosted `#censor-blur` impact puffs or mosaic censor overlays directly onto `soldier`, `officer`, or `leader`.
     - **Standalone Prop (`PropKind: 'censor_patch'`)**: Place `variant: 'blur_splat' | 'mosaic_grid' | 'censored_bar'` (with optional `text`, default `'CENSORED'`) at impact coordinates or animated mid-beat via timeline `visible`/`scale`/`rotate`.
8. **Visual Faction Cohesion for Group Comparisons & Snappy Cut Pacing**:
   - Whenever staging or comparing two+ groups/factions (e.g., Romans vs. Greeks, Sparta vs. Athens, Union vs. Confederacy), maintain strict visual faction cohesion: every character in Group A must share unmistakable unifying visual characteristics (`uniformColor`, `helmetStyle`, `flagCode` emblems, shield/prop style, aligned with map `countryColors`) that contrast sharply with Group B at a glance.
   - Keep inter-clip audio gaps ultra-tight (`~0.05–0.15s`) and act-cut buffers snappy (`~0.10–0.25s` after the final spoken word) so cuts land with zero dead air.

---

## 5. Creating & Registering a New Scene

### Step 1: Author `src/scenes/<sceneName>.ts`
```typescript
import { TOKENS } from '../theme/tokens';
import type { SceneDefinition } from '../engine/schema';
import { fitCountries, findCity } from '../map';

export const MY_HISTORY_SHORT: SceneDefinition = {
  id: 'my-history-short',
  title: 'My Historical Short',
  subtitle: 'Crisp 24s vertical 9:16 explainer',
  dateLabel: 'JUNE 1944',
  durationSec: 24,
  width: TOKENS.canvas.width,   // 540
  height: TOKENS.canvas.height, // 960
  fps: TOKENS.timing.fps,       // 30
  acts: [
    {
      id: 'beat-1-hook',
      title: 'Beat 1 · Opening Hook',
      startTime: 0,
      endTime: 8,
      dateLabel: 'JUNE 6, 1944',
      caption: 'Allied forces launch Operation Overlord.',
    },
  ],
  subtitles: [
    { id: 'sub-1', startTime: 0.2, endTime: 1.6, text: 'JUNE 1944' },
  ],
  nodes: [
    {
      id: 'europe-map',
      type: 'map',
      zIndex: 5,
      x: 0,
      y: 0,
      viewport: fitCountries(['GBR', 'FRA'], 540, 960, 28),
      countryColors: {
        GBR: TOKENS.colors.britainPurple,
        FRA: TOKENS.colors.axisRed,
      },
      shadedRelief: true,
    },
  ],
  timeline: [
    {
      nodeId: 'europe-map',
      keyframes: [{ time: 0, visible: true, hold: true }],
    },
  ],
  camera: [{ time: 0, x: 0, y: 0, zoom: 1.0 }],
  audioCues: [{ time: 0.1, freq: 520, duration: 0.36, kind: 'whoosh' }],
  audioClips: [],
};
```

### Step 2: Register in `src/scenes/index.ts` and `src/ui/app.ts`
Export the scene from `src/scenes/index.ts` and add it to `SCENE_REGISTRY` in `src/ui/app.ts` so it appears in the Studio Scene Switcher and works via `?scene=my-history-short` and `studio-cli.mjs export --scene my-history-short`.

### Step 3: Verify & Preview
```bash
agy-node scripts/studio-cli.mjs typecheck
agy-node scripts/studio-cli.mjs test
agy-node scripts/studio-cli.mjs build
agy-node scripts/studio-cli.mjs dev   # http://localhost:5176/?scene=my-history-short
```

URL parameters: `?scene=<id|key>`, `?footage=<actId>`, `?t=<seconds>`, `?autoplay=1|0`, `?relief=1|0`, `?safe_zone=1|0`, `?auto_export=1`, `?resolution=1080p|720p|1080p-landscape|720p-landscape`.

---

## 6. Recommended `zIndex` Layering

| `zIndex` | Layer |
|---|---|
| `1–3` | Interior / outdoor backdrops (`wooden_barracks`, `war_room_office`, `infographic_backdrop`, `diplomatic_hall`, `battlefield`, `solid`) |
| `4–9` | World / regional `MapNode` layers (`renderMapLayer`) |
| `10–25` | Characters (`soldier`, `officer`, `leader`, `crowd_formation`) |
| `26–35` | Props (`bomber_plane`, `battleship`, `explosion_burst`, `wax_envelope`, `stamp_banner`, `stat_counter`, `censor_patch`) |
| `36–45` | Manual `AnnotationNode` overlays & callouts |
| *(Auto HUD)* | Date stamp (`#hud-date-stamp`) & Kinetic `#FFD426` subtitles (`#hud-subtitles` — all narration & character dialogue) |

---

## 7. Engineering & Parallel Execution Standards

- **Lean Parallel Production**: Author `src/scenes/<sceneName>.ts` concurrently alongside **1 `Model: "flash"` Audio+VO worker** (and optionally **1 `Model: "flash"` Assets worker**). Keep shared registries (`schema.ts`, `index.ts`, `app.ts`, `docs/*.md`) for the single post-parallel integration pass—reconciling `local SVG bounds × node.scale` against `540×960` safe-zones and plugging exact measured WAV durations and auto-generated verbatim `SubtitleCue[]` into the scene.
- **Zero-Token Lint & 1-Image Contact-Sheet QA**: Run `agy-node scripts/studio-cli.mjs lint --scene <id>`, `typecheck`, `test`, `build`, and inspect **1 single contact sheet** via `agy-node scripts/studio-cli.mjs snapshot --scene <id> --grid 3x2` (safe-zone overlay ON by default — replaces 10–16 individual screenshots!), then commit atomically via `agy-node scripts/vcs.mjs commit -m "..."`.

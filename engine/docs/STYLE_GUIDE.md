# Animated History Studio — Style Guide & Centralized Design Tokens

## 1. Core Aesthetic Rules (Crisp Vector MapLore / OverSimplified)
- **Visual Style**: Clean, bold 2D vector illustration inspired by modern animated historical YouTube Shorts (*MapLore*, *OverSimplified*). Crisp `#1C1B18` dark ink outlines, clean shaded geometric torsos, circular peach-gradient character heads, topographic shaded-relief maps (`#map-relief`), high-contrast nation colors, and bold condensed HUD overlays.
- **Strictly Forbidden**: Children's storybook crayon fills (`pat-crayon-*`), cold-press paper texture overlays, `#crayon-stroke` displacement wobble, `bookFrame` hardcover opening/closing, and 6 FPS stop-motion line-boil jitter.
- **Primary Stage & Shorts Safe-Zones (`src/theme/tokens.ts`)**:
  - Default logical canvas: **`540 × 960`** (`aspectRatio: '9 / 16'`, `viewBox: '0 0 540 960'`).
  - Export presets: `'1080p'` (`1080×1920`), `'720p'` (`720×1280`), plus horizontal `'1080p-landscape'` (`1920×1080`) and `'720p-landscape'` (`1280×720`).
  - `TOKENS.safeZone`: `{ top: 110, bottom: 150, right: 90, left: 24 }`. Keep all essential city labels, character faces, date stamps, stat counters, and kinetic subtitles inside `x: 24..450`, `y: 110..810` so YouTube Shorts / TikTok / Reels UI buttons never cover key details.
  - `TOKENS.watermark`: Optional semi-transparent `#hud-watermark` (`WatermarkConfig | string | false`), defaulting to `position: 'bottom-right'`, `offsetFromBottom: 118` (`y = 842` on `540×960`, clear of YouTube bottom HUD & below centered subtitles; also supports `'bottom-left'` and `'top-left'`).

---

## 2. Centralized Palette (`src/theme/tokens.ts`)
Always import from `TOKENS.colors` — never hardcode hex colors in scenes, maps, or assets.

- **Core Outlines & Studio Surfaces**:
  - `inkOutline`: `#1C1B18`
  - `pureBlack`: `#000000`
  - `pureWhite`: `#FFFFFF`
  - `studioWhite`: `#F8FAFC`
  - `slateDark`: `#111827`
  - `slateDeep`: `#0F172A`
  - `slatePanel`: `#1E293B`
- **Map & Geography Palette**:
  - `oceanTeal`: `#0F4C64`
  - `oceanDeep`: `#0A3648`
  - `landTan`: `#B8A88A`
  - `landOlive`: `#98A07D`
  - `borderInk`: `#1C1B18`
  - `cityDotYellow`: `#F7D23B`
  - `flightPathYellow`: `#FACC15`
  - `arrowMagenta`: `#D9388A`
- **Historical Faction & Nation Colors**:
  - `usaPink`: `#E57A9E`
  - `usaPurple`: `#8D5BA6`
  - `britainPurple`: `#7E57A4`
  - `mexicoYellow`: `#E8C547`
  - `axisRed`: `#C93A3A`
  - `ussrOrange`: `#E07A38`
  - `franceBlue`: `#3F6FB5`
  - `germanyGrey`: `#6B7280`
  - `italyGreen`: `#5B8C5A`
  - `polandCrimson`: `#DC143C`
- **Character & Uniform Palette**:
  - `skinPeach`: `#F3C6A5`
  - `skinShadow`: `#D9A27E`
  - `khakiOlive`: `#7E8458`
  - `khakiBrown`: `#8B7B56`
  - `navyUniform`: `#273A5C`
  - `polishKhaki`: `#8A845C`
  - `hairDark`: `#2B2420`
  - `hairBrown`: `#5A3E2B`
- **Backdrops & Props**:
  - `warRoomSage`: `#6E8F78`
  - `warRoomWainscot`: `#4E6B58`
  - `woodPlank`: `#8B5E3C`
  - `woodDark`: `#5C3A21`
  - `nightWindowBlue`: `#16294A`
  - `moonCream`: `#F5E6A8`
  - `chalkboardGreen`: `#264734`
  - `cabinetGrey`: `#64748B`
  - `cabinetDark`: `#475569`
  - `waxRed`: `#B91C1C`
  - `envelopeCream`: `#F4ECD8`
  - `stampRed`: `#DC2626`
  - `explosionYellow`: `#FDE047`
  - `explosionOrange`: `#F97316`
  - `explosionRed`: `#EF4444`
- **Censor & Impact Effects**:
  - `cartoonCrimson`: `#B91C1C`
  - `censorBar`: `#111827`
  - `censorTape`: `#DC2626`
  - `censorFrost`: `#F8FAFC`
- **Shorts HUD, Date Stamps & Kinetic Subtitles**:
  - `subtitleYellow`: `#FFD426`
  - `subtitleStroke`: `#000000`
  - `dateStampWhite`: `#FFFFFF`
  - `dateStampStroke`: `#111827`
  - `bubbleWhite`: `#FFFFFF`
  - `statYellow`: `#FFD426`

---

## 3. Strokes, Filters, Timing & Typography (`src/theme/tokens.ts`)
- **Strokes (`TOKENS.strokes`)**: `outlineHeavy: 3.5`, `outlineMedium: 2.5`, `outlineThin: 1.5`, `mapBorder: 1.2`, `arrowOutline: 3`, `subtitleOutline: 7`, `dateStampOutline: 5`, `dasharrayFlight: '8 6'`, `dasharrayDashed: '6 5'`, `linecap: 'round'`, `linejoin: 'round'`.
- **Filters (`TOKENS.filters.ids`)**:
  - `mapRelief` (`'map-relief'`): `<feTurbulence baseFrequency={0.035} numOctaves={4} seed={7} />` + `<feDiffuseLighting surfaceScale={2.2} azimuth={315} elevation={48} />` composited with `mix-blend-mode: multiply` over map land/faction polygons.
  - `dropShadow` (`'drop-shadow'`): Soft shadow (`dy: 4, stdDeviation: 4, floodOpacity: 0.35`) for subtitles, aircraft, and callouts.
  - `stickerShadow` (`'sticker-shadow'`): Tight shadow (`dy: 2, stdDeviation: 2, floodOpacity: 0.45`) for pill banners and HUD badges.
  - `censorBlur` (`'censor-blur'`): Gaussian blur (`stdDeviation: 6.5`, expanded bounds `-35%..170%`) for stylized YouTube-safe comedic impact splatters and character censorship overlays.
- **Timing (`TOKENS.timing`)**:
  - `fps: 30` (`frameDurationMs: 1000 / 30`) — Smooth motion with named easings (`linear`, `easeOutCubic`, `easeInOutCubic`, `easeOutBack`) plus `hold: true` for instant OverSimplified comic cuts.
  - `mouthFps: 8` — Stepped 8 FPS speaking mouth cadence (`mouthFrameIndex`) while `isSpeaking: true`.
  - `sampleSceneDurationSec: 24` — Standard vertical Short showcase target (`20–55s` range).
- **Typography (`TOKENS.typography`)**:
  - `fontFamilyDisplay`: `'"Impact", "Arial Narrow", "Roboto Condensed", "Segoe UI", sans-serif'`
  - `fontFamilyBody`: `'"Inter", "Segoe UI", "Helvetica Neue", Arial, sans-serif'`
  - `fontFamilyMono`: `'"JetBrains Mono", "Consolas", "Courier New", monospace'`
  - `sizeDateStamp: 24`, `sizeSubtitle: 42`, `sizeCityLabel: 13`, `sizeRegionLabel: 18`, `sizeBubble: 16`, `sizeStatCounter: 64`.
- **Watermark (`TOKENS.watermark`)**:
  - `defaultPosition: 'bottom-right'`, `defaultOpacity: 0.72`, `insetRight: 22`, `insetLeft: 24`, `offsetFromBottom: 118` (`y = 842` on `540×960`), `offsetFromTop: 26`, `fontSize: 15`, `subtextFontSize: 10`, `paddingX: 11`, `paddingY: 6`, `borderRadius: 7`, `badgeFill: '#0F172A'`, `badgeFillOpacity: 0.58`, `borderColor: '#FFFFFF'`, `borderOpacity: 0.24`.

---

## 4. Continuity, Action Blocking, Comedic Beats & Hero Proportions
- **Location-Driven Background Changes & Situation-Appropriate Backdrops**: Switch between `map` layers and scene-appropriate backdrops (`wooden_barracks`, `war_room_office`, `infographic_backdrop`, `diplomatic_hall`, `battlefield`) whenever consecutive scenes or acts take place in different locations (`hold: true` for instant comic cuts). Always match the backdrop to the situation — e.g., when two armies clash, render them outdoors on `kind: 'battlefield'` or a regional `'map'`, never inside a home, office, or barracks.
- **Locomotion Stop-on-Arrival**: Whenever a character finishes translating to a destination, stop `state: 'marching'` / `'running_pump'` at the exact arrival moment (or `~0.1–0.2s` before arrival) via explicit `'idle'` / `'relaxed'` keyframes (reinforced by `timeline.ts`'s `isNodeActivelyTranslating` safeguard).
- **Action Blocking & `1.5s–3.5s` Quick-Cut Cadence**: Never park a character motionless for `> 3–4s`; use physical runs/entrances, `facingAngle` turns (`front`, `three_quarter_right`, `three_quarter_left`, `side_right`, `side_left`), curved Bezier `armPose` shifts (14 poses), `headTilt`, and `1–2` comedic *OverSimplified* reaction close-ups (`deadpan_squint`, `squint_suspicious`, `panic`, `skeptical`, `facepalm_groan`, `head_scratch`, `shrug`) per Short.
- **Stylized Censored Cartoon Violence / Comedic Blur**: Keep battle/duel/cannonball/musket mishaps clearly readable in silhouette, funny, and YouTube-safe without graphic gore using `censor_patch` (`'blur_splat' | 'mosaic_grid' | 'censored_bar'`) and `CharacterNode.censoredImpact` (`'head_blur' | 'torso_blur' | 'mosaic_head'`) with `#censor-blur`.
- **Accurate World Maps**: Always render real geography from `src/map/` (`worldCountries`, `worldCities`, `HISTORICAL_CITIES_SUPPLEMENT`, `customRegions` in `[lat, lon][]`) rather than hand-drawing approximate country shapes.
- **8 FPS Speaking Mouth Sync**: Animate `isSpeaking` + `mouthFrameIndex` for every on-screen speaking character across all 5 `facingAngle` views and 14 expressions during their exact voiceover window and close the mouth when silent.
- **Canonical `+X` Facing & Kinetic Subtitles Only (No Speech Bubbles)**: Characters face right (`+X`) at `flipX: false` and left (`-X`) at `flipX: true`. **Do NOT place speech or thought text bubbles above characters** — deliver all spoken narration and character dialogue exclusively via bottom-center bold italic yellow (`#FFD426`) kinetic `subtitles[]` (`1–3` uppercase words per beat), paired with `8 FPS` speaking mouth animation (`isSpeaking: true`).
- **Hero Vertical Shorts Proportion Baseline (`540×960`)**:
  - **Single Foreground Hero (Interior)**: `38%–48%` of stage height (`~360–460px` tall; `scale: 2.8–3.3`), reaching `~3/4` height of 4-drawer filing cabinets placed along the side wall.
  - **Foreground Trio / Squad**: `36%–45%` of stage height (`scale: 2.5–3.0`) spanning `75%–88%` of stage width.
  - **Comedic / Dramatic Reaction Close-Up**: Face & upper torso fill `55%–75%` of the frame (`camera zoom: 1.5–1.95, hold: true`).

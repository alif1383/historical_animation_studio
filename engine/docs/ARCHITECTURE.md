# Animated History Studio Engine — Architecture (`docs/ARCHITECTURE.md`)

## 1. Overview
The **Animated History Studio Engine** is a 100% standalone, declarative 2D vector historical Shorts rendering, mapping, audio synthesis, and MP4 export engine written in strict TypeScript and pure SVG/HTML5. It targets **vertical 9:16 Shorts (`540 × 960` logical viewBox; `1080×1920` / `720×1280` export, plus optional `1080p-landscape` / `720p-landscape` 16:9 presets)** in a crisp **MapLore / OverSimplified** historical aesthetic with smooth **30 FPS** motion, snappy `hold: true` comic cuts, stepped **8 FPS** speaking mouths, top-right Date/Era stamps, bottom-center kinetic yellow subtitles, and bundled Public Domain **Natural Earth 50m** world geography.

---

## 2. Directory Structure & Modules

### `src/theme/`
- `src/theme/tokens.ts` — Centralized `TOKENS` (`canvas` `540×960` `9 / 16`, `safeZone` `{ top: 110, bottom: 150, right: 90, left: 24 }`, `watermark` `{ defaultPosition: 'bottom-right', defaultOpacity: 0.72, insetRight: 22, insetLeft: 24, offsetFromBottom: 118, offsetFromTop: 26, fontSize: 15, subtextFontSize: 10, paddingX: 11, paddingY: 6, borderRadius: 7, badgeFill: '#0F172A', badgeFillOpacity: 0.58, borderColor: '#FFFFFF', borderOpacity: 0.24 }`, `colors` for map/factions/uniforms/backdrops/censor-effects/subtitles, `strokes`, `timing` `30 FPS` + `8 FPS` mouth, `filters.ids` `'map-relief' | 'drop-shadow' | 'sticker-shadow' | 'censor-blur'`, `typography`) and `svgUrl()`.

### `src/engine/`
- `src/engine/schema.ts` — Full TypeScript schema: `EasingKind`, `BaseSceneNode`, `MapViewport`, `MapCityMarker`, `MapRegionLabel`, `MapTravelerKind`, `MapArrowStyle`, `MapArrow`, `MapCustomRegion`, `MapOverlayKind`, `MapUnitOverlay`, `MapNode`, `BackdropKind` (`'wooden_barracks' | 'war_room_office' | 'infographic_backdrop' | 'diplomatic_hall' | 'battlefield' | 'solid'`), `BackdropNode`, `CharacterKind`, `CharacterState`, `FacingAngle` (5 angles), `ArmPose` (14 curved poses), `CharacterExpression` (14 emotions), `CensoredImpactKind`, `CensorPatchVariant`, `HelmetStyle`, `CharacterNode` (`facingAngle`, `armPose`, `leftArmPose`, `rightArmPose`, `headTilt`, `censoredImpact`), `PropKind` (including `'censor_patch'`), `PropNode`, `BubbleStyle`, `BubbleTailDirection`, `AnnotationNode`, `SceneNode`, `NodeKeyframe`, `TimelineTrack`, `CameraKeyframe`, `SubtitleCue`, `StoryAct`, `AudioCueKind`, `AudioNoteCue`, `AudioClipCue`, `WatermarkPosition`, `WatermarkConfig`, `SceneDefinition` (with `watermark?: WatermarkConfig | string | false`).
- `src/engine/svgUtils.ts` — Pure SVG string builders (`svgAttrs`, `svgEl`, `inkStrokeAttrs`, `inkPath`, `svgTransform`, `round2`, `clamp01`, `escapeXml`). Note: `svgAttrs()` XML-escapes `&`, `<`, `>`, and `"` across all attributes so strings like `dateLabel: '1839 · TEXAS & MEXICO'` pass strict `image/svg+xml` MP4 rasterization cleanly.
- `src/engine/filters.ts` — `renderEngineDefs()` emitting `#map-relief` (`<feTurbulence>` + `<feDiffuseLighting azimuth="315" elevation="48">`), `#drop-shadow`, `#sticker-shadow`, and `#censor-blur` (`<feGaussianBlur stdDeviation="6.5">` for stylized YouTube-safe censorship) with zero crayon/paper filters.
- `src/engine/clock.ts` — Smooth 30 FPS clock + 8 FPS mouth cadence (`evaluateClock`, `applyEasing`, `oscillate`, `isBlinkFrame`, `loopProgress`).
- `src/engine/timeline.ts` — Keyframe & scene evaluator (`evaluateSceneAtTime`, `evaluateActiveAct`, `evaluateActiveSubtitles`, `evaluateCameraTrack`, `interpolateKeyframes`, `isNodeActivelyTranslating`) supporting eased interpolation (`linear`, `easeOutCubic`, `easeInOutCubic`, `easeOutBack`), interpolated `headTilt`, `hold: true` cuts, `facingAngle`/`armPose`/`leftArmPose`/`rightArmPose`/`censoredImpact` forwarding, automatic stop-on-arrival downgrading (`'marching'` → `'idle'`, `'running_pump'` → `'relaxed'` when character translation completes), per-arrow `arrowProgressById`, and `centerLat`/`centerLon`/`zoom` overrides.
- `src/engine/renderer.ts` — `evaluateAndRenderScene(scene, timeSec, options?)` & `renderSceneToSvg(scene, timeSec, options?)` (`RenderSceneOptions: { enableMapRelief?: boolean; showSafeZoneOverlay?: boolean; watermark?: WatermarkConfig | string | false }`, `resolveWatermarkConfig`, `renderWatermarkHud`) compositing Backdrops → Map (`renderMapLayer`) → Characters (with `censoredImpact`) / Props / Annotations → HUD (`#hud-date-stamp`, bottom-center kinetic `#FFD426` `#hud-subtitles` for all narration & dialogue, optional `#hud-watermark` defaulting to `bottom-right` at `offsetFromBottom: 118`, optional `#hud-safe-zone`), plus legacy `speechText` bubble compatibility if explicitly supplied.
- `src/engine/videoExporter.ts` — `VIDEO_RESOLUTION_PRESETS` (`1080p` `1080×1920`, `720p` `720×1280`, `1080p-landscape` `1920×1080`, `720p-landscape` `1280×720`), `exportSceneToVideo()` (defaulting to judder-free `TOKENS.timing.defaultExportSpeed = 1.25x` with pitch-preserved WSOLA audio), `buildVideoFilename()`, `selectSupportedVideoMimeType()`, `prepareSvgForExportCanvas()`, `rasterizeSvgToCanvas()`, `patchMp4Duration()`. Uses `WebCodecs` + `vendor/mp4-muxer` (`fastStart: 'in-memory'`) with `MediaRecorder` fallback and `HistorySoundEngine.renderOfflineAudio()` mixing.

### `src/map/` (Documented in `docs/MAP_CATALOG.md`)
- `src/map/data/worldCountries.ts` — `WORLD_COUNTRIES` (`242` Natural Earth 50m countries) & `COUNTRY_BY_ISO3` in Web Mercator (`4096×4096`).
- `src/map/data/worldCities.ts` — `WORLD_CITIES` (`1,265` populated places) + `HISTORICAL_CITIES_SUPPLEMENT` (`29` key historical cities/capitals).
- `src/map/projection.ts` — `MAP_WORLD_SIZE`, `MAP_MIN_LAT`, `MAP_MAX_LAT`, `latLonToMap`, `mapToLatLon`, `computeViewportTransform`, `fitCountries`, `buildGreatCircleOrArcPath`, `samplePathPointAndAngle`, `slicePointsByProgress`, `worldToStage`, `resolveCountryRecord`.
- `src/map/mapRenderer.ts` — `renderMapLayer()` (`<g>` for `renderer.ts`) and `renderMapSvg()` (standalone `<svg>` for Atlas Explorer/tests): deep teal ocean, country fills, `customRegions`, `#map-relief` multiply land mask, crisp borders, yellow city dots + labels, region labels, animated solid/dashed/flight arrows with auto-orienting `traveler` glyphs (`bomber_plane`, `battleship`, `troop_column`), and `unitOverlays`.
- `src/map/index.ts` — Barrel exporting projection, rendering, data, plus `findCountry`, `findCity`, `getCitiesByCountry`, `listAllCountries`, `searchCountries`, `searchCities`.

### `src/assets/`
- `src/assets/flags.ts` — `FLAG_CODES` (`41` national & historical flags), `normalizeFlagCode`, `renderFlag` (`rect` | `circle` | `shield`), `renderWallFlagpole`.
- `src/assets/characters/` — `renderCharacter()`, `CHARACTER_SPEECH_ANCHORS`, `getCharacterSpeechAnchor()`, `renderCensoredImpactOverlay()`, `renderSpeechBubble()`, `renderAnnotation()`, multi-angle torso/head/curved-Bezier-arm/14-expression/8-FPS-mouth/censor-overlay helpers (`shared.ts`), plus `historicalSoldier.ts` (`soldier`, multi-angle 3-soldier staging & crossed rifles), `historicalOfficer.ts` (`officer`, tailored tunic & lapel pin), `historicalLeader.ts` (`leader`), `crowdFormation.ts` (`crowd_formation`).
- `src/assets/backdrops/` — `renderBackdrop()` + `woodenBarracks.ts`, `warRoomOffice.ts` (right-wall paired filing cabinets + upper-left Morse chalkboard), `infographicBackdrop.ts`, `diplomaticHall.ts`, `battlefield.ts` (`renderBattlefield` outdoor terrain, sky/dusk `showMoon`, horizon hills/smoke plumes, dirt battleground road, flagpole & signpost).
- `src/assets/props/` — `renderProp()` + `bomberPlane.ts`, `battleship.ts`, `explosionBurst.ts`, `waxEnvelope.ts`, `stampBanner.ts`, `statCounter.ts`, `censorPatch.ts` (`renderCensorPatch`).
- `src/assets/index.ts` — Top-level asset barrel.

### `src/audio/` (Documented in `docs/AUDIO_CATALOG.md` & `docs/VOICE_CATALOG.md`)
- `src/audio/voices.ts` — `VOICE_CATALOG` (`30` Gemini TTS voices), `CHARACTER_VOICE_PRESETS` / `CHARACTER_VOICE_PRESET_CATALOG` (`34` historical character/narrator presets), `filterVoiceCatalog()`.
- `src/audio/sfx/` — `types.ts`, `shared.ts`, `index.ts` (`PROCEDURAL_SFX_MODULES`, `PROCEDURAL_SFX_REGISTRY`, `AUDIO_CLIP_CATALOG`), and `12` standalone modular SFX files (`whoosh.ts`, `stampSlam.ts`, `pop.ts`, `morseBeep.ts`, `planePropeller.ts`, `artilleryBoom.ts`, `drumRoll.ts`, `marchSnare.ts`, `paperRustle.ts`, `typewriterTick.ts`, `tensionPulse.ts`, `victoryBrass.ts`).
- `src/audio/timeStretch.ts` — Pure-TS pitch-preserving WSOLA (`timeStretchPcm`, `normalizePlaybackSpeed`) keeping original vocal pitch intact when exporting at `1.25x` (or custom `--speed`).
- `src/audio/soundEngine.ts` — `HistorySoundEngine` (`triggerCuesForFrame`, `triggerClipsForFrame`, `syncClipsAtTime`, `preloadClips`, `renderOfflineAudio` with pitch-preserved `playbackRate`, `createRecordingStream`, `stopRecordingStream`, `resumeContext`, `stopAllClips`).

### `src/scenes/` & `src/ui/`
- `src/scenes/zimmermannTelegram.ts` — `ZIMMERMANN_TELEGRAM_SCENE` (`id: 'zimmermann-telegram'`, `31.6s`, `540×960`: US-Mexico border map → London War Room with 8 FPS British officer voiceover → Transatlantic `WAR!` + Gemini TTS narration & dynamic 3-section BGM).
- `src/scenes/warsawAirlift1944.ts` — `WARSAW_AIRLIFT_1944_SCENE` (`id: 'warsaw-airlift-1944'`, `34.8s`, `540×960`: Polish barracks with 8 FPS resistance fighter voiceover → `28,000`/`40,000` infographic → August 1944 Europe airlift + Gemini TTS narration & dynamic 3-section BGM).
- `src/scenes/index.ts` — Exports showcase scenes & `SHOWCASE_SCENES`.
- `src/ui/app.ts` & `src/main.ts` — Dark-slate vertical 9:16 Studio UI (`mountHistoryStudio`), `SCENE_REGISTRY`, `getUniqueRegisteredScenes`, `getSwitcherScenes`, `parseStudioUrlParams`, `ASSET_CATALOG_ITEMS`, `renderAssetPreviewSvg`, Shorts Safe-Zone toggle (`#chk-safe-zone`), `#map-relief` toggle (`#chk-map-relief`), `?watermark=<text>` URL param & watermark toolbar input, Timeline Scrubber, Live Node Telemetry, 1080p/720p Vertical + Landscape MP4 Export (`document.body.dataset.exportState`), and interactive **World Atlas Explorer** (`#tab-atlas`).

### `scripts/`, `vendor/`, `public/`, `exports/`, `docs/`, `tests/`
- `scripts/studio-cli.mjs` — Zero-dependency CLI (`context` compact JSON catalog/schema lookup, `lint` deterministic scene/subtitle/WAV/XML/stop-on-arrival linter, `snapshot` single-PNG multi-frame contact-sheet QA with safe-zone overlay, `typecheck`, `test`, `build`, `dev` on port `5176` with `POST /__studio/save-export`, `POST /__studio/save-snapshot` & `POST /__studio/generate-speech`, `export` headless MP4 supporting `--watermark "<text>"` with ephemeral port `0` & `fs.mkdtempSync` per-process temp profiles for parallel multi-video export safety, `upload` one-shot Shorts exporter + uploader, `youtube` OAuth/inspect/upload router).
- `scripts/youtube_upload.mjs` — Standalone zero-dependency YouTube Data API v3 chunked resumable uploader (`check-auth`, `set-client`, `login` loopback + PKCE `S256`, `logout`, `inspect` pure-JS ISO BMFF MP4 validator, `upload`), storing credentials/tokens privately in `~/.gemini/config/animated_history_studio/youtube-auth.json` (mirrored to `skills/history-youtube-upload/scripts/youtube_upload.mjs`).
- `scripts/ts-loader-hooks.mjs` — On-the-fly `.ts` loader hooks for `agy-node`.
- `scripts/vcs.mjs` — Unified native `git` / `vendor/isomorphic-git` CLI (`check`, `init`, `status`, `add`, `commit`, `log`).
- `scripts/generate_audio.mjs` — Zero-dependency Gemini TTS + WAV SFX CLI (`tts`, `dialogue`, `voice-design`, `voices`, `set-key`, `check-key`, `sfx`, `tone`, `info`) with deterministic `buildVerbatimSubtitleCues()` (`--subtitles` / `--json`), atomic config writes, and jittered exponential backoff retries on transient HTTP `429`/`500`/`502`/`503`/`504` errors (mirrored to `skills/history-voiceover/scripts/` & `skills/history-audio/scripts/`).
- `<plugin-root>/scripts/ensure_engine.mjs` — Standalone workspace resolver, isolated per-video slot scaffolder (`--slot <slug>`) using deletion-safe same-volume `vendor/` file hardlinks (with cross-volume copy fallback), deterministic non-destructive multi-slot collector (`--collect-from <slotDir>` returning `copied[]`, `shared_files_to_wire[]`, and `conflicts[]`), and plugin asset promoter (`--promote-from <workspace>`).
- `scripts/build_world_map_data.mjs` — Natural Earth 50m downloader/generator for `worldCountries.ts` & `worldCities.ts`.
- `scripts/sfx/` — Standalone pure-JS `.wav` generators (`historyTensionBgm.mjs`, `wartimeMarchBgm.mjs`, `telegraphDispatch.mjs`, `bomberSquadron.mjs`, `artilleryImpact.mjs`, `zimmermannTelegramBgm.mjs`, `warsawAirliftBgm.mjs`, `shared.mjs`, `index.mjs`) outputting to `public/audio/` alongside the 8 bundled Gemini TTS voiceover WAVs.
- `vendor/` — Pure-JS bundled `typescript`, `mp4-muxer`, `vitest-shim`, `isomorphic-git`, and `node-shim.d.ts`.
- `docs/` — `ARCHITECTURE.md`, `STYLE_GUIDE.md`, `MAP_CATALOG.md`, `AUDIO_CATALOG.md`, `VOICE_CATALOG.md`, `PLANS.md`.
- `tests/` — Vitest-shim unit & integration test suites (`studio-cli.mjs test`).

---

## 3. Standalone CLI & Dev Server Endpoints

- **Compact Context Catalog**: `agy-node scripts/studio-cli.mjs context [--theme <tag>] --json`
- **Scene Linter**: `agy-node scripts/studio-cli.mjs lint --scene <id> [--all] [--json]`
- **Visual Contact-Sheet Snapshot**: `agy-node scripts/studio-cli.mjs snapshot --scene <id> --grid 3x2`
- **Typecheck**: `agy-node scripts/studio-cli.mjs typecheck`
- **Tests**: `agy-node scripts/studio-cli.mjs test`
- **Build**: `agy-node scripts/studio-cli.mjs build`
- **Headless MP4 Export**: `agy-node scripts/studio-cli.mjs export --scene zimmermann-telegram --resolution 1080p`
- **YouTube Shorts Upload**: `agy-node scripts/studio-cli.mjs youtube check-auth` / `login` / `inspect <mp4>` and `agy-node scripts/studio-cli.mjs upload --scene zimmermann-telegram --resolution 1080p --privacy private` (see `skills/history-youtube-upload/SKILL.md`)
- **Dev Server**: `agy-node scripts/studio-cli.mjs dev` → `http://localhost:5176`
  - `POST /__studio/save-export?filename=<name>.mp4` → writes to `exports/`
  - `GET /__studio/snapshot-page` & `POST /__studio/save-snapshot` → renders multi-frame contact-sheet PNGs
  - `POST /__studio/generate-speech` → runs `scripts/generate_audio.mjs` into `public/audio/`
- **VCS**: `agy-node scripts/vcs.mjs check` / `init` / `status` / `commit -m "..."` / `log`
- **Multi-Video Isolated Slots & Collection**: `agy-node "<plugin-root>/scripts/ensure_engine.mjs" --workspace "<main>" --slot "<slug>" --json` and `agy-node "<plugin-root>/scripts/ensure_engine.mjs" --workspace "<main>" --collect-from "<slot1>" --collect-from "<slot2>" --json`

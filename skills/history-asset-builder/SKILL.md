---
name: history-asset-builder
description: "Workflow and technical reference for building crisp 2D vector MapLore / OverSimplified-style historical characters, flags, backdrops, and props (including photo-modeled historical figures via analyze_reference_photo.mjs) for Animated History Studio."
---

# Historical Vector Asset Builder Skill

This skill is the authoritative workflow for designing, photo-modeling, rigging, and registering **crisp 2D vector historical assets** in `<workspace>/src/assets/` for **Animated History Studio**.

> [!IMPORTANT]
> - **Crisp Vector MapLore / OverSimplified Aesthetic**: Use clean solid/gradient fills (`TOKENS.colors.*`), crisp dark ink outlines (`TOKENS.colors.inkOutline` = `#1C1B18`), rectangular shaded torsos, circular peach-gradient heads, and stick limbs. **NEVER** use crayon fill patterns, watercolor paper grain, `#crayon-stroke`, or 6 FPS stop-motion line-boil.
> - **Reference Photo Analysis**: When the user provides a historical portrait, uniform photo, or reference image, run `analyze_reference_photo.mjs` first to map dominant colors to `TOKENS.colors.*`.

---

## Step 1: Visual Inspection & Historical Palette Mapping

### 1a. Visually Inspect Any Reference Image
Use `read_file` to inspect the reference image and identify:
- Headgear / helmet style (`brodie`, `stahlhelm`, `polish_wz31`, `campaign`, `peaked_cap`, `top_hat`, `crown`, `none`)
- Uniform / coat / suit silhouette, tie, sash, medals, or nation flag insignia
- Facial details: hair style (`side_part`, `slick`, `bald`, `short`), mustache, round glasses, expression (`neutral`, `angry`, `worried`, `determined`, `shocked`, `smug`, `sad`)
- Held items or vehicle/prop silhouettes (telegram, pointer, rifle, bomber, battleship, wax envelope)

### 1b. Run the Automated Color Analysis Script (`agy-node`)
Extract RGB clusters and map them automatically to `TOKENS.colors.*`:

```bash
agy-node "<plugin-root>/skills/history-asset-builder/scripts/analyze_reference_photo.mjs" "<path_to_photo>"
```

The script decodes PNG/BMP/image headers with zero external dependencies and outputs top/middle/bottom/overall color clusters mapped to the closest `TOKENS.colors` historical palette token (`khakiOlive`, `navyUniform`, `polishKhaki`, `usaPink`, `britainPurple`, `axisRed`, `warRoomSage`, `woodPlank`, etc.).

---

## Step 2: Built-In Asset Primitives & Helpers

Before authoring a new custom asset, check whether an existing parameterized rig or prop already covers it:

### 2.1 Flags (`src/assets/flags.ts` — 41 National & Historical Flags)
- `FLAG_CODES` (`41` codes): `USA`, `GBR`, `POL`, `DEU`, `DEU_IMP`, `FRA`, `ITA`, `RUS`, `USSR`, `MEX`, `JPN`, `CHN`, `ESP`, `SWE`, `NOR`, `AUT`, `AUT_HUN`, `TUR`, `OTT`, `GRC`, `CAN`, `BRA`, `IND`, `UKR`, `EGY`, `ISR`, `KOR`, `VNM`, `AUS`, `NZL`, `NLD`, `BEL`, `CHE`, `PRT`, `FIN`, `DNK`, `IRL`, `ARG`, `HUN`, `ROU`, `CZE`.
- `normalizeFlagCode(code)` resolves aliases (`'US'` → `'USA'`, `'Britain'`/`'UK'` → `'GBR'`, `'Soviet Union'` → `'USSR'`, `'Prussia'` → `'DEU_IMP'`, `'Austria-Hungary'` → `'AUT_HUN'`, `'Ottoman'` → `'OTT'`).
- `renderFlag(code, options?: FlagRenderOptions)` supports `'rect'`, `'circle'` (lapel pins / roundels), and `'shield'` (helmet & shoulder patches).
- `renderWallFlagpole(code, options?: WallFlagpoleOptions)` renders an angled brass-finial wall pole flag for war rooms and treaty halls.

### 2.2 Characters (`src/assets/characters/` — 4 Parameterized Multi-Angle Rigs)
| `CharacterKind` | File | Key Options & Features |
|---|---|---|
| `'soldier'` | `historicalSoldier.ts` | Configurable `uniformColor`, `helmetStyle` (`brodie`, `stahlhelm`, `polish_wz31`, `campaign`, `none`), side-shifted helmet & shoulder `flagCode` patches, angled crossed rifles, `squadCount` (`1..3` with distinct multi-angle staging `'three_quarter_right'` / `'front'` / `'three_quarter_left'`), `facingAngle`, `armPose`/`leftArmPose`/`rightArmPose`, `headTilt`. |
| `'officer'` | `historicalOfficer.ts` | Tailored tunic/suit with lapel collar, breast pockets, buttons, `tieColor`, lapel `flagCode` pin, `glasses`, `mustache`, `hairStyle`, `hairColor`, `facingAngle` (5 angles), curved Bezier `armPose`/`leftArmPose`/`rightArmPose` (14 poses), `headTilt`, optional telegram (`holding_paper`) or pointer (`pointing`). |
| `'leader'` | `historicalLeader.ts` | `peaked_cap`, `top_hat`, `crown`, or hair; frock coat/uniform; ceremonial sash & medals; `facingAngle`, `armPose`/`leftArmPose`/`rightArmPose`, `headTilt`. |
| `'crowd_formation'` | `crowdFormation.ts` | Perspective rows of soldiers (`squadCount`) plus optional tiny `comparisonSoldier` with ground shadow for troop-scale infographics (e.g., `28,000` vs `40,000`). |

**Shared Character Primitives (`src/assets/characters/shared.ts`)**:
- `renderOverSimplifiedTorso(...)` — Crisp shaded rectangular torso with dark `#1C1B18` outline and multi-angle collar/button/pocket/pin perspective offsets (`facingAngle`).
- `renderOverSimplifiedHead(...)` — Circular peach gradient head (`skinPeach` → `skinShadow`) rotating around neck pivot (`headTilt`), 5-angle facial perspective (`front`, `three_quarter_right`, `three_quarter_left`, `side_right`, `side_left`), blinking eyes (`isBlinkFrame` at 30 FPS), **14 vivid expressions** (brows, eye shapes, pupils, comic sweatdrops, mouths including `squint_suspicious`, `deadpan_squint`, `skeptical`, `panic`, `awkward_sweat`, `excited`, `facepalm_groan`), and stepped **8 FPS speaking mouth** (`resolveMouthFrameIndex` + `isSpeaking`).
- `renderStickArms(...)` — Expressive curved quadratic/cubic Bezier arm paths supporting **14 `ArmPose` values** (`relaxed`, `relaxed_out`, `head_scratch`, `chin_think`, `hands_on_hips`, `pointing_up`, `pointing_forward`, `frantic_wave`, `holding_paper`, `holding_rifle`, `salute`, `facepalm`, `shrug`, `running_pump`) with independent `leftArmPose` / `rightArmPose` overrides.
- `renderCensoredImpactOverlay(kind, opts?: CensoredImpactOverlayOptions)` — Applies stylized YouTube-safe `#censor-blur` impact puffs or mosaic censor tiles onto character head or torso (`'none' | 'head_blur' | 'torso_blur' | 'mosaic_head'`) across `soldier`, `officer`, and `leader`.
- `renderSpeechBubble(opts: SpeechBubbleOptions)` & `renderAnnotation(node: Partial<AnnotationNode>)` — Legacy/optional annotation helper (note: **do NOT** place speech or thought bubbles above characters in historical Shorts; all dialogue renders via kinetic `#FFD426` `subtitles[]`).

### 2.3 Backdrops (`src/assets/backdrops/` — 540×960 Vector Stages)
| `BackdropKind` | File | Description |
|---|---|---|
| `'wooden_barracks'` | `woodenBarracks.ts` | A-frame wooden planks, floor grid, and small dark-blue night window with optional crescent moon (`showMoon`). |
| `'war_room_office'` | `warRoomOffice.ts` | Sage-green wall with wainscoting, wooden floorboards, twin 4-drawer grey filing cabinets grouped side-by-side on the right wall, upper-left Morse-code chalkboard (`wallLabel`), hanging wax envelopes (`showEnvelopes`), and far-right wall flag (`wallFlagCode`), keeping generous foreground room for hero-scale characters. |
| `'infographic_backdrop'` | `infographicBackdrop.ts` | Crisp white/studio graphic stage for troop counts, scale comparisons, and stat callouts. |
| `'diplomatic_hall'` | `diplomaticHall.ts` | Wood-paneled treaty room with framed map, treaty table, and optional wall flag (`wallFlagCode`). |
| `'solid'` | `backdrops/index.ts` | Clean full-stage color fill (`primaryColor`). |

### 2.4 Props (`src/assets/props/` — 7 Historical Props)
| `PropKind` | File | Key Options & Description |
|---|---|---|
| `'bomber_plane'` | `bomberPlane.ts` | Top-down twin-engine bomber (`variant: 'allied' | 'axis'`, `flagCode` roundels, orientable via `rotate`). |
| `'battleship'` | `battleship.ts` | Top-down naval warship (`variant`, `color`, `flagCode`). |
| `'explosion_burst'` | `explosionBurst.ts` | Comic yellow/orange/red jagged starburst with dark `#1C1B18` outline. |
| `'wax_envelope'` | `waxEnvelope.ts` | Cream dispatch envelope with crimson wax seal (`waxRed`). |
| `'stamp_banner'` | `stampBanner.ts` | Supports `'red_stamp'` (tilted red outline box e.g. `'WAR!'`) and `'white_pill'` (tilted white pill with crisp dark outline/shadow e.g. `'LEFT WEEKS AGO'`). |
| `'stat_counter'` | `statCounter.ts` | Large bold yellow (`statYellow` `#FFD426`) outlined counter (e.g., `'28,000'`, `'40,000'`) with thick black outline and drop shadow. |
| `'censor_patch'` | `censorPatch.ts` | Stylized YouTube-safe cartoon censor overlay (`variant: 'blur_splat' | 'mosaic_grid' | 'censored_bar'`, optional `color` & `text` default `'CENSORED'`, uses `#censor-blur` + `cartoonCrimson` / `censorBar` / `censorTape` / `censorFrost`). |

---

## Step 3: Rigging Standards for New Custom Assets

When adding a new custom character, backdrop, or prop:
1. **SVG Utility Builders (`src/engine/svgUtils.ts`)**:
   - Use `svgEl(tag, attrs, children)`, `inkPath(d, fill, options)`, `inkStrokeAttrs(options)`, and `svgTransform(opts)`.
   - Never use `crayonPath` or `#crayon-stroke` (they do not exist in this engine).
2. **Mandatory Multi-Angle Character Modeling (`facingAngle`) & `+X` Canonical Facing**:
   - Support all 5 `FacingAngle` perspectives (`'front'`, `'three_quarter_right'`, `'three_quarter_left'`, `'side_right'`, `'side_left'`) by shifting eyes, brows, glasses, mustache, mouth, hair volume, helmet patches, and torso lapel/button details cleanly—plus `flipX: false` facing **RIGHT (`+X`)** and `flipX: true` mirroring **LEFT (`-X`)**.
3. **Expressive Curved Bezier Arm Poses & Vivid Facial Emotions**:
   - Never draw only plain straight up/down sticks. Model arms as expressive curved quadratic/cubic Bezier paths supporting `armPose`, `leftArmPose`, and `rightArmPose` across all 14 poses (`relaxed`, `relaxed_out`, `head_scratch`, `chin_think`, `hands_on_hips`, `pointing_up`, `pointing_forward`, `frantic_wave`, `holding_paper`, `holding_rifle`, `salute`, `facepalm`, `shrug`, `running_pump`).
   - Implement expressive eyebrows, eye shapes, pupils, comic sweatdrops, neck-pivot `headTilt`, and mouth shapes across all 14 `CharacterExpression` emotions (`neutral`..`facepalm_groan`).
4. **Stepped 8 FPS Speaking Mouth Sync**:
   - Any speaking character rig MUST accept `isSpeaking?: boolean` and `mouthFrameIndex?: number`, cycling closed/half-open/open mouth shapes across `mouthFrameIndex` (`8 FPS`) while `isSpeaking` is true (or `state === 'talking'`), across all 5 `facingAngle` views and all 14 expressions, resting closed when silent.
5. **Head-Top Anchor Compatibility (`CHARACTER_SPEECH_ANCHORS`) — No Overhead Bubbles in Scenes**:
   - Register every `CharacterKind` in `CHARACTER_SPEECH_ANCHORS` (`src/assets/characters/index.ts`) and `getCharacterSpeechAnchor(...)` for type/schema completeness, **but do NOT place speech or thought bubbles above characters in scenes** — display all narration and character dialogue exclusively in bottom-center kinetic `#FFD426` `subtitles[]` alongside `isSpeaking` (`8 FPS` mouth sync).
6. **Hero-Scale Proportions on `540×960`**:
   - Design characters around ground-feet origin `(0, 0)` spanning `~130–145px` local height so foreground heroes render at **`38%–48%` of stage height (`~360–460px` tall at `scale: 2.8–3.3`)**, reaching ~3/4 the height of 4-drawer filing cabinets, and foreground 3-soldier squads render at `36%–45%` height (`scale: 2.5–3.0`) spanning `75%–88%` of stage width. Keep desks waist-high and cabinets placed cleanly along side/rear walls so foreground actors stay unobstructed.
7. **Visual Faction Cohesion for Group Comparisons**:
   - Whenever building or styling characters, squads, or crowd formations for two+ competing groups/factions (e.g., Romans vs. Greeks, Sparta vs. Athens, Union vs. Confederacy), ensure every unit in Group A shares unmistakable unifying visual characteristics (`uniformColor` / armor palette, `helmetStyle` / headgear silhouette, `flagCode` patches/emblems, and shield/prop style) that clearly contrast with Group B at a glance.

---

## Step 4: Registration Checklist (Orchestrator Integration Pass)

> [!NOTE]
> **Reuse-First Budget & Batched `Model: "flash"` Assets Worker**: Check `agy-node scripts/studio-cli.mjs context --json` first and reuse existing `soldier`/`officer`/`leader` rigs (`uniformColor`, `helmetStyle`, `flagCode`, `tieColor`), backdrops, and props whenever they fit cleanly. Only author **`0–2` lean custom props/backdrops per Short (`<= 250 LOC` target each)**—avoiding giant 50–80 KB monolithic custom character files when parameterized core rigs work. Batch all custom assets for a Short into **one** `Model: "flash"` worker (writing only its own isolated `src/assets/<category>/<name>.ts` files and returning export names, kind literals, `CHARACTER_SPEECH_ANCHORS`, and local SVG bounds); the director wires shared barrels in one pass.

1. Create `src/assets/<category>/<assetName>.ts` importing tokens from `../../theme/tokens` and builders from `../../engine/svgUtils`.
2. Add the new kind literal to `CharacterKind` / `BackdropKind` / `PropKind` in `src/engine/schema.ts`.
3. Export and wire the renderer in `src/assets/<category>/index.ts` (and `CHARACTER_SPEECH_ANCHORS` / `getCharacterSpeechAnchor` for characters).
4. Optionally add a preview card in `ASSET_CATALOG_ITEMS` inside `src/ui/app.ts`.
5. Update `docs/ARCHITECTURE.md` and run:
   ```bash
   agy-node scripts/studio-cli.mjs typecheck
   agy-node scripts/studio-cli.mjs test
   agy-node scripts/studio-cli.mjs build
   agy-node scripts/vcs.mjs commit -m "feat(assets): add <assetName> historical vector asset"
   ```

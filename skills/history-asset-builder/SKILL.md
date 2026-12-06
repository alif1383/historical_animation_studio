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

### 2.2 Characters (`src/assets/characters/` — 4 Parameterized Rigs)
| `CharacterKind` | File | Key Options & Features |
|---|---|---|
| `'soldier'` | `historicalSoldier.ts` | Configurable `uniformColor`, `helmetStyle` (`brodie`, `stahlhelm`, `polish_wz31`, `campaign`, `none`), helmet & shoulder `flagCode` patches, rifle/bayonet, `squadCount` (`1..3` side-by-side soldiers). |
| `'officer'` | `historicalOfficer.ts` | Suit/tunic with `tieColor`, lapel `flagCode` pin, `glasses`, `hairStyle`, `hairColor`, `mustache`, gesturing stick arms, optional held telegram (`holding_paper`) or pointer (`pointing`). |
| `'leader'` | `historicalLeader.ts` | `peaked_cap`, `top_hat`, `crown`, or hair; frock coat/uniform; ceremonial sash & medals. |
| `'crowd_formation'` | `crowdFormation.ts` | Perspective rows of soldiers (`squadCount`) plus optional tiny `comparisonSoldier` with ground shadow for troop-scale infographics (e.g., `28,000` vs `40,000`). |

**Shared Character Primitives (`src/assets/characters/shared.ts`)**:
- `renderOverSimplifiedTorso(...)` — Crisp shaded rectangular torso with dark `#1C1B18` outline.
- `renderOverSimplifiedHead(...)` — Circular peach gradient head (`skinPeach` → `skinShadow`), blinking eyes (`isBlinkFrame` at 30 FPS), expression brows/eyes (`7` expressions), and stepped **8 FPS speaking mouth** (`resolveMouthFrameIndex` + `isSpeaking`).
- `renderStickArms(...)` — Clean articulated stick arms for `idle`, `talking`, `pointing`, `marching`, `saluting`, `holding_paper`.
- `renderSpeechBubble(opts: SpeechBubbleOptions)` & `renderAnnotation(node: Partial<AnnotationNode>)` — Clean white rounded speech bubbles and thought clouds (`anchorAtTailTip: true`).

### 2.3 Backdrops (`src/assets/backdrops/` — 540×960 Vector Stages)
| `BackdropKind` | File | Description |
|---|---|---|
| `'wooden_barracks'` | `woodenBarracks.ts` | A-frame wooden planks, floor grid, and small dark-blue night window with optional crescent moon (`showMoon`). |
| `'war_room_office'` | `warRoomOffice.ts` | Sage-green wall with wainscoting, wooden floorboards, twin grey filing cabinets, green Morse-code chalkboard (`wallLabel`), hanging wax envelopes (`showEnvelopes`), and wall flag (`wallFlagCode`). |
| `'infographic_backdrop'` | `infographicBackdrop.ts` | Crisp white/studio graphic stage for troop counts, scale comparisons, and stat callouts. |
| `'diplomatic_hall'` | `diplomaticHall.ts` | Wood-paneled treaty room with framed map, treaty table, and optional wall flag (`wallFlagCode`). |
| `'solid'` | `backdrops/index.ts` | Clean full-stage color fill (`primaryColor`). |

### 2.4 Props (`src/assets/props/` — 6 Historical Props)
| `PropKind` | File | Key Options & Description |
|---|---|---|
| `'bomber_plane'` | `bomberPlane.ts` | Top-down twin-engine bomber (`variant: 'allied' | 'axis'`, `flagCode` roundels, orientable via `rotate`). |
| `'battleship'` | `battleship.ts` | Top-down naval warship (`variant`, `color`, `flagCode`). |
| `'explosion_burst'` | `explosionBurst.ts` | Comic yellow/orange/red jagged starburst with dark `#1C1B18` outline. |
| `'wax_envelope'` | `waxEnvelope.ts` | Cream dispatch envelope with crimson wax seal (`waxRed`). |
| `'stamp_banner'` | `stampBanner.ts` | Supports `'red_stamp'` (tilted red outline box e.g. `'WAR!'`) and `'white_pill'` (tilted white pill with crisp dark outline/shadow e.g. `'LEFT WEEKS AGO'`). |
| `'stat_counter'` | `statCounter.ts` | Large bold yellow (`statYellow` `#FFD426`) outlined counter (e.g., `'28,000'`, `'40,000'`) with thick black outline and drop shadow. |

---

## Step 3: Rigging Standards for New Custom Assets

When adding a new custom character, backdrop, or prop:
1. **SVG Utility Builders (`src/engine/svgUtils.ts`)**:
   - Use `svgEl(tag, attrs, children)`, `inkPath(d, fill, options)`, `inkStrokeAttrs(options)`, and `svgTransform(opts)`.
   - Never use `crayonPath` or `#crayon-stroke` (they do not exist in this engine).
2. **Canonical `+X` Forward Facing**:
   - Design every directional character/vehicle with `flipX: false` facing **RIGHT (`+X`)**; `flipX: true` mirrors horizontally to face **LEFT (`-X`)**.
3. **Stepped 8 FPS Speaking Mouth Sync**:
   - Any speaking character rig MUST accept `isSpeaking?: boolean` and `mouthFrameIndex?: number`, cycling closed/half-open/open mouth shapes across `mouthFrameIndex` (`8 FPS`) while `isSpeaking` is true (or `state === 'talking'`), and resting closed when silent.
4. **Head-Top Speech Bubble Anchors (`CHARACTER_SPEECH_ANCHORS`)**:
   - Register every `CharacterKind` in `CHARACTER_SPEECH_ANCHORS` (`src/assets/characters/index.ts`) and handle tall hats/helmets in `getCharacterSpeechAnchor(...)` so `speechText` bubbles sit directly above the character's head without overlapping hats or flipping text.
5. **Proportional Scale on `540×960`**:
   - Design characters around ground-feet origin `(0, 0)` spanning roughly `~110–140px` local height (`~150–190px` rendered height on `540×960` at `scale: 1.2–1.4`).
   - Size desks/tables waist-high, filing cabinets & doorways taller than characters, and map overlays legible without obscuring city labels.

---

## Step 4: Registration Checklist (Orchestrator Integration Pass)

> [!NOTE]
> **Parallel Subagent Isolation**: When building new assets concurrently alongside scene code and audio, each isolated subagent writes **only** its own asset file (`src/assets/characters/<name>.ts`, `src/assets/backdrops/<name>.ts`, or `src/assets/props/<name>.ts`) and returns its export name, kind literal, `CHARACTER_SPEECH_ANCHORS` `(x, y)`, and local SVG bounds `(width, height)`. The orchestrator updates shared barrels and docs in one atomic pass.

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

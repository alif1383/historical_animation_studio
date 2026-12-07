# Animated History Studio — Asset Catalog & TypeScript Schema Reference

> Authoritative reference companion to [history-animation](../SKILL.md).
> All types live in `<workspace>/src/engine/schema.ts`; all design tokens in `<workspace>/src/theme/tokens.ts`.

---

## 1. Characters (`CharacterKind` — 4 Parameterized Rigs)

| `CharacterKind` | Renderer | File | Description |
|---|---|---|---|
| `'soldier'` | `renderHistoricalSoldier` | `src/assets/characters/historicalSoldier.ts` | OverSimplified/MapLore soldier (`+X` facing) with configurable `uniformColor`, `helmetStyle` (`brodie`, `stahlhelm`, `polish_wz31`, `campaign`, `none`), helmet & shoulder `flagCode` patches, angled crossed rifles, `squadCount` (`1..3` with multi-angle staging `'three_quarter_right'` / `'front'` / `'three_quarter_left'`), `facingAngle`, `armPose`, `leftArmPose`/`rightArmPose`, and `headTilt`. |
| `'officer'` | `renderHistoricalOfficer` | `src/assets/characters/historicalOfficer.ts` | Tailored tunic/suit with lapel collar, breast pockets, buttons, `tieColor`, lapel `flagCode` pin, `glasses`, `mustache`, `hairStyle` (`side_part`, `slick`, `bald`, `short`), `hairColor`, multi-angle `facingAngle`, curved Bezier `armPose`/`leftArmPose`/`rightArmPose`, `headTilt`, and optional telegram (`holding_paper`) or pointer (`pointing`). |
| `'leader'` | `renderHistoricalLeader` | `src/assets/characters/historicalLeader.ts` | Historical monarch/statesperson/commander with `peaked_cap`, `top_hat`, `crown`, or hair, frock coat/uniform, sash, medals, `facingAngle`, `armPose`/`leftArmPose`/`rightArmPose`, and `headTilt`. |
| `'crowd_formation'` | `renderCrowdFormation` | `src/assets/characters/crowdFormation.ts` | Perspective rows of soldiers (`squadCount`) plus optional tiny `comparisonSoldier` with ground shadow for troop-scale infographics (`28,000` vs `40,000`). |

**`CharacterState` (6 states)**: `'idle' | 'talking' | 'pointing' | 'marching' | 'saluting' | 'holding_paper'`  
**`FacingAngle` (5 angles)**: `'front' | 'three_quarter_right' | 'three_quarter_left' | 'side_right' | 'side_left'`  
**`ArmPose` (14 expressive curved Bezier poses)**: `'relaxed' | 'relaxed_out' | 'head_scratch' | 'chin_think' | 'hands_on_hips' | 'pointing_up' | 'pointing_forward' | 'frantic_wave' | 'holding_paper' | 'holding_rifle' | 'salute' | 'facepalm' | 'shrug' | 'running_pump'`  
**`CharacterExpression` (14 emotions)**: `'neutral' | 'angry' | 'worried' | 'determined' | 'shocked' | 'smug' | 'sad' | 'squint_suspicious' | 'deadpan_squint' | 'skeptical' | 'panic' | 'awkward_sweat' | 'excited' | 'facepalm_groan'`  
**`HelmetStyle` (8 styles)**: `'brodie' | 'stahlhelm' | 'polish_wz31' | 'campaign' | 'peaked_cap' | 'top_hat' | 'crown' | 'none'`  
**Speech Anchors (`CHARACTER_SPEECH_ANCHORS`)**: `soldier: { x: 0, y: -116 }`, `officer: { x: 0, y: -124 }`, `leader: { x: 0, y: -132 }` (`-144` for `top_hat`, `-138` for `crown` via `getCharacterSpeechAnchor`), `crowd_formation: { x: 0, y: -138 }`. Note: `renderer.ts` automatically clamps speech bubble `x`/`y` within the `540×960` stage margins.

---

## 2. Backdrops (`BackdropKind` — 6 Stage Types)

| `BackdropKind` | Renderer | File | Key Options |
|---|---|---|---|
| `'wooden_barracks'` | `renderWoodenBarracks` | `src/assets/backdrops/woodenBarracks.ts` | A-frame wooden planks, floor grid, night window with optional crescent moon (`showMoon`). |
| `'war_room_office'` | `renderWarRoomOffice` | `src/assets/backdrops/warRoomOffice.ts` | Sage-green wall & wainscoting, wooden floorboards, twin 4-drawer grey filing cabinets grouped on the right wall, upper-left Morse chalkboard (`wallLabel`), hanging wax envelopes (`showEnvelopes`), far-right wall flag (`wallFlagCode`), leaving open foreground for hero-scale figures. |
| `'infographic_backdrop'` | `renderInfographicBackdrop` | `src/assets/backdrops/infographicBackdrop.ts` | Clean white/studio graphic stage for troop counts and scale callouts. |
| `'diplomatic_hall'` | `renderDiplomaticHall` | `src/assets/backdrops/diplomaticHall.ts` | Wood-paneled treaty hall with framed map, treaty table, and optional `wallFlagCode`. |
| `'battlefield'` | `renderBattlefield` | `src/assets/backdrops/battlefield.ts` | Outdoor sky/dusk (`showMoon`, `primaryColor`), rolling horizon hills & optional distant smoke plumes, grassy field (`secondaryColor`), compacted dirt battleground road, wooden fence/rocky ridge, optional `wallFlagCode` flagpole & weathered signpost (`wallLabel`). |
| `'solid'` | `renderBackdrop` | `src/assets/backdrops/index.ts` | Full-stage solid fill (`primaryColor`). |

---

## 3. Props (`PropKind` — 7 Built-In Props)

| `PropKind` | Renderer | File | Key Options |
|---|---|---|---|
| `'bomber_plane'` | `renderBomberPlane` | `src/assets/props/bomberPlane.ts` | Top-down twin-engine bomber (`variant: 'allied' | 'axis'`, `flagCode` roundels). |
| `'battleship'` | `renderBattleship` | `src/assets/props/battleship.ts` | Top-down naval warship (`variant`, `color`, `flagCode`). |
| `'explosion_burst'` | `renderExplosionBurst` | `src/assets/props/explosionBurst.ts` | Comic yellow/orange/red starburst (`color`, `secondaryColor`). |
| `'wax_envelope'` | `renderWaxEnvelope` | `src/assets/props/waxEnvelope.ts` | Cream dispatch envelope with red wax seal. |
| `'stamp_banner'` | `renderStampBanner` | `src/assets/props/stampBanner.ts` | `variant: 'red_stamp'` (tilted red outline box e.g. `'WAR!'`) or `'white_pill'` (tilted white pill with dark outline/shadow e.g. `'LEFT WEEKS AGO'`). |
| `'stat_counter'` | `renderStatCounter` | `src/assets/props/statCounter.ts` | Bold yellow outlined stat number (`text: '28,000'`, `'40,000'`) with drop shadow. |
| `'censor_patch'` | `renderCensorPatch` | `src/assets/props/censorPatch.ts` | YouTube-safe stylized cartoon censor patch (`variant: 'blur_splat' | 'mosaic_grid' | 'censored_bar'`, optional `color` & `text` e.g. `'CENSORED'`, uses `#censor-blur`). |

---

## 4. Flags (`src/assets/flags.ts` — 41 National & Historical Flags)

`FLAG_CODES`: `'USA' | 'GBR' | 'POL' | 'DEU' | 'DEU_IMP' | 'FRA' | 'ITA' | 'RUS' | 'USSR' | 'MEX' | 'JPN' | 'CHN' | 'ESP' | 'SWE' | 'NOR' | 'AUT' | 'AUT_HUN' | 'TUR' | 'OTT' | 'GRC' | 'CAN' | 'BRA' | 'IND' | 'UKR' | 'EGY' | 'ISR' | 'KOR' | 'VNM' | 'AUS' | 'NZL' | 'NLD' | 'BEL' | 'CHE' | 'PRT' | 'FIN' | 'DNK' | 'IRL' | 'ARG' | 'HUN' | 'ROU' | 'CZE'`.  
Helpers: `normalizeFlagCode(code)`, `renderFlag(code, opts?)`, `renderWallFlagpole(code, opts?)`.

---

## 5. Core TypeScript Interfaces (`src/engine/schema.ts`)

```typescript
export type EasingKind = 'linear' | 'easeOutCubic' | 'easeInOutCubic' | 'easeOutBack';
export type FacingAngle = 'front' | 'three_quarter_right' | 'three_quarter_left' | 'side_right' | 'side_left';
export type ArmPose =
  | 'relaxed' | 'relaxed_out' | 'head_scratch' | 'chin_think'
  | 'hands_on_hips' | 'pointing_up' | 'pointing_forward' | 'frantic_wave'
  | 'holding_paper' | 'holding_rifle' | 'salute' | 'facepalm'
  | 'shrug' | 'running_pump';
export type CharacterExpression =
  | 'neutral' | 'angry' | 'worried' | 'determined' | 'shocked' | 'smug' | 'sad'
  | 'squint_suspicious' | 'deadpan_squint' | 'skeptical' | 'panic'
  | 'awkward_sweat' | 'excited' | 'facepalm_groan';
export type CensoredImpactKind = 'none' | 'head_blur' | 'torso_blur' | 'mosaic_head';
export type CensorPatchVariant = 'blur_splat' | 'mosaic_grid' | 'censored_bar';

export interface BaseSceneNode {
  id: string;
  zIndex: number;
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  flipX?: boolean;
  opacity?: number;
  visible?: boolean;
}

export interface SubtitleCue {
  id?: string;
  startTime: number;
  endTime: number;
  text: string;             // Short 1-3 word kinetic Shorts subtitle
  color?: ColorToken | string;
  popDurationSec?: number;  // Default: 0.12
}

export interface StoryAct {
  id: string;
  title: string;
  startTime: number;
  endTime: number;
  caption: string;
  dateLabel?: string;       // Overrides scene.dateLabel when active
}

export type AudioCueKind =
  | 'whoosh' | 'stamp_slam' | 'pop' | 'morse_beep'
  | 'plane_propeller' | 'artillery_boom' | 'drum_roll' | 'march_snare'
  | 'paper_rustle' | 'typewriter_tick' | 'tension_pulse' | 'victory_brass';

export interface CharacterActingFields {
  facingAngle?: FacingAngle;
  armPose?: ArmPose;
  leftArmPose?: ArmPose;
  rightArmPose?: ArmPose;
  headTilt?: number;
  expression?: CharacterExpression;
  censoredImpact?: CensoredImpactKind;
  isSpeaking?: boolean;
  speechText?: string;
  speechStyle?: 'speech' | 'thought';
  speechTail?: 'bottom-center' | 'bottom-left' | 'bottom-right';
}

export type WatermarkPosition = 'bottom-right' | 'bottom-left' | 'top-left';

export interface WatermarkConfig {
  enabled?: boolean;
  text: string;
  subtext?: string;
  position?: WatermarkPosition; // Default: 'bottom-right' (offsetFromBottom: 118 on 540x960)
  opacity?: number;             // Default: 0.72
  scale?: number;
  textColor?: ColorToken | string;
  badgeColor?: ColorToken | string;
  showBadge?: boolean;
  offsetBottom?: number;
  offsetRight?: number;
}

export interface SceneDefinition {
  id: string;
  title: string;
  subtitle?: string;
  dateLabel?: string;
  watermark?: WatermarkConfig | string | false;
  durationSec: number;
  width?: number;           // Default: 540
  height?: number;          // Default: 960
  fps?: number;             // Default: 30
  acts: StoryAct[];
  subtitles?: SubtitleCue[];
  nodes: SceneNode[];
  timeline: TimelineTrack[];
  camera?: CameraKeyframe[];
  audioCues?: AudioNoteCue[];
  audioClips?: AudioClipCue[];
}
```

Full union types (`MapNode`, `BackdropNode`, `CharacterNode`, `PropNode`, `AnnotationNode`, `NodeKeyframe`, `CameraKeyframe`, `AudioNoteCue`, `AudioClipCue`) are exported from `src/engine/schema.ts`.

---

## 6. Studio Registry (`SCENE_REGISTRY` & `ASSET_CATALOG_ITEMS` in `src/ui/app.ts`)

- `SCENE_REGISTRY` maps `'1'`, `'zimmermann'`, `'zimmermann-telegram'` → `ZIMMERMANN_TELEGRAM_SCENE` (`31.6s`, `540×960`) and `'2'`, `'warsaw'`, `'warsaw-airlift-1944'` → `WARSAW_AIRLIFT_1944_SCENE` (`34.8s`, `540×960`).
- `ASSET_CATALOG_ITEMS` exposes `17` interactive preview cards across Backdrops, Characters, Props, and Flags.

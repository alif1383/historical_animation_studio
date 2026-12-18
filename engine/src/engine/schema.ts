import type { ColorToken } from '../theme/tokens';

// ============================================================================
// Easing & Core Node Types
// ============================================================================

export type EasingKind =
  | 'linear'
  | 'easeOutCubic'
  | 'easeInOutCubic'
  | 'easeOutBack';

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

// ============================================================================
// Map Types
// ============================================================================

export interface MapViewport {
  /** Center latitude in degrees [-82..82] */
  centerLat: number;
  /** Center longitude in degrees [-180..180] */
  centerLon: number;
  /** Zoom scale factor relative to full world fitting the stage width */
  zoom: number;
  /** Optional list of ISO-A3 codes or aliases to auto-fit instead of manual center/zoom */
  fitCountries?: string[];
  /** Padding in stage pixels when `fitCountries` is provided (default: 24) */
  padding?: number;
}

export interface MapCityMarker {
  id?: string;
  name: string;
  lat: number;
  lon: number;
  /** Display label override (defaults to uppercase `name`) */
  label?: string;
  dotColor?: ColorToken | string;
  dotRadius?: number;
  labelOffsetX?: number;
  labelOffsetY?: number;
  fontSize?: number;
  anchor?: 'start' | 'middle' | 'end';
  visible?: boolean;
}

export interface MapRegionLabel {
  id?: string;
  text: string;
  lat: number;
  lon: number;
  color?: ColorToken | string;
  fontSize?: number;
  rotate?: number;
  visible?: boolean;
}

export type MapTravelerKind = 'bomber_plane' | 'battleship' | 'troop_column';
export type MapArrowStyle = 'solid' | 'dashed' | 'flight';

export interface MapArrow {
  id: string;
  fromLatLon: [number, number];
  toLatLon: [number, number];
  /** 'solid' = thick outlined directional arrow; 'dashed' = dashed route; 'flight' = yellow dashed airlift path */
  style?: MapArrowStyle;
  color?: ColorToken | string;
  strokeColor?: ColorToken | string;
  width?: number;
  /** Great-circle / Bezier arc curvature factor in [-1..1] (default: 0.18) */
  curvature?: number;
  /** Animated draw progress in [0..1] (default: 1) */
  progress?: number;
  /** Whether to draw an arrowhead at the current tip */
  arrowHead?: boolean;
  /** Optional traveler icon riding along the path at `progress` and oriented to tangent */
  traveler?: MapTravelerKind;
  travelerScale?: number;
  travelerColor?: ColorToken | string;
  visible?: boolean;
}

export interface MapCustomRegion {
  id: string;
  label?: string;
  /** Polygon vertices in [lat, lon] order */
  points: Array<[number, number]>;
  fill: ColorToken | string;
  stroke?: ColorToken | string;
  strokeWidth?: number;
  opacity?: number;
  visible?: boolean;
}

export type MapOverlayKind =
  | 'soldier_squad'
  | 'character'
  | 'prop'
  | 'explosion'
  | 'bomber_plane'
  | 'battleship'
  | 'stamp_banner'
  | 'wax_envelope';

export interface MapUnitOverlay {
  id: string;
  lat: number;
  lon: number;
  kind: MapOverlayKind;
  scale?: number;
  rotate?: number;
  offsetX?: number;
  offsetY?: number;
  opacity?: number;
  visible?: boolean;
  characterKind?: CharacterKind;
  propKind?: PropKind;
  uniformColor?: ColorToken | string;
  helmetStyle?: HelmetStyle;
  flagCode?: string;
  squadCount?: number;
  text?: string;
  variant?: string;
}

export interface MapNode extends BaseSceneNode {
  type: 'map';
  viewport: MapViewport;
  oceanColor?: ColorToken | string;
  defaultLandColor?: ColorToken | string;
  /** Country fill overrides keyed by ISO-A3 code or common alias (e.g., 'USA', 'MEX', 'DEU') */
  countryColors?: Record<string, string>;
  customRegions?: MapCustomRegion[];
  cities?: MapCityMarker[];
  regionLabels?: MapRegionLabel[];
  arrows?: MapArrow[];
  unitOverlays?: MapUnitOverlay[];
  /** Enable #map-relief shaded topographic relief multiply overlay (default: true) */
  shadedRelief?: boolean;
  /** Draw crisp dark country borders (default: true) */
  showBorders?: boolean;
}

// ============================================================================
// Backdrops, Characters, Props, Annotations
// ============================================================================

export type BackdropKind =
  | 'wooden_barracks'
  | 'war_room_office'
  | 'infographic_backdrop'
  | 'diplomatic_hall'
  | 'battlefield'
  | 'solid';

export interface BackdropNode extends BaseSceneNode {
  type: 'backdrop';
  kind: BackdropKind;
  primaryColor?: ColorToken | string;
  secondaryColor?: ColorToken | string;
  /** Wall-mounted flag ISO/code (e.g., 'GBR') */
  wallFlagCode?: string;
  /** Wall/chalkboard location label (e.g., 'LONDON') */
  wallLabel?: string;
  /** Night window moon visibility for wooden_barracks */
  showMoon?: boolean;
  /** Hanging wax-sealed envelopes on wall wire for war_room_office */
  showEnvelopes?: boolean;
}

export type CharacterKind =
  | 'soldier'
  | 'officer'
  | 'leader'
  | 'crowd_formation';

export type CharacterState =
  | 'idle'
  | 'talking'
  | 'pointing'
  | 'marching'
  | 'saluting'
  | 'holding_paper';

export type FacingAngle =
  | 'front'
  | 'three_quarter_right'
  | 'three_quarter_left'
  | 'side_right'
  | 'side_left';

export type ArmPose =
  | 'relaxed'
  | 'relaxed_out'
  | 'head_scratch'
  | 'chin_think'
  | 'hands_on_hips'
  | 'pointing_up'
  | 'pointing_forward'
  | 'frantic_wave'
  | 'holding_paper'
  | 'holding_rifle'
  | 'salute'
  | 'facepalm'
  | 'shrug'
  | 'running_pump';

export type CharacterExpression =
  | 'neutral'
  | 'angry'
  | 'worried'
  | 'determined'
  | 'shocked'
  | 'smug'
  | 'sad'
  | 'squint_suspicious'
  | 'deadpan_squint'
  | 'skeptical'
  | 'panic'
  | 'awkward_sweat'
  | 'excited'
  | 'facepalm_groan';

export type CensoredImpactKind =
  | 'none'
  | 'head_blur'
  | 'torso_blur'
  | 'mosaic_head';

export type CensorPatchVariant =
  | 'blur_splat'
  | 'mosaic_grid'
  | 'censored_bar';

export type HelmetStyle =
  | 'brodie'
  | 'stahlhelm'
  | 'polish_wz31'
  | 'campaign'
  | 'peaked_cap'
  | 'top_hat'
  | 'crown'
  | 'none';

export interface CharacterNode extends BaseSceneNode {
  type: 'character';
  kind: CharacterKind;
  state: CharacterState;
  expression?: CharacterExpression;
  /** Character torso/head facing direction */
  facingAngle?: FacingAngle;
  /** Symmetric arm pose override */
  armPose?: ArmPose;
  /** Independent left arm pose override */
  leftArmPose?: ArmPose;
  /** Independent right arm pose override */
  rightArmPose?: ArmPose;
  /** Head tilt angle in degrees */
  headTilt?: number;
  /** Optional blur/mosaic censorship effect on character head or torso */
  censoredImpact?: CensoredImpactKind;
  /** Country/faction flag code for helmet, shoulder patch, or lapel pin */
  flagCode?: string;
  uniformColor?: ColorToken | string;
  helmetStyle?: HelmetStyle;
  /** 1..3 side-by-side soldiers for 'soldier', or formation count for 'crowd_formation' */
  squadCount?: number;
  /** Show tiny scale-comparison soldier beside 'crowd_formation' */
  comparisonSoldier?: boolean;
  glasses?: boolean;
  mustache?: boolean;
  hairStyle?: 'side_part' | 'slick' | 'bald' | 'short';
  hairColor?: ColorToken | string;
  tieColor?: ColorToken | string;
  /** Speech or thought bubble text anchored above the character's head */
  speechText?: string;
  speechStyle?: 'speech' | 'thought';
  speechTail?: 'bottom-center' | 'bottom-left' | 'bottom-right';
  /** Explicit speaking mouth animation toggle */
  isSpeaking?: boolean;
}

export type PropKind =
  | 'bomber_plane'
  | 'battleship'
  | 'explosion_burst'
  | 'wax_envelope'
  | 'stamp_banner'
  | 'stat_counter'
  | 'censor_patch'
  | 'thorn_hedge'
  | 'salt_sack'
  | 'kettle_war_soup_pot'
  | 'kettle_war_guilders'
  | 'qilin_giraffe_prop'
  | 'qilin_scroll'
  | 'lobster_war_lobster'
  | 'lobster_war_kangaroo'
  | 'persian_royal_road_courier'
  | 'persian_royal_road_daric_pot'
  | 'nepal_carried_car'
  | 'nepal_mountain_sign'
  | 'britain_window_tax_facade'
  | 'britain_window_tax_ledger'
  | 'morocco_us_treaty_banner'
  | 'morocco_us_treaty_ship'
  | 'whisky_war_bottle'
  | 'whisky_war_island_sign'
  | 'emu_war_emu'
  | 'emu_war_truck'
  | 'st_louis_marathon_car'
  | 'st_louis_marathon_tonic'
  | 'samurai_rome_galleon'
  | 'samurai_rome_scroll';

export interface PropNode extends BaseSceneNode {
  type: 'prop';
  kind: PropKind;
  /** Display text for stamp_banner ('WAR!', 'LEFT WEEKS AGO') or stat_counter ('28,000') */
  text?: string;
  /** Sub-style variant (e.g., 'red_stamp' | 'white_pill' for stamp_banner; 'blur_splat' | 'mosaic_grid' | 'censored_bar' for censor_patch; 'allied' | 'axis' for vehicles) */
  variant?: CensorPatchVariant | string;
  color?: ColorToken | string;
  secondaryColor?: ColorToken | string;
  flagCode?: string;
}

export type BubbleStyle = 'none' | 'speech' | 'thought';
export type BubbleTailDirection =
  | 'bottom-center'
  | 'bottom-left'
  | 'bottom-right'
  | 'left'
  | 'right';

export interface AnnotationNode extends BaseSceneNode {
  type: 'annotation';
  text?: string;
  dashedPath?: string;
  color?: ColorToken | string;
  fontSize?: number;
  bubbleStyle?: BubbleStyle;
  tailDirection?: BubbleTailDirection;
  bubbleFill?: ColorToken | string;
  anchorAtTailTip?: boolean;
}

export type SceneNode =
  | MapNode
  | BackdropNode
  | CharacterNode
  | PropNode
  | AnnotationNode;

// ============================================================================
// Timeline, Camera, Subtitles & Acts
// ============================================================================

export interface NodeKeyframe {
  /** Timestamp in seconds */
  time: number;
  /** Curve used from this keyframe to the next (ignored when hold: true) */
  easing?: EasingKind;
  /** Hold values strictly until the next keyframe (snappy cut) */
  hold?: boolean;
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
  flipX?: boolean;
  opacity?: number;
  visible?: boolean;
  /** Character properties */
  state?: CharacterState;
  expression?: CharacterExpression;
  facingAngle?: FacingAngle;
  armPose?: ArmPose;
  leftArmPose?: ArmPose;
  rightArmPose?: ArmPose;
  headTilt?: number;
  censoredImpact?: CensoredImpactKind;
  isSpeaking?: boolean;
  speechText?: string;
  speechStyle?: 'speech' | 'thought';
  speechTail?: 'bottom-center' | 'bottom-left' | 'bottom-right';
  /** Map viewport & arrow progress overrides */
  centerLat?: number;
  centerLon?: number;
  zoom?: number;
  arrowProgress?: number;
  arrowProgressById?: Record<string, number>;
  /** Prop / annotation properties */
  text?: string;
  bubbleStyle?: BubbleStyle;
  tailDirection?: BubbleTailDirection;
}

export interface TimelineTrack {
  nodeId: string;
  keyframes: NodeKeyframe[];
}

export interface CameraKeyframe {
  time: number;
  /** Camera pan offset X in stage pixels */
  x: number;
  /** Camera pan offset Y in stage pixels */
  y: number;
  /** Camera zoom factor (default: 1) */
  zoom: number;
  easing?: EasingKind;
  hold?: boolean;
}

export interface SubtitleCue {
  id?: string;
  startTime: number;
  endTime: number;
  /** Short 1-3 word kinetic Shorts subtitle */
  text: string;
  color?: ColorToken | string;
  /** Optional pop-in scale bounce duration in seconds (default: 0.12) */
  popDurationSec?: number;
}

export interface StoryAct {
  id: string;
  title: string;
  startTime: number;
  endTime: number;
  caption: string;
  /** Optional Date/Era stamp override for this beat (e.g., 'APRIL 6, 1917') */
  dateLabel?: string;
}

// ============================================================================
// Audio Cues & Scene Definition
// ============================================================================

export type AudioCueKind =
  | 'whoosh'
  | 'stamp_slam'
  | 'pop'
  | 'morse_beep'
  | 'plane_propeller'
  | 'artillery_boom'
  | 'drum_roll'
  | 'march_snare'
  | 'paper_rustle'
  | 'typewriter_tick'
  | 'tension_pulse'
  | 'victory_brass';

export interface AudioNoteCue {
  time: number;
  /** Base frequency in Hz */
  freq: number;
  duration: number;
  kind?: AudioCueKind;
}

export interface AudioClipCue {
  id?: string;
  src: string;
  startTime: number;
  duration?: number;
  offsetSec?: number;
  volume?: number;
  label?: string;
}

export type WatermarkPosition = 'bottom-right' | 'bottom-left' | 'top-left';

export interface WatermarkConfig {
  enabled?: boolean;
  text: string;
  subtext?: string;
  position?: WatermarkPosition;
  opacity?: number;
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
  /** Default top-right Date/Era stamp (overridden by active StoryAct.dateLabel if set) */
  dateLabel?: string;
  /** Optional channel/brand watermark (string shorthand or config; false disables) */
  watermark?: WatermarkConfig | string | false;
  durationSec: number;
  /** Stage width in px (defaults to TOKENS.canvas.width = 540) */
  width?: number;
  /** Stage height in px (defaults to TOKENS.canvas.height = 960) */
  height?: number;
  /** Playback/evaluation framerate (defaults to TOKENS.timing.fps = 30) */
  fps?: number;
  acts: StoryAct[];
  /** Kinetic Shorts subtitles rendered at bottom-center */
  subtitles?: SubtitleCue[];
  nodes: SceneNode[];
  timeline: TimelineTrack[];
  camera?: CameraKeyframe[];
  audioCues?: AudioNoteCue[];
  audioClips?: AudioClipCue[];
}

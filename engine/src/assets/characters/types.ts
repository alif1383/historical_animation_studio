import type {
  ArmPose,
  CensoredImpactKind,
  CharacterExpression,
  CharacterKind,
  CharacterState,
  FacingAngle,
  HelmetStyle,
} from '../../engine/schema';
import type { ColorToken } from '../../theme/tokens';

export interface CharacterRenderOptions {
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
  /** Head tilt angle in degrees around neck pivot */
  headTilt?: number;
  /** Optional YouTube-safe blurred/mosaic censorship effect on head or torso */
  censoredImpact?: CensoredImpactKind;
  /** 30 FPS frame index used for eye blinks & walk/idle subtle motion */
  frameIndex?: number;
  /** Stepped 8 FPS mouth animation frame index */
  mouthFrameIndex?: number;
  /** Evaluation FPS (defaults to TOKENS.timing.fps = 30) */
  fps?: number;
  /** Country/faction flag code for helmet, shoulder patch, or lapel pin */
  flagCode?: string;
  uniformColor?: ColorToken | string;
  helmetStyle?: HelmetStyle;
  /** 1..3 side-by-side soldiers for 'soldier', or formation size hint for 'crowd_formation' */
  squadCount?: number;
  /** Show tiny scale-comparison soldier beside 'crowd_formation' */
  comparisonSoldier?: boolean;
  glasses?: boolean;
  mustache?: boolean;
  hairStyle?: 'side_part' | 'slick' | 'bald' | 'short';
  hairColor?: ColorToken | string;
  tieColor?: ColorToken | string;
  /** Explicit speaking mouth animation toggle */
  isSpeaking?: boolean;
  /** Speech or thought bubble text anchored above the character's head */
  speechText?: string;
  speechStyle?: 'speech' | 'thought';
  speechTail?: 'bottom-center' | 'bottom-left' | 'bottom-right';
  id?: string;
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
  flipX?: boolean;
  opacity?: number;
}

export interface SpeechBubbleOptions {
  text: string;
  x?: number;
  y?: number;
  bubbleStyle?: 'speech' | 'thought';
  tailDirection?:
    | 'bottom-center'
    | 'bottom-left'
    | 'bottom-right'
    | 'left'
    | 'right';
  bubbleFill?: string;
  color?: string;
  fontSize?: number;
  anchorAtTailTip?: boolean;
  id?: string;
  rotate?: number;
  scale?: number;
  opacity?: number;
}

import { TOKENS } from '../theme/tokens';
import { applyEasing, ClockState, evaluateClock } from './clock';
import type {
  ArmPose,
  BubbleStyle,
  BubbleTailDirection,
  CameraKeyframe,
  CensoredImpactKind,
  CharacterExpression,
  CharacterState,
  EasingKind,
  FacingAngle,
  NodeKeyframe,
  SceneDefinition,
  SceneNode,
  StoryAct,
  SubtitleCue,
} from './schema';
import { clamp01, round2, svgTransform } from './svgUtils';

export interface EvaluatedCamera {
  x: number;
  y: number;
  zoom: number;
  transform: string;
}

export interface EvaluatedNodeState {
  id: string;
  x: number;
  y: number;
  rotate: number;
  scale: number;
  flipX: boolean;
  opacity: number;
  visible: boolean;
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
  centerLat?: number;
  centerLon?: number;
  zoom?: number;
  arrowProgress?: number;
  arrowProgressById?: Record<string, number>;
  text?: string;
  bubbleStyle?: BubbleStyle;
  tailDirection?: BubbleTailDirection;
  transform: string;
}

export interface EvaluatedSceneFrame {
  clock: ClockState;
  activeAct: StoryAct | undefined;
  caption: string | undefined;
  dateLabel: string | undefined;
  activeSubtitles: SubtitleCue[];
  camera: EvaluatedCamera;
  nodes: Record<string, EvaluatedNodeState>;
}

function lerpNumber(a: number, b: number, t: number): number {
  return round2(a + (b - a) * t);
}

/**
 * Interpolates a single numeric key across keyframes where that key is defined,
 * so intermediate expression/speech/facing keyframes never break position motion.
 */
export function interpolateNumericProp<
  T extends { time: number; hold?: boolean; easing?: EasingKind }
>(
  keyframes: readonly T[],
  timeSec: number,
  key: keyof T
): number | undefined {
  const filtered = keyframes.filter((kf) => typeof kf[key] === 'number');
  if (filtered.length === 0) return undefined;
  if (timeSec <= filtered[0].time) return filtered[0][key] as number;
  const last = filtered[filtered.length - 1];
  if (timeSec >= last.time) return last[key] as number;

  let prev = filtered[0];
  let next = filtered[1];
  for (let i = 0; i < filtered.length - 1; i++) {
    if (timeSec >= filtered[i].time && timeSec < filtered[i + 1].time) {
      prev = filtered[i];
      next = filtered[i + 1];
      break;
    }
  }

  const prevVal = prev[key] as number;
  const nextVal = next[key] as number;
  if (prev.hold || next.time <= prev.time) {
    return prevVal;
  }

  const rawT = clamp01((timeSec - prev.time) / (next.time - prev.time));
  const easedT = applyEasing(rawT, prev.easing ?? 'linear');
  return lerpNumber(prevVal, nextVal, easedT);
}

/**
 * Returns true only while a node is actively translating along X or Y and has not yet
 * settled on or immediately before its destination keyframe.
 */
export function isNodeActivelyTranslating(
  keyframes: readonly NodeKeyframe[],
  timeSec: number
): boolean {
  const dt = 1 / 30;
  for (const axis of ['x', 'y'] as const) {
    const axisKfs = keyframes.filter((kf) => typeof kf[axis] === 'number');
    if (axisKfs.length < 2) continue;

    let prev: NodeKeyframe | undefined;
    let next: NodeKeyframe | undefined;
    for (let i = 0; i < axisKfs.length - 1; i++) {
      if (axisKfs[i].time <= timeSec && timeSec < axisKfs[i + 1].time) {
        prev = axisKfs[i];
        next = axisKfs[i + 1];
        break;
      }
    }
    if (!prev || !next || prev.hold === true || next.time <= prev.time) {
      continue;
    }

    const prevVal = prev[axis] as number;
    const nextVal = next[axis] as number;
    if (Math.abs(nextVal - prevVal) <= 1) {
      continue;
    }

    const span = next.time - prev.time;
    const easing = prev.easing ?? 'linear';
    const rawT = clamp01((timeSec - prev.time) / span);
    const easedT = applyEasing(rawT, easing);
    const curVal = prevVal + (nextVal - prevVal) * easedT;
    const remainingDist = Math.abs(nextVal - curVal);

    const nextT = clamp01((Math.min(next.time, timeSec + dt) - prev.time) / span);
    const nextValAtDt =
      prevVal + (nextVal - prevVal) * applyEasing(nextT, easing);
    const stepDelta = Math.abs(nextValAtDt - curVal);

    if (rawT < 0.95 && remainingDist > 2.5 && stepDelta > 0.25) {
      return true;
    }
  }
  return false;
}

/**
 * Evaluates a sorted keyframe list at timestamp `timeSec`.
 * - When `prev.hold === true`, holds `prev` values strictly until `timeSec >= next.time`.
 * - Otherwise interpolates numeric properties using `prev.easing` (default `'linear'`).
 */
export function interpolateKeyframes<
  T extends { time: number; hold?: boolean; easing?: EasingKind }
>(
  keyframes: readonly T[],
  timeSec: number,
  numericKeys: ReadonlyArray<keyof T> = []
): Partial<T> {
  if (keyframes.length === 0) return {};
  if (timeSec <= keyframes[0].time) return { ...keyframes[0] };
  const last = keyframes[keyframes.length - 1];
  if (timeSec >= last.time) return { ...last };

  let prev = keyframes[0];
  let next = keyframes[1];
  for (let i = 0; i < keyframes.length - 1; i++) {
    if (timeSec >= keyframes[i].time && timeSec < keyframes[i + 1].time) {
      prev = keyframes[i];
      next = keyframes[i + 1];
      break;
    }
  }

  const result: Partial<T> = { ...prev };

  if (!prev.hold && next.time > prev.time) {
    const rawT = clamp01((timeSec - prev.time) / (next.time - prev.time));
    const easedT = applyEasing(rawT, prev.easing ?? 'linear');
    for (const key of numericKeys) {
      const a = prev[key];
      const b = next[key];
      if (typeof a === 'number' && typeof b === 'number') {
        (result as Record<keyof T, unknown>)[key] = lerpNumber(a, b, easedT);
      }
    }
  }

  return result;
}

/**
 * Interpolates per-arrow progress dictionaries `[0..1]` between adjacent keyframes.
 */
function interpolateArrowProgressMaps(
  keyframes: readonly NodeKeyframe[],
  timeSec: number
): Record<string, number> | undefined {
  if (keyframes.length === 0) return undefined;

  const merged: Record<string, number> = {};
  let hasAny = false;

  for (const kf of keyframes) {
    if (kf.time <= timeSec + 1e-6 && kf.arrowProgressById) {
      for (const [id, val] of Object.entries(kf.arrowProgressById)) {
        merged[id] = val;
        hasAny = true;
      }
    }
  }

  if (keyframes.length >= 2) {
    for (let i = 0; i < keyframes.length - 1; i++) {
      const prev = keyframes[i];
      const next = keyframes[i + 1];
      if (timeSec >= prev.time && timeSec < next.time && !prev.hold && next.time > prev.time) {
        if (prev.arrowProgressById && next.arrowProgressById) {
          const rawT = clamp01((timeSec - prev.time) / (next.time - prev.time));
          const easedT = applyEasing(rawT, prev.easing ?? 'linear');
          for (const [id, b] of Object.entries(next.arrowProgressById)) {
            const a = prev.arrowProgressById[id];
            if (typeof a === 'number' && typeof b === 'number') {
              merged[id] = round2(a + (b - a) * easedT);
              hasAny = true;
            }
          }
        }
        break;
      }
    }
  }

  return hasAny ? merged : undefined;
}

/**
 * Evaluates the active StoryAct at timestamp `timeSec`.
 */
export function evaluateActiveAct(
  acts: readonly StoryAct[],
  timeSec: number
): StoryAct | undefined {
  if (acts.length === 0) return undefined;
  return (
    acts.find((act) => timeSec >= act.startTime && timeSec < act.endTime) ??
    (timeSec >= acts[acts.length - 1].startTime ? acts[acts.length - 1] : acts[0])
  );
}

/**
 * Evaluates active Kinetic Shorts subtitles at `timeSec`.
 */
export function evaluateActiveSubtitles(
  subtitles: readonly SubtitleCue[] | undefined,
  timeSec: number
): SubtitleCue[] {
  if (!subtitles || subtitles.length === 0) return [];
  return subtitles.filter(
    (cue) => timeSec >= cue.startTime && timeSec < cue.endTime
  );
}

/**
 * Evaluates the camera pan/zoom keyframe track at timestamp `timeSec`.
 */
export function evaluateCameraTrack(
  cameraKeyframes: readonly CameraKeyframe[],
  timeSec: number,
  canvasWidth: number = TOKENS.canvas.width,
  canvasHeight: number = TOKENS.canvas.height
): EvaluatedCamera {
  if (cameraKeyframes.length === 0) {
    return { x: 0, y: 0, zoom: 1, transform: '' };
  }

  const evalCam = interpolateKeyframes(cameraKeyframes, timeSec, [
    'x',
    'y',
    'zoom',
  ]);
  const x = evalCam.x ?? 0;
  const y = evalCam.y ?? 0;
  const zoom = evalCam.zoom ?? 1;

  const cx = canvasWidth / 2;
  const cy = canvasHeight / 2;
  const tx = round2(cx - (cx + x) * zoom);
  const ty = round2(cy - (cy + y) * zoom);
  const transform = svgTransform({ x: tx, y: ty, scale: zoom });

  return { x, y, zoom, transform };
}

const NODE_NUMERIC_KEYS: ReadonlyArray<keyof NodeKeyframe> = [
  'x',
  'y',
  'rotate',
  'scale',
  'opacity',
  'headTilt',
  'centerLat',
  'centerLon',
  'zoom',
  'arrowProgress',
];

function evaluateSingleNode(
  node: SceneNode,
  keyframes: readonly NodeKeyframe[],
  timeSec: number
): EvaluatedNodeState {
  let mergedDiscrete: Partial<NodeKeyframe> = {};
  for (const kf of keyframes) {
    if (kf.time <= timeSec + 1e-6) {
      mergedDiscrete = { ...mergedDiscrete, ...kf };
    } else {
      break;
    }
  }

  const interp = interpolateKeyframes(keyframes, timeSec, NODE_NUMERIC_KEYS);
  const combined: Partial<NodeKeyframe> = { ...mergedDiscrete, ...interp };
  for (const key of NODE_NUMERIC_KEYS) {
    const numVal = interpolateNumericProp(keyframes, timeSec, key);
    if (numVal !== undefined) {
      (combined as Record<keyof NodeKeyframe, unknown>)[key] = numVal;
    }
  }

  const x = combined.x ?? node.x;
  const y = combined.y ?? node.y;
  const rotate = combined.rotate ?? node.rotate ?? 0;
  const scale = combined.scale ?? node.scale ?? 1;
  const flipX = combined.flipX ?? node.flipX ?? false;
  const opacity = clamp01(combined.opacity ?? node.opacity ?? 1);
  const visible = combined.visible ?? node.visible ?? true;

  let state =
    combined.state ?? (node.type === 'character' ? node.state : undefined);
  const expression =
    combined.expression ??
    (node.type === 'character' ? node.expression : undefined);
  const facingAngle =
    combined.facingAngle ??
    (node.type === 'character' ? node.facingAngle : undefined);
  let armPose =
    combined.armPose ??
    (node.type === 'character' ? node.armPose : undefined);
  let leftArmPose =
    combined.leftArmPose ??
    (node.type === 'character' ? node.leftArmPose : undefined);
  let rightArmPose =
    combined.rightArmPose ??
    (node.type === 'character' ? node.rightArmPose : undefined);

  if (
    node.type === 'character' &&
    keyframes.length > 0 &&
    !isNodeActivelyTranslating(keyframes, timeSec)
  ) {
    if (state === 'marching') state = 'idle';
    if (armPose === 'running_pump') armPose = 'relaxed';
    if (leftArmPose === 'running_pump') leftArmPose = 'relaxed';
    if (rightArmPose === 'running_pump') rightArmPose = 'relaxed';
  }
  const headTilt =
    combined.headTilt ??
    (node.type === 'character' ? node.headTilt : undefined);
  const censoredImpact =
    combined.censoredImpact ??
    (node.type === 'character' ? node.censoredImpact : undefined);
  const speechText =
    combined.speechText !== undefined
      ? combined.speechText
      : node.type === 'character'
      ? node.speechText
      : undefined;
  const speechStyle =
    combined.speechStyle ??
    (node.type === 'character' ? node.speechStyle : undefined);
  const speechTail =
    combined.speechTail ??
    (node.type === 'character' ? node.speechTail : undefined);
  const isSpeaking =
    combined.isSpeaking ??
    (node.type === 'character'
      ? node.isSpeaking ??
        (Boolean(speechText && speechText.trim().length > 0) &&
          speechStyle !== 'thought')
      : undefined);

  const centerLat =
    combined.centerLat ??
    (node.type === 'map' ? node.viewport.centerLat : undefined);
  const centerLon =
    combined.centerLon ??
    (node.type === 'map' ? node.viewport.centerLon : undefined);
  const zoom =
    combined.zoom ?? (node.type === 'map' ? node.viewport.zoom : undefined);
  const arrowProgress = combined.arrowProgress;
  const arrowProgressById = interpolateArrowProgressMaps(keyframes, timeSec);

  const text =
    combined.text ??
    (node.type === 'annotation' || node.type === 'prop' ? node.text : undefined);
  const bubbleStyle =
    combined.bubbleStyle ??
    (node.type === 'annotation' ? node.bubbleStyle : undefined);
  const tailDirection =
    combined.tailDirection ??
    (node.type === 'annotation' ? node.tailDirection : undefined);

  return {
    id: node.id,
    x,
    y,
    rotate,
    scale,
    flipX,
    opacity,
    visible,
    state,
    expression,
    facingAngle,
    armPose,
    leftArmPose,
    rightArmPose,
    headTilt,
    censoredImpact,
    isSpeaking,
    speechText,
    speechStyle,
    speechTail,
    centerLat,
    centerLon,
    zoom,
    arrowProgress,
    arrowProgressById,
    text,
    bubbleStyle,
    tailDirection,
    transform: svgTransform({ x, y, rotate, scale, flipX }),
  };
}

/**
 * Evaluates the entire declarative SceneDefinition at playback timestamp `timeSec`
 * using the smooth 30 FPS clock (`evaluateClock`) and easing curves.
 */
export function evaluateSceneAtTime(
  scene: SceneDefinition,
  timeSec: number,
  fps: number = scene.fps ?? TOKENS.timing.fps
): EvaluatedSceneFrame {
  const clock = evaluateClock(timeSec, fps, scene.durationSec);
  const evalTime = clock.quantizedTimeSec;

  const activeAct = evaluateActiveAct(scene.acts, evalTime);
  const activeSubtitles = evaluateActiveSubtitles(scene.subtitles, evalTime);
  const dateLabel =
    activeAct?.dateLabel !== undefined ? activeAct.dateLabel : scene.dateLabel;

  const camera = evaluateCameraTrack(
    scene.camera ?? [],
    evalTime,
    scene.width ?? TOKENS.canvas.width,
    scene.height ?? TOKENS.canvas.height
  );

  const trackMap = new Map<string, readonly NodeKeyframe[]>();
  for (const track of scene.timeline) {
    trackMap.set(track.nodeId, track.keyframes);
  }

  const nodes: Record<string, EvaluatedNodeState> = {};
  for (const node of scene.nodes) {
    const kfs = trackMap.get(node.id) ?? [];
    nodes[node.id] = evaluateSingleNode(node, kfs, evalTime);
  }

  return {
    clock,
    activeAct,
    caption: activeAct?.caption,
    dateLabel,
    activeSubtitles,
    camera,
    nodes,
  };
}

import { TOKENS } from '../../theme/tokens';
import { oscillate } from '../../engine/clock';
import { inkStrokeAttrs, round2, svgEl, svgTransform } from '../../engine/svgUtils';
import type { CharacterRenderOptions } from './types';
import {
  getFacingMetrics,
  renderCensoredImpactOverlay,
  renderOverSimplifiedHead,
  renderOverSimplifiedTorso,
  renderStickArms,
  resolveMouthFrameIndex,
} from './shared';

/**
 * Renders an OverSimplified / MapLore historical leader (`'leader'`):
 * frock coat or ceremonial uniform, diagonal sash & medals, peaked cap / top hat / crown / hair,
 * optional mustache/glasses, multi-angle orientation, expressive curved arms,
 * head tilt, and stepped 8 FPS speaking mouth.
 */
export function renderHistoricalLeader(
  options: CharacterRenderOptions
): string {
  const {
    state,
    expression = 'determined',
    facingAngle = 'front',
    armPose,
    leftArmPose,
    rightArmPose,
    headTilt = 0,
    frameIndex = 0,
    fps = TOKENS.timing.fps,
    flagCode,
    uniformColor = TOKENS.colors.navyUniform,
    helmetStyle = 'peaked_cap',
    glasses = false,
    mustache = false,
    hairStyle = 'slick',
    hairColor = TOKENS.colors.hairDark,
    tieColor = TOKENS.colors.stampRed,
    isSpeaking = false,
  } = options;

  const facing = getFacingMetrics(facingAngle);
  const mouthFrameIndex = resolveMouthFrameIndex(
    options.mouthFrameIndex,
    frameIndex,
    fps
  );

  const timeSec = frameIndex / Math.max(1, fps);
  const isRunning =
    armPose === 'running_pump' ||
    leftArmPose === 'running_pump' ||
    rightArmPose === 'running_pump' ||
    state === 'marching';
  const legSwing = isRunning ? oscillate(timeSec, 0.34, 18) : 0;

  // Ground shadow
  const shadow = svgEl('ellipse', {
    cx: 0,
    cy: 2,
    rx: round2(22 * facing.torsoWidthScale),
    ry: 5.5,
    fill: '#000000',
    opacity: 0.22,
  });

  // Frock-coat tails + boots
  const legOffset = facing.isSide ? 5 : 9;
  const bootShift = facing.dir < 0 ? -7 : -5;
  const legs = svgEl('g', { 'data-part': 'leader-legs' }, [
    svgEl(
      'g',
      { transform: svgTransform({ x: -legOffset, y: -25, rotate: legSwing }) },
      [
        svgEl('rect', {
          x: -5,
          y: 0,
          width: 10,
          height: 21,
          rx: 2,
          fill: '#232220',
          ...inkStrokeAttrs({ strokeWidth: 2.3 }),
        }),
        svgEl('rect', {
          x: bootShift,
          y: 19,
          width: 12,
          height: 6,
          rx: 2,
          fill: TOKENS.colors.inkOutline,
        }),
      ]
    ),
    svgEl(
      'g',
      { transform: svgTransform({ x: legOffset, y: -25, rotate: -legSwing }) },
      [
        svgEl('rect', {
          x: -5,
          y: 0,
          width: 10,
          height: 21,
          rx: 2,
          fill: '#232220',
          ...inkStrokeAttrs({ strokeWidth: 2.3 }),
        }),
        svgEl('rect', {
          x: bootShift,
          y: 19,
          width: 12,
          height: 6,
          rx: 2,
          fill: TOKENS.colors.inkOutline,
        }),
      ]
    ),
  ]);

  // Ceremonial frock coat / uniform with sash, medals, buttons & lapel flag
  const torso = renderOverSimplifiedTorso({
    x: 0,
    y: -23,
    width: 40,
    height: 50,
    color: uniformColor,
    sashColor: tieColor,
    medals: true,
    buttons: true,
    belt: true,
    lapelFlagCode: flagCode,
    facingAngle,
  });

  // Expressive curved Bezier arms (baton when pointing, telegram when holding_paper)
  const armOpts = {
    state,
    armPose,
    leftArmPose,
    rightArmPose,
    facingAngle,
    frameIndex,
    fps,
    shoulderY: -65,
    halfWidth: 20,
    holdingItem:
      state === 'holding_paper' ||
      armPose === 'holding_paper' ||
      leftArmPose === 'holding_paper' ||
      rightArmPose === 'holding_paper'
        ? ('telegram' as const)
        : state === 'pointing'
        ? ('baton' as const)
        : ('none' as const),
  };
  const backArms = renderStickArms({ ...armOpts, layer: 'back' });
  const frontArms = renderStickArms({ ...armOpts, layer: 'front' });

  const activeCensor = options.censoredImpact ?? 'none';
  const isHeadCensored =
    activeCensor === 'head_blur' || activeCensor === 'mosaic_head';

  const headOrCensor = isHeadCensored
    ? renderCensoredImpactOverlay(activeCensor, {
        cx: 0,
        headCy: -94,
        torsoCy: -48,
        helmetStyle,
        uniformColor,
        flagCode,
        facingAngle,
      })
    : renderOverSimplifiedHead({
        cx: 0,
        cy: -94,
        radius: 22,
        expression,
        facingAngle,
        headTilt,
        isSpeaking,
        mouthFrameIndex,
        frameIndex,
        fps,
        hairStyle,
        hairColor,
        glasses,
        mustache,
        helmetStyle,
        flagCode,
        helmetColor: uniformColor,
      });

  const torsoCensor =
    activeCensor === 'torso_blur'
      ? renderCensoredImpactOverlay('torso_blur', {
          cx: 0,
          headCy: -94,
          torsoCy: -48,
        })
      : '';

  return svgEl(
    'g',
    {
      'data-character': 'leader',
      'data-state': state,
      'data-facing': facingAngle,
    },
    [shadow, legs, torso, torsoCensor, backArms, headOrCensor, frontArms]
  );
}

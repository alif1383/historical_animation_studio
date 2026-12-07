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
 * Renders an OverSimplified / MapLore diplomatic/intelligence officer (`'officer'`):
 * tailored tunic with lapels, breast pockets, buttons, tie, lapel flag pin,
 * optional round glasses, hair style, mustache, multi-angle orientation,
 * expressive curved arms, and head tilt.
 */
export function renderHistoricalOfficer(
  options: CharacterRenderOptions
): string {
  const {
    state,
    expression = 'neutral',
    facingAngle = 'front',
    armPose,
    leftArmPose,
    rightArmPose,
    headTilt = 0,
    frameIndex = 0,
    fps = TOKENS.timing.fps,
    flagCode,
    uniformColor = TOKENS.colors.navyUniform,
    helmetStyle = 'none',
    glasses = false,
    mustache = false,
    hairStyle = 'side_part',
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
  const runBob = isRunning ? Math.abs(oscillate(timeSec, 0.34, 3)) : 0;

  // Ground shadow
  const shadow = svgEl('ellipse', {
    cx: 0,
    cy: 2,
    rx: round2(21 * facing.torsoWidthScale),
    ry: 5.5,
    fill: '#000000',
    opacity: 0.2,
  });

  // Tailored trousers & dress shoes adapted to facingAngle
  const legOffset = facing.isSide ? 5 : 8.5;
  const shoeShift = facing.dir < 0 ? -7 : -5;
  const legs = svgEl('g', { 'data-part': 'officer-legs' }, [
    svgEl(
      'g',
      { transform: svgTransform({ x: -legOffset, y: -24, rotate: legSwing }) },
      [
        svgEl('rect', {
          x: -4.5,
          y: 0,
          width: 9,
          height: 20,
          rx: 2,
          fill: uniformColor,
          ...inkStrokeAttrs({ strokeWidth: 2.3 }),
        }),
        svgEl('rect', {
          x: shoeShift,
          y: 19,
          width: 12,
          height: 5.5,
          rx: 2,
          fill: TOKENS.colors.inkOutline,
        }),
      ]
    ),
    svgEl(
      'g',
      { transform: svgTransform({ x: legOffset, y: -24, rotate: -legSwing }) },
      [
        svgEl('rect', {
          x: -4.5,
          y: 0,
          width: 9,
          height: 20,
          rx: 2,
          fill: uniformColor,
          ...inkStrokeAttrs({ strokeWidth: 2.3 }),
        }),
        svgEl('rect', {
          x: shoeShift,
          y: 19,
          width: 12,
          height: 5.5,
          rx: 2,
          fill: TOKENS.colors.inkOutline,
        }),
      ]
    ),
  ]);

  // Tailored tunic torso with lapels, breast pockets, buttons, tie & circular lapel flag pin
  const torso = renderOverSimplifiedTorso({
    x: 0,
    y: -22,
    width: 38,
    height: 48,
    color: uniformColor,
    tieColor,
    lapels: true,
    pockets: true,
    buttons: true,
    lapelFlagCode: flagCode,
    facingAngle,
  });

  // Expressive curved Bezier arms + optional telegram/pointer
  const armOpts = {
    state,
    armPose,
    leftArmPose,
    rightArmPose,
    facingAngle,
    frameIndex,
    fps,
    shoulderY: -62,
    halfWidth: 19,
    holdingItem:
      state === 'holding_paper' ||
      armPose === 'holding_paper' ||
      leftArmPose === 'holding_paper' ||
      rightArmPose === 'holding_paper'
        ? ('telegram' as const)
        : state === 'pointing'
        ? ('pointer' as const)
        : ('none' as const),
  };
  const backArms = renderStickArms({ ...armOpts, layer: 'back' });
  const frontArms = renderStickArms({ ...armOpts, layer: 'front' });

  const activeCensor = options.censoredImpact ?? 'none';
  const isHeadCensored =
    activeCensor === 'head_blur' || activeCensor === 'mosaic_head';

  // Circular peach gradient head + glasses / mustache / hair / 8 FPS mouth / headTilt (or censored blast)
  const headOrCensor = isHeadCensored
    ? renderCensoredImpactOverlay(activeCensor, {
        cx: 0,
        headCy: -91,
        torsoCy: -46,
        helmetStyle,
        uniformColor,
        flagCode,
        facingAngle,
      })
    : renderOverSimplifiedHead({
        cx: 0,
        cy: -91,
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
          headCy: -91,
          torsoCy: -46,
        })
      : '';

  return svgEl(
    'g',
    {
      'data-character': 'officer',
      'data-state': state,
      'data-facing': facingAngle,
      transform: runBob !== 0 ? svgTransform({ y: -runBob }) : undefined,
    },
    [shadow, legs, torso, torsoCensor, backArms, headOrCensor, frontArms]
  );
}

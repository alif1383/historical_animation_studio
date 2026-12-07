import { TOKENS } from '../../theme/tokens';
import { oscillate } from '../../engine/clock';
import {
  inkPath,
  inkStrokeAttrs,
  round2,
  svgEl,
  svgTransform,
} from '../../engine/svgUtils';
import type { ArmPose, CharacterExpression, FacingAngle } from '../../engine/schema';
import type { CharacterRenderOptions } from './types';
import {
  getFacingMetrics,
  renderCensoredImpactOverlay,
  renderOverSimplifiedHead,
  renderOverSimplifiedTorso,
  renderStickArms,
  resolveMouthFrameIndex,
} from './shared';

interface SoldierInstanceOverrides {
  facingAngle?: FacingAngle;
  expression?: CharacterExpression;
  armPose?: ArmPose;
  rifleFront?: boolean;
}

function renderSingleSoldier(
  options: CharacterRenderOptions,
  offsetX: number,
  offsetY: number,
  localScale: number,
  indexOffset: number,
  overrides: SoldierInstanceOverrides = {}
): string {
  const {
    state,
    frameIndex = 0,
    fps = TOKENS.timing.fps,
    flagCode,
    uniformColor = TOKENS.colors.khakiOlive,
    helmetStyle = 'brodie',
    glasses = false,
    mustache = false,
    hairStyle = 'short',
    hairColor = TOKENS.colors.hairDark,
    headTilt = 0,
    isSpeaking = false,
  } = options;

  const expression = overrides.expression ?? options.expression ?? 'neutral';
  const facingAngle = overrides.facingAngle ?? options.facingAngle ?? 'front';
  const armPose = overrides.armPose ?? options.armPose;
  const facing = getFacingMetrics(facingAngle);

  const mouthFrameIndex = resolveMouthFrameIndex(
    options.mouthFrameIndex,
    frameIndex,
    fps
  );

  const timeSec = frameIndex / Math.max(1, fps);
  const isMarching =
    state === 'marching' ||
    armPose === 'running_pump' ||
    options.leftArmPose === 'running_pump' ||
    options.rightArmPose === 'running_pump';
  const walkBob = isMarching
    ? Math.abs(oscillate(timeSec, 0.55, 2.8, indexOffset * 0.14))
    : 0;
  const legSwing = isMarching
    ? oscillate(timeSec, 0.55, 16, indexOffset * 0.14)
    : 0;

  const { woodDark, cabinetGrey } = TOKENS.colors;

  // Ground shadow
  const shadow = svgEl('ellipse', {
    cx: 0,
    cy: 2,
    rx: round2(19 * facing.torsoWidthScale),
    ry: 5,
    fill: '#000000',
    opacity: 0.2,
  });

  // Legs + boots adapted to facing angle
  const legSpread = facing.isSide ? 4.5 : 7;
  const bootOffsetX = facing.dir < 0 ? -6.5 : -4.5;
  const legs = svgEl('g', { 'data-part': 'soldier-legs' }, [
    svgEl(
      'g',
      { transform: svgTransform({ x: -legSpread, y: -22, rotate: legSwing }) },
      [
        svgEl('rect', {
          x: -4,
          y: 0,
          width: 8,
          height: 17,
          rx: 2,
          fill: uniformColor,
          ...inkStrokeAttrs({ strokeWidth: 2.2 }),
        }),
        svgEl('rect', {
          x: bootOffsetX,
          y: 16,
          width: 11,
          height: 6,
          rx: 2,
          fill: '#2B2420',
          ...inkStrokeAttrs({ strokeWidth: 2 }),
        }),
      ]
    ),
    svgEl(
      'g',
      { transform: svgTransform({ x: legSpread, y: -22, rotate: -legSwing }) },
      [
        svgEl('rect', {
          x: -4,
          y: 0,
          width: 8,
          height: 17,
          rx: 2,
          fill: uniformColor,
          ...inkStrokeAttrs({ strokeWidth: 2.2 }),
        }),
        svgEl('rect', {
          x: bootOffsetX,
          y: 16,
          width: 11,
          height: 6,
          rx: 2,
          fill: '#2B2420',
          ...inkStrokeAttrs({ strokeWidth: 2 }),
        }),
      ]
    ),
  ]);

  // Rifle with bayonet — held diagonally across torso when holding_rifle / squad, or slung on shoulder
  const holdRifleFront =
    overrides.rifleFront ||
    armPose === 'holding_rifle' ||
    options.leftArmPose === 'holding_rifle' ||
    options.rightArmPose === 'holding_rifle';

  const rifleAngle = holdRifleFront
    ? facing.dir < 0
      ? 36
      : -36
    : state === 'pointing'
    ? -24
    : isMarching
    ? -14
    : -8;

  const rifleTransform = holdRifleFront
    ? svgTransform({ x: facing.dir < 0 ? -4 : 4, y: -42, rotate: rifleAngle })
    : svgTransform({ x: 14 * facing.torsoWidthScale, y: -36, rotate: rifleAngle });

  const rifle = svgEl(
    'g',
    {
      'data-part': 'rifle',
      transform: rifleTransform,
    },
    [
      // Wooden stock & fore-end
      inkPath('M -3 18 L 1 -28 L 5 -28 L 3 18 Z', woodDark, {
        strokeWidth: 1.8,
      }),
      // Steel barrel
      svgEl('line', {
        x1: 3,
        y1: -28,
        x2: 5,
        y2: -50,
        stroke: cabinetGrey,
        'stroke-width': 2.6,
        'stroke-linecap': 'round',
      }),
      // Bayonet blade
      inkPath('M 4.5 -48 L 6 -62 L 8.5 -48 Z', '#CBD5E1', {
        strokeWidth: 1.4,
      }),
    ]
  );

  // Rectangular shaded torso with belt + shoulder flag patch
  const torso = renderOverSimplifiedTorso({
    x: 0,
    y: -20,
    width: 34,
    height: 44,
    color: uniformColor,
    belt: true,
    buttons: true,
    shoulderFlagCode: flagCode,
    facingAngle,
  });

  // Expressive curved Bezier arms
  const armOpts = {
    state,
    armPose,
    leftArmPose: options.leftArmPose,
    rightArmPose: options.rightArmPose,
    facingAngle,
    frameIndex: frameIndex + indexOffset * 4,
    fps,
    shoulderY: -57,
    halfWidth: 17,
  };
  const backArms = renderStickArms({ ...armOpts, layer: 'back' });
  const frontArms = renderStickArms({ ...armOpts, layer: 'front' });

  const activeCensor =
    indexOffset === 0 ? options.censoredImpact ?? 'none' : 'none';
  const isHeadCensored =
    activeCensor === 'head_blur' || activeCensor === 'mosaic_head';

  // Circular peach gradient head + historical helmet + headTilt (or censored blast silhouette)
  const headOrCensor = isHeadCensored
    ? renderCensoredImpactOverlay(activeCensor, {
        cx: 0,
        headCy: -84,
        torsoCy: -42,
        helmetStyle,
        uniformColor,
        flagCode,
        facingAngle,
      })
    : renderOverSimplifiedHead({
        cx: 0,
        cy: -84,
        radius: 21,
        expression,
        facingAngle,
        headTilt,
        isSpeaking: isSpeaking && indexOffset === 0,
        mouthFrameIndex,
        frameIndex: frameIndex + indexOffset * 7,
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
          headCy: -84,
          torsoCy: -42,
        })
      : '';

  const layerOrder = holdRifleFront
    ? [shadow, legs, torso, torsoCensor, rifle, backArms, headOrCensor, frontArms]
    : [shadow, legs, rifle, torso, torsoCensor, backArms, headOrCensor, frontArms];

  return svgEl(
    'g',
    {
      'data-part': 'soldier-unit',
      'data-facing': facingAngle,
      'data-expression': expression,
      transform: svgTransform({
        x: offsetX,
        y: round2(offsetY - walkBob),
        scale: localScale,
      }),
    },
    layerOrder
  );
}

/**
 * Renders 1..3 side-by-side OverSimplified / MapLore historical soldiers (`'soldier'`).
 * When `squadCount === 3`, stages the trio with distinct multi-angle orientations,
 * angry/determined/worried expressions, and angled crossed rifles held across their torsos.
 */
export function renderHistoricalSoldier(
  options: CharacterRenderOptions
): string {
  const count = Math.max(1, Math.min(3, Math.round(options.squadCount ?? 1)));

  if (count === 1) {
    return svgEl(
      'g',
      {
        'data-character': 'soldier',
        'data-state': options.state,
        'data-squad-count': '1',
      },
      [renderSingleSoldier(options, 0, 0, 1, 0)]
    );
  }

  const units: string[] = [];
  if (count === 2) {
    units.push(
      renderSingleSoldier(options, -24, -4, 0.94, 1, {
        facingAngle: options.facingAngle ?? 'three_quarter_right',
        armPose: options.armPose ?? 'holding_rifle',
        rifleFront: true,
      })
    );
    units.push(
      renderSingleSoldier(options, 22, 0, 1, 0, {
        facingAngle: options.facingAngle ?? 'three_quarter_left',
        armPose: options.armPose ?? 'holding_rifle',
        rifleFront: true,
      })
    );
  } else {
    // 3 side-by-side soldiers with distinct multi-angle staging & crossed front rifles
    units.push(
      renderSingleSoldier(options, -44, -6, 0.94, 1, {
        facingAngle: 'three_quarter_right',
        expression: 'angry',
        armPose: options.armPose ?? 'holding_rifle',
        rifleFront: true,
      })
    );
    units.push(
      renderSingleSoldier(options, 44, -6, 0.94, 2, {
        facingAngle: 'three_quarter_left',
        expression: 'worried',
        armPose: options.armPose ?? 'holding_rifle',
        rifleFront: true,
      })
    );
    units.push(
      renderSingleSoldier(options, 0, 0, 1, 0, {
        facingAngle: options.facingAngle ?? 'front',
        expression: options.expression ?? 'determined',
        armPose: options.armPose ?? 'holding_rifle',
        rifleFront: true,
      })
    );
  }

  return svgEl(
    'g',
    {
      'data-character': 'soldier',
      'data-state': options.state,
      'data-squad-count': String(count),
    },
    units
  );
}

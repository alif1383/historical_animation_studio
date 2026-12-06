import { TOKENS } from '../../theme/tokens';
import { oscillate } from '../../engine/clock';
import {
  inkPath,
  inkStrokeAttrs,
  round2,
  svgEl,
  svgTransform,
} from '../../engine/svgUtils';
import type { CharacterRenderOptions } from './types';
import {
  renderOverSimplifiedHead,
  renderOverSimplifiedTorso,
  renderStickArms,
  resolveMouthFrameIndex,
} from './shared';

function renderSingleSoldier(
  options: CharacterRenderOptions,
  offsetX: number,
  offsetY: number,
  localScale: number,
  indexOffset: number
): string {
  const {
    state,
    expression = 'neutral',
    frameIndex = 0,
    fps = TOKENS.timing.fps,
    flagCode,
    uniformColor = TOKENS.colors.khakiOlive,
    helmetStyle = 'brodie',
    glasses = false,
    mustache = false,
    hairStyle = 'short',
    hairColor = TOKENS.colors.hairDark,
    isSpeaking = false,
  } = options;

  const mouthFrameIndex = resolveMouthFrameIndex(
    options.mouthFrameIndex,
    frameIndex,
    fps
  );

  const timeSec = frameIndex / Math.max(1, fps);
  const isMarching = state === 'marching';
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
    rx: 19,
    ry: 5,
    fill: '#000000',
    opacity: 0.2,
  });

  // Legs + boots
  const legs = svgEl('g', { 'data-part': 'soldier-legs' }, [
    svgEl(
      'g',
      { transform: svgTransform({ x: -7, y: -22, rotate: legSwing }) },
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
          x: -4.5,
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
      { transform: svgTransform({ x: 7, y: -22, rotate: -legSwing }) },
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
          x: -4.5,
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

  // Rifle with bayonet slung diagonally or held at ready
  const rifleAngle = state === 'pointing' ? -24 : isMarching ? -14 : -8;
  const rifle = svgEl(
    'g',
    {
      'data-part': 'rifle',
      transform: svgTransform({ x: 14, y: -36, rotate: rifleAngle }),
    },
    [
      // Wooden stock & fore-end
      inkPath('M -3 16 L 1 -28 L 5 -28 L 3 16 Z', woodDark, {
        strokeWidth: 1.8,
      }),
      // Steel barrel
      svgEl('line', {
        x1: 3,
        y1: -28,
        x2: 5,
        y2: -48,
        stroke: cabinetGrey,
        'stroke-width': 2.6,
        'stroke-linecap': 'round',
      }),
      // Bayonet blade
      inkPath('M 4.5 -46 L 6 -60 L 8.5 -46 Z', '#CBD5E1', {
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
  });

  // Stick arms
  const arms = renderStickArms({
    state,
    frameIndex: frameIndex + indexOffset * 4,
    fps,
    shoulderY: -57,
    halfWidth: 17,
  });

  // Circular peach gradient head + historical helmet
  const head = renderOverSimplifiedHead({
    cx: 0,
    cy: -84,
    radius: 21,
    expression,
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

  return svgEl(
    'g',
    {
      'data-part': 'soldier-unit',
      transform: svgTransform({
        x: offsetX,
        y: round2(offsetY - walkBob),
        scale: localScale,
      }),
    },
    [shadow, legs, rifle, torso, arms, head]
  );
}

/**
 * Renders 1..3 side-by-side OverSimplified / MapLore historical soldiers (`'soldier'`).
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
    units.push(renderSingleSoldier(options, -24, -4, 0.94, 1));
    units.push(renderSingleSoldier(options, 22, 0, 1, 0));
  } else {
    // 3 side-by-side soldiers with subtle V-depth staging (back flanks, center forward)
    units.push(renderSingleSoldier(options, -42, -8, 0.92, 1));
    units.push(renderSingleSoldier(options, 42, -8, 0.92, 2));
    units.push(renderSingleSoldier(options, 0, 0, 1, 0));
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

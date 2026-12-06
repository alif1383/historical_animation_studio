import { TOKENS } from '../../theme/tokens';
import { inkStrokeAttrs, svgEl, svgTransform } from '../../engine/svgUtils';
import type { CharacterRenderOptions } from './types';
import {
  renderOverSimplifiedHead,
  renderOverSimplifiedTorso,
  renderStickArms,
  resolveMouthFrameIndex,
} from './shared';

/**
 * Renders an OverSimplified / MapLore diplomatic/intelligence officer (`'officer'`):
 * suit/tunic with tie, lapel flag pin, optional round glasses, hair style, mustache,
 * gesturing stick arms, and optional held telegram/pointer.
 */
export function renderHistoricalOfficer(
  options: CharacterRenderOptions
): string {
  const {
    state,
    expression = 'neutral',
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

  const mouthFrameIndex = resolveMouthFrameIndex(
    options.mouthFrameIndex,
    frameIndex,
    fps
  );

  // Ground shadow
  const shadow = svgEl('ellipse', {
    cx: 0,
    cy: 2,
    rx: 21,
    ry: 5.5,
    fill: '#000000',
    opacity: 0.2,
  });

  // Tailored trousers & dress shoes
  const legs = svgEl('g', { 'data-part': 'officer-legs' }, [
    svgEl('rect', {
      x: -13,
      y: -24,
      width: 9,
      height: 20,
      rx: 2,
      fill: uniformColor,
      ...inkStrokeAttrs({ strokeWidth: 2.3 }),
    }),
    svgEl('rect', {
      x: 4,
      y: -24,
      width: 9,
      height: 20,
      rx: 2,
      fill: uniformColor,
      ...inkStrokeAttrs({ strokeWidth: 2.3 }),
    }),
    svgEl('rect', {
      x: -14,
      y: -5,
      width: 12,
      height: 5.5,
      rx: 2,
      fill: TOKENS.colors.inkOutline,
    }),
    svgEl('rect', {
      x: 3,
      y: -5,
      width: 12,
      height: 5.5,
      rx: 2,
      fill: TOKENS.colors.inkOutline,
    }),
  ]);

  // Suit torso with white shirt, tie & circular lapel flag pin
  const torso = renderOverSimplifiedTorso({
    x: 0,
    y: -22,
    width: 38,
    height: 48,
    color: uniformColor,
    tieColor,
    lapelFlagCode: flagCode,
    buttons: false,
  });

  // Gesturing stick arms + optional telegram/pointer
  const arms = renderStickArms({
    state,
    frameIndex,
    fps,
    shoulderY: -62,
    halfWidth: 19,
    holdingItem:
      state === 'holding_paper'
        ? 'telegram'
        : state === 'pointing'
        ? 'pointer'
        : 'none',
  });

  // Circular peach gradient head + glasses / mustache / hair / 8 FPS mouth
  const head = renderOverSimplifiedHead({
    cx: 0,
    cy: -91,
    radius: 22,
    expression,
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

  return svgEl(
    'g',
    {
      'data-character': 'officer',
      'data-state': state,
      transform: svgTransform({}),
    },
    [shadow, legs, torso, arms, head]
  );
}

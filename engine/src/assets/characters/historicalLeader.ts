import { TOKENS } from '../../theme/tokens';
import { inkStrokeAttrs, svgEl } from '../../engine/svgUtils';
import type { CharacterRenderOptions } from './types';
import {
  renderOverSimplifiedHead,
  renderOverSimplifiedTorso,
  renderStickArms,
  resolveMouthFrameIndex,
} from './shared';

/**
 * Renders an OverSimplified / MapLore historical leader (`'leader'`):
 * frock coat or ceremonial uniform, diagonal sash & medals, peaked cap / top hat / crown / hair,
 * optional mustache/glasses, and stepped 8 FPS speaking mouth.
 */
export function renderHistoricalLeader(
  options: CharacterRenderOptions
): string {
  const {
    state,
    expression = 'determined',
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

  const mouthFrameIndex = resolveMouthFrameIndex(
    options.mouthFrameIndex,
    frameIndex,
    fps
  );

  // Ground shadow
  const shadow = svgEl('ellipse', {
    cx: 0,
    cy: 2,
    rx: 22,
    ry: 5.5,
    fill: '#000000',
    opacity: 0.22,
  });

  // Frock-coat tails + boots
  const legs = svgEl('g', { 'data-part': 'leader-legs' }, [
    svgEl('rect', {
      x: -14,
      y: -25,
      width: 10,
      height: 21,
      rx: 2,
      fill: '#232220',
      ...inkStrokeAttrs({ strokeWidth: 2.3 }),
    }),
    svgEl('rect', {
      x: 4,
      y: -25,
      width: 10,
      height: 21,
      rx: 2,
      fill: '#232220',
      ...inkStrokeAttrs({ strokeWidth: 2.3 }),
    }),
    svgEl('rect', {
      x: -15,
      y: -6,
      width: 12,
      height: 6,
      rx: 2,
      fill: TOKENS.colors.inkOutline,
    }),
    svgEl('rect', {
      x: 3,
      y: -6,
      width: 12,
      height: 6,
      rx: 2,
      fill: TOKENS.colors.inkOutline,
    }),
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
  });

  // Stick arms (baton when pointing, telegram when holding_paper)
  const arms = renderStickArms({
    state,
    frameIndex,
    fps,
    shoulderY: -65,
    halfWidth: 20,
    holdingItem:
      state === 'holding_paper'
        ? 'telegram'
        : state === 'pointing'
        ? 'baton'
        : 'none',
  });

  const head = renderOverSimplifiedHead({
    cx: 0,
    cy: -94,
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
      'data-character': 'leader',
      'data-state': state,
    },
    [shadow, legs, torso, arms, head]
  );
}

import { svgEl, svgTransform } from '../../engine/svgUtils';
import type { CharacterKind, CharacterState, HelmetStyle } from '../../engine/schema';
import type { CharacterRenderOptions } from './types';
import { renderSpeechBubble } from './shared';
import { renderHistoricalSoldier } from './historicalSoldier';
import { renderHistoricalOfficer } from './historicalOfficer';
import { renderHistoricalLeader } from './historicalLeader';
import { renderCrowdFormation } from './crowdFormation';

export type { CharacterRenderOptions, SpeechBubbleOptions } from './types';
export {
  resolveMouthFrameIndex,
  getFacingMetrics,
  renderOverSimplifiedTorso,
  renderOverSimplifiedHead,
  renderStickArms,
  renderSpeechBubble,
  renderAnnotation,
  renderCensoredImpactOverlay,
} from './shared';
export type { CensoredImpactOverlayOptions } from './shared';
export { renderHistoricalSoldier } from './historicalSoldier';
export { renderHistoricalOfficer } from './historicalOfficer';
export { renderHistoricalLeader } from './historicalLeader';
export { renderCrowdFormation } from './crowdFormation';

/**
 * Local `(x, y)` speech/thought bubble anchor directly above each character's head
 * relative to their ground-feet origin `(0, 0)`.
 */
export const CHARACTER_SPEECH_ANCHORS: Record<
  CharacterKind,
  { x: number; y: number }
> = {
  soldier: { x: 0, y: -116 },
  officer: { x: 0, y: -124 },
  leader: { x: 0, y: -132 },
  crowd_formation: { x: 0, y: -138 },
};

/**
 * Resolves the local `(x, y)` speech/thought bubble anchor for `kind`, adjusting
 * for tall hats/crowns on `leader` or multi-soldier spacing.
 */
export function getCharacterSpeechAnchor(
  kind: CharacterKind,
  options?: {
    state?: CharacterState;
    helmetStyle?: HelmetStyle;
    squadCount?: number;
  }
): { x: number; y: number } {
  const base = CHARACTER_SPEECH_ANCHORS[kind];
  if (kind === 'leader') {
    if (options?.helmetStyle === 'top_hat') {
      return { x: 0, y: -144 };
    }
    if (options?.helmetStyle === 'crown') {
      return { x: 0, y: -138 };
    }
  }
  return base;
}

/**
 * Renders any OverSimplified / MapLore historical character rig (`'soldier' | 'officer' | 'leader' | 'crowd_formation'`).
 */
export function renderCharacter(options: CharacterRenderOptions): string {
  const {
    id,
    x,
    y,
    scale,
    rotate,
    flipX,
    opacity,
    kind,
    speechText,
    speechStyle,
    speechTail,
  } = options;

  let inner = '';
  switch (kind) {
    case 'soldier':
      inner = renderHistoricalSoldier(options);
      break;
    case 'officer':
      inner = renderHistoricalOfficer(options);
      break;
    case 'leader':
      inner = renderHistoricalLeader(options);
      break;
    case 'crowd_formation':
      inner = renderCrowdFormation(options);
      break;
  }

  if (speechText && speechText.trim().length > 0) {
    const anchor = getCharacterSpeechAnchor(kind, {
      state: options.state,
      helmetStyle: options.helmetStyle,
      squadCount: options.squadCount,
    });
    const bubbleMarkup = renderSpeechBubble({
      x: anchor.x,
      y: anchor.y,
      text: speechText.trim(),
      bubbleStyle: speechStyle ?? 'speech',
      tailDirection: speechTail ?? 'bottom-center',
      anchorAtTailTip: true,
    });
    inner += svgEl(
      'g',
      {
        'data-part': 'character-speech',
        transform: flipX ? 'scale(-1, 1)' : undefined,
      },
      bubbleMarkup
    );
  }

  const transform = svgTransform({ x, y, scale, rotate, flipX });
  if (!id && !transform && opacity === undefined) {
    return inner;
  }

  return svgEl('g', { id, transform: transform || undefined, opacity }, inner);
}

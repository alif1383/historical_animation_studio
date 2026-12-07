import { svgEl, svgTransform } from '../../engine/svgUtils';
import type { PropRenderOptions } from './types';
import { renderBomberPlane } from './bomberPlane';
import { renderBattleship } from './battleship';
import { renderExplosionBurst } from './explosionBurst';
import { renderWaxEnvelope } from './waxEnvelope';
import { renderStampBanner } from './stampBanner';
import { renderStatCounter } from './statCounter';
import { renderCensorPatch } from './censorPatch';

export type { PropRenderOptions } from './types';
export { renderBomberPlane } from './bomberPlane';
export { renderBattleship } from './battleship';
export { renderExplosionBurst } from './explosionBurst';
export { renderWaxEnvelope } from './waxEnvelope';
export { renderStampBanner } from './stampBanner';
export { renderStatCounter } from './statCounter';
export { renderCensorPatch } from './censorPatch';

/**
 * Renders any declarative historical prop
 * (`'bomber_plane' | 'battleship' | 'explosion_burst' | 'wax_envelope' | 'stamp_banner' | 'stat_counter' | 'censor_patch'`).
 */
export function renderProp(options: PropRenderOptions): string {
  const { id, x, y, scale, rotate, flipX, opacity, kind } = options;

  // Strip outer transform props before calling individual renderer so transform isn't doubled
  const innerOpts: Partial<PropRenderOptions> = {
    kind: options.kind,
    text: options.text,
    variant: options.variant,
    color: options.color,
    secondaryColor: options.secondaryColor,
    flagCode: options.flagCode,
    frameIndex: options.frameIndex,
    fps: options.fps,
  };

  let inner = '';
  switch (kind) {
    case 'bomber_plane':
      inner = renderBomberPlane(innerOpts);
      break;
    case 'battleship':
      inner = renderBattleship(innerOpts);
      break;
    case 'explosion_burst':
      inner = renderExplosionBurst(innerOpts);
      break;
    case 'wax_envelope':
      inner = renderWaxEnvelope(innerOpts);
      break;
    case 'stamp_banner':
      inner = renderStampBanner(innerOpts);
      break;
    case 'stat_counter':
      inner = renderStatCounter(innerOpts);
      break;
    case 'censor_patch':
      inner = renderCensorPatch(innerOpts);
      break;
  }

  const transform = svgTransform({ x, y, scale, rotate, flipX });
  if (!id && !transform && opacity === undefined) {
    return inner;
  }
  return svgEl('g', { id, transform: transform || undefined, opacity }, inner);
}

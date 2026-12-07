import { TOKENS } from '../../theme/tokens';
import { svgEl, svgTransform } from '../../engine/svgUtils';
import type { BackdropRenderOptions } from './types';
import { renderWoodenBarracks } from './woodenBarracks';
import { renderWarRoomOffice } from './warRoomOffice';
import { renderInfographicBackdrop } from './infographicBackdrop';
import { renderDiplomaticHall } from './diplomaticHall';
import { renderBattlefield } from './battlefield';

export type { BackdropRenderOptions } from './types';
export { renderWoodenBarracks } from './woodenBarracks';
export { renderWarRoomOffice } from './warRoomOffice';
export { renderInfographicBackdrop } from './infographicBackdrop';
export { renderDiplomaticHall } from './diplomaticHall';
export { renderBattlefield } from './battlefield';

/**
 * Renders any 540x960 historical interior, outdoor battlefield, or studio backdrop
 * (`'wooden_barracks' | 'war_room_office' | 'infographic_backdrop' | 'diplomatic_hall' | 'battlefield' | 'solid'`).
 */
export function renderBackdrop(options: BackdropRenderOptions): string {
  const { id, x, y, scale, rotate, flipX, opacity, kind } = options;
  const width = options.width ?? TOKENS.canvas.width;
  const height = options.height ?? TOKENS.canvas.height;

  let inner = '';
  switch (kind) {
    case 'wooden_barracks':
      inner = renderWoodenBarracks(options);
      break;
    case 'war_room_office':
      inner = renderWarRoomOffice(options);
      break;
    case 'infographic_backdrop':
      inner = renderInfographicBackdrop(options);
      break;
    case 'diplomatic_hall':
      inner = renderDiplomaticHall(options);
      break;
    case 'battlefield':
      inner = renderBattlefield(options);
      break;
    case 'solid':
      inner = svgEl('rect', {
        'data-backdrop': 'solid',
        x: 0,
        y: 0,
        width,
        height,
        fill: options.primaryColor ?? TOKENS.colors.slateDeep,
      });
      break;
  }

  const transform = svgTransform({ x, y, scale, rotate, flipX });
  if (!id && !transform && opacity === undefined) {
    return inner;
  }

  return svgEl('g', { id, transform: transform || undefined, opacity }, inner);
}

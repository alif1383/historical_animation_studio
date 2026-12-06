import { TOKENS, svgUrl } from '../../theme/tokens';
import {
  inkPath,
  inkStrokeAttrs,
  svgEl,
  svgTransform,
} from '../../engine/svgUtils';
import type { PropRenderOptions } from './types';

/**
 * Renders a top-down historical battleship / dreadnought (`'battleship'`)
 * oriented facing `+X` (right, 0 deg).
 */
export function renderBattleship(
  options: Partial<PropRenderOptions> = {}
): string {
  const {
    color = TOKENS.colors.cabinetGrey,
    secondaryColor = TOKENS.colors.pureWhite,
  } = options;
  const { inkOutline, cabinetDark, woodPlank } = TOKENS.colors;

  // Bow & stern water wake
  const wake = svgEl('g', { 'data-part': 'wake', opacity: 0.78 }, [
    svgEl('path', {
      d: 'M 48 0 L 20 -16 M 48 0 L 20 16 M -40 -6 L -54 -12 M -40 6 L -54 12',
      fill: 'none',
      stroke: secondaryColor,
      'stroke-width': 2.2,
      'stroke-linecap': 'round',
    }),
  ]);

  // Steel hull
  const hull = inkPath(
    'M -42 -9 C -26 -14, 18 -14, 46 0 C 18 14, -26 14, -42 9 Z',
    color,
    { strokeWidth: 2.5 }
  );

  // Teak deck inlay
  const deck = svgEl('path', {
    d: 'M -36 -6 C -22 -10, 14 -10, 36 0 C 14 10, -22 10, -36 6 Z',
    fill: woodPlank,
    opacity: 0.45,
  });

  // Superstructure bridge & funnel
  const superstructure = svgEl('g', { 'data-part': 'superstructure' }, [
    svgEl('rect', {
      x: -12,
      y: -6,
      width: 24,
      height: 12,
      rx: 3,
      fill: cabinetDark,
      ...inkStrokeAttrs({ strokeWidth: 1.8 }),
    }),
    svgEl('circle', {
      cx: -3,
      cy: 0,
      r: 3.6,
      fill: inkOutline,
    }),
    svgEl('rect', {
      x: 4,
      y: -4,
      width: 6,
      height: 8,
      rx: 1.5,
      fill: '#94A3B8',
      stroke: inkOutline,
      'stroke-width': 1.2,
    }),
  ]);

  // Forward & aft main battery gun turrets
  const turrets = svgEl('g', { 'data-part': 'turrets' }, [
    // Forward turret
    svgEl('rect', {
      x: 17,
      y: -4.5,
      width: 9,
      height: 9,
      rx: 2,
      fill: cabinetDark,
      stroke: inkOutline,
      'stroke-width': 1.5,
    }),
    svgEl('line', { x1: 26, y1: -1.8, x2: 36, y2: -1.8, stroke: inkOutline, 'stroke-width': 1.8, 'stroke-linecap': 'round' }),
    svgEl('line', { x1: 26, y1: 1.8, x2: 36, y2: 1.8, stroke: inkOutline, 'stroke-width': 1.8, 'stroke-linecap': 'round' }),
    // Aft turret
    svgEl('rect', {
      x: -28,
      y: -4.5,
      width: 9,
      height: 9,
      rx: 2,
      fill: cabinetDark,
      stroke: inkOutline,
      'stroke-width': 1.5,
    }),
    svgEl('line', { x1: -28, y1: -1.8, x2: -38, y2: -1.8, stroke: inkOutline, 'stroke-width': 1.8, 'stroke-linecap': 'round' }),
    svgEl('line', { x1: -28, y1: 1.8, x2: -38, y2: 1.8, stroke: inkOutline, 'stroke-width': 1.8, 'stroke-linecap': 'round' }),
  ]);

  const inner = svgEl(
    'g',
    {
      'data-prop': 'battleship',
      filter: svgUrl(TOKENS.filters.ids.dropShadow),
    },
    [wake, hull, deck, superstructure, turrets]
  );

  const transform = svgTransform({
    x: options.x,
    y: options.y,
    scale: options.scale,
    rotate: options.rotate,
    flipX: options.flipX,
  });
  return transform || options.id || options.opacity !== undefined
    ? svgEl(
        'g',
        { id: options.id, transform: transform || undefined, opacity: options.opacity },
        inner
      )
    : inner;
}

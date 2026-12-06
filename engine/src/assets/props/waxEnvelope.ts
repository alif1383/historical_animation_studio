import { TOKENS, svgUrl } from '../../theme/tokens';
import {
  inkPath,
  inkStrokeAttrs,
  svgEl,
  svgTransform,
} from '../../engine/svgUtils';
import type { PropRenderOptions } from './types';

/**
 * Renders a crisp cream telegram / dispatch envelope with a crimson wax seal (`'wax_envelope'`).
 */
export function renderWaxEnvelope(
  options: Partial<PropRenderOptions> = {}
): string {
  const {
    color = TOKENS.colors.envelopeCream,
    secondaryColor = TOKENS.colors.waxRed,
  } = options;
  const { inkOutline } = TOKENS.colors;

  const body = svgEl('rect', {
    x: -34,
    y: -22,
    width: 68,
    height: 44,
    rx: 3,
    fill: color,
    ...inkStrokeAttrs({ strokeWidth: 2.6 }),
  });

  // Lower & upper triangular envelope seams
  const seams = svgEl('path', {
    d: 'M -34 22 L -6 0 M 34 22 L 6 0',
    fill: 'none',
    stroke: inkOutline,
    'stroke-width': 1.8,
    opacity: 0.45,
  });

  const flap = inkPath('M -34 -22 L 0 5 L 34 -22 Z', '#EAE0C8', {
    strokeWidth: 2.4,
  });

  // Scalloped crimson wax seal
  const seal = svgEl('g', { 'data-part': 'wax-seal' }, [
    svgEl('circle', {
      cx: 0,
      cy: 4,
      r: 10.5,
      fill: secondaryColor,
      ...inkStrokeAttrs({ strokeWidth: 2 }),
    }),
    svgEl('circle', {
      cx: 0,
      cy: 4,
      r: 6.5,
      fill: 'none',
      stroke: '#FCA5A5',
      'stroke-width': 1.2,
      opacity: 0.65,
    }),
  ]);

  const inner = svgEl(
    'g',
    {
      'data-prop': 'wax_envelope',
      filter: svgUrl(TOKENS.filters.ids.stickerShadow),
    },
    [body, seams, flap, seal]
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

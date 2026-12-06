import { TOKENS, svgUrl } from '../../theme/tokens';
import { escapeXml, svgEl, svgTransform } from '../../engine/svgUtils';
import type { PropRenderOptions } from './types';

/**
 * Renders a large bold yellow outlined infographic counter (`'stat_counter'`, e.g. `28,000`, `40,000`)
 * with thick black outline (`paint-order: stroke fill`) and drop shadow.
 */
export function renderStatCounter(
  options: Partial<PropRenderOptions> = {}
): string {
  const display = (options.text ?? '28,000').trim();
  const fill = options.color ?? TOKENS.colors.statYellow;
  const stroke = options.secondaryColor ?? TOKENS.colors.pureBlack;
  const fontSize = TOKENS.typography.sizeStatCounter;

  const inner = svgEl(
    'g',
    {
      'data-prop': 'stat_counter',
      filter: svgUrl(TOKENS.filters.ids.dropShadow),
    },
    [
      svgEl(
        'text',
        {
          x: 0,
          y: 0,
          'text-anchor': 'middle',
          'dominant-baseline': 'central',
          'font-family': TOKENS.typography.fontFamilyDisplay,
          'font-size': fontSize,
          'font-weight': '900',
          'letter-spacing': '1.2',
          fill,
          stroke,
          'stroke-width': 9,
          'stroke-linejoin': 'round',
          'paint-order': 'stroke fill',
        },
        escapeXml(display)
      ),
    ]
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

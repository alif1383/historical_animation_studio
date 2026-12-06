import { TOKENS, svgUrl } from '../../theme/tokens';
import {
  escapeXml,
  inkStrokeAttrs,
  round2,
  svgEl,
  svgTransform,
} from '../../engine/svgUtils';
import type { PropRenderOptions } from './types';

/**
 * Renders an OverSimplified / MapLore stamp or pill banner (`'stamp_banner'`):
 * - `'red_stamp'` (default when `variant === 'red_stamp'` or short urgent text like `'WAR!'`):
 *   tilted bold red rectangular outline stamp box.
 * - `'white_pill'` (`variant === 'white_pill'`):
 *   tilted crisp white rounded pill banner with thick dark outline & drop shadow (e.g. `'LEFT WEEKS AGO'`).
 */
export function renderStampBanner(
  options: Partial<PropRenderOptions> = {}
): string {
  const rawText = (options.text ?? 'WAR!').trim();
  const display = rawText.toUpperCase();
  const variant =
    options.variant ??
    (display.includes(' ') || display.length > 7 ? 'white_pill' : 'red_stamp');

  let inner = '';

  if (variant === 'white_pill') {
    const fontSize = 22;
    const width = round2(Math.max(150, display.length * 13.5 + 38));
    const height = 46;
    const halfW = round2(width / 2);
    const halfH = round2(height / 2);
    const bg = options.color ?? TOKENS.colors.pureWhite;
    const textColor = options.secondaryColor ?? TOKENS.colors.inkOutline;

    inner = svgEl(
      'g',
      {
        'data-prop': 'stamp_banner',
        'data-variant': 'white_pill',
        transform: 'rotate(-6)',
        filter: svgUrl(TOKENS.filters.ids.dropShadow),
      },
      [
        svgEl('rect', {
          x: -halfW,
          y: -halfH,
          width,
          height,
          rx: halfH,
          fill: bg,
          ...inkStrokeAttrs({ strokeWidth: 3.5 }),
        }),
        svgEl(
          'text',
          {
            x: 0,
            y: 8,
            'text-anchor': 'middle',
            'font-family': TOKENS.typography.fontFamilyDisplay,
            'font-size': fontSize,
            'font-weight': '900',
            'letter-spacing': '0.8',
            fill: textColor,
          },
          escapeXml(display)
        ),
      ]
    );
  } else {
    // 'red_stamp' tilted red outline box (e.g. 'WAR!')
    const fontSize = display.length <= 5 ? 44 : 30;
    const width = round2(
      Math.max(132, display.length * (fontSize * 0.68) + 34)
    );
    const height = round2(fontSize + 24);
    const halfW = round2(width / 2);
    const halfH = round2(height / 2);
    const stampColor = options.color ?? TOKENS.colors.stampRed;

    inner = svgEl(
      'g',
      {
        'data-prop': 'stamp_banner',
        'data-variant': 'red_stamp',
        transform: 'rotate(-10)',
        filter: svgUrl(TOKENS.filters.ids.stickerShadow),
      },
      [
        svgEl('rect', {
          x: -halfW,
          y: -halfH,
          width,
          height,
          rx: 5,
          fill: TOKENS.colors.pureWhite,
          'fill-opacity': 0.88,
          stroke: stampColor,
          'stroke-width': 5,
        }),
        svgEl('rect', {
          x: round2(-halfW + 5),
          y: round2(-halfH + 5),
          width: round2(width - 10),
          height: round2(height - 10),
          rx: 2,
          fill: 'none',
          stroke: stampColor,
          'stroke-width': 1.8,
        }),
        svgEl(
          'text',
          {
            x: 0,
            y: round2(fontSize * 0.36),
            'text-anchor': 'middle',
            'font-family': TOKENS.typography.fontFamilyDisplay,
            'font-size': fontSize,
            'font-weight': '900',
            'letter-spacing': '2',
            fill: stampColor,
          },
          escapeXml(display)
        ),
      ]
    );
  }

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

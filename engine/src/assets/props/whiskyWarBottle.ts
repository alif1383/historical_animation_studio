import { TOKENS, svgUrl } from '../../theme/tokens';
import { escapeXml, inkPath, inkStrokeAttrs, round2, svgEl, svgTransform } from '../../engine/svgUtils';
import type { PropRenderOptions } from './types';

function renderBottleEmblem(isSchnapps: boolean, cx: number, cy: number): string {
  const { stampRed, pureWhite, inkOutline } = TOKENS.colors;
  if (isSchnapps) {
    return svgEl('g', { 'data-part': 'nordic-cross-emblem', transform: `translate(${cx}, ${cy})` }, [
      svgEl('rect', { x: -11, y: -7, width: 22, height: 14, rx: 1.5, fill: stampRed, stroke: inkOutline, 'stroke-width': 1.4 }),
      svgEl('rect', { x: -5, y: -6.5, width: 3.2, height: 13, fill: pureWhite }),
      svgEl('rect', { x: -10.5, y: -1.6, width: 21, height: 3.2, fill: pureWhite }),
    ]);
  }
  return svgEl('g', { 'data-part': 'maple-emblem', transform: `translate(${cx}, ${cy})` }, [
    svgEl('path', {
      d: 'M 0 -9 L 2.2 -4.2 L 6.8 -5.5 L 5.2 -1 L 8.8 1.2 L 4.4 3.2 L 5 6.4 L 0.9 5 L 0.9 8.8 L -0.9 8.8 L -0.9 5 L -5 6.4 L -4.4 3.2 L -8.8 1.2 L -5.2 -1 L -6.8 -5.5 L -2.2 -4.2 Z',
      fill: stampRed,
      stroke: inkOutline,
      'stroke-width': 1.2,
      'stroke-linejoin': 'round',
    }),
  ]);
}

/**
 * Renders a chunky OverSimplified-style Arctic Whisky War liquor bottle (`'whisky_war_bottle'`)
 * anchored at bottom-center `(0, 0)`.
 * - `variant: 'canadian_whisky'` (default): amber glass whisky bottle + maple emblem + `"CANADIAN | WHISKY"`.
 * - `variant: 'danish_schnapps'`: emerald-green bottle + Nordic cross badge + `"DANISH | SCHNAPPS"`.
 * Local bounds: `x: -34..34`, `y: -118..6`.
 */
export function renderWhiskyWarBottle(options: Partial<PropRenderOptions> = {}): string {
  const isSchnapps = options.variant === 'danish_schnapps';
  const variant = isSchnapps ? 'danish_schnapps' : 'canadian_whisky';
  const { inkOutline, pureBlack, pureWhite, envelopeCream, stampRed, statYellow, franceBlue } = TOKENS.colors;

  const customLines = (options.text ?? '').split('|').map((s) => s.trim()).filter(Boolean);
  const line1 = (customLines[0] ?? (isSchnapps ? 'DANISH' : 'CANADIAN')).toUpperCase();
  const line2 = (customLines[1] ?? (isSchnapps ? 'SCHNAPPS' : 'WHISKY')).toUpperCase();

  const glassFill = options.color ?? (isSchnapps ? '#15803D' : '#B45309');
  const glassHighlight = isSchnapps ? '#4ADE80' : '#F59E0B';
  const foilColor = options.secondaryColor ?? (isSchnapps ? stampRed : '#D97706');
  const labelBorder = isSchnapps ? franceBlue : stampRed;

  const shadow = svgEl('ellipse', { cx: 0, cy: 2, rx: 30, ry: 5.5, fill: pureBlack, opacity: 0.26 });

  const bodyPath = isSchnapps
    ? 'M -24 -4 C -27 -8 -27 -56 -22 -69 C -18 -78 -10 -83 -9 -94 L -9 -108 L 9 -108 L 9 -94 C 10 -83 18 -78 22 -69 C 27 -56 27 -8 24 -4 C 21 0 -21 0 -24 -4 Z'
    : 'M -26 -4 C -28 -8 -28 -64 -26 -72 C -24 -80 -12 -82 -10 -91 L -10 -108 L 10 -108 L 10 -91 C 12 -82 24 -80 26 -72 C 28 -64 28 -8 26 -4 C 22 0 -22 0 -26 -4 Z';

  const glassBody = inkPath(bodyPath, glassFill, { strokeWidth: 2.8 });
  const liquidGlow = svgEl('path', {
    d: isSchnapps
      ? 'M -18 -10 C -20 -26 -19 -54 -14 -66 L -7 -66 C -11 -52 -12 -26 -10 -10 Z'
      : 'M -20 -10 L -20 -68 L -11 -68 L -11 -10 Z',
    fill: glassHighlight,
    opacity: 0.34,
  });
  const rightShade = svgEl('path', {
    d: isSchnapps
      ? 'M 14 -68 C 21 -56 22 -14 19 -5 L 11 -5 C 14 -16 14 -52 9 -68 Z'
      : 'M 15 -72 C 23 -68 24 -14 21 -5 L 12 -5 C 15 -14 15 -62 11 -72 Z',
    fill: inkOutline,
    opacity: 0.22,
  });

  const neckFoil = svgEl('g', { 'data-part': 'neck-cap' }, [
    svgEl('rect', { x: isSchnapps ? -9.5 : -10.5, y: -109, width: isSchnapps ? 19 : 21, height: 17, rx: 2, fill: foilColor, ...inkStrokeAttrs({ strokeWidth: 2.2 }) }),
    svgEl('rect', { x: -11.5, y: -111, width: 23, height: 5.5, rx: 2.5, fill: statYellow, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
    svgEl('rect', { x: -7.5, y: -117, width: 15, height: 6.5, rx: 2, fill: isSchnapps ? stampRed : '#92400E', ...inkStrokeAttrs({ strokeWidth: 2 }) }),
  ]);

  const label = svgEl('g', { 'data-part': 'bottle-label' }, [
    svgEl('rect', { x: -22, y: -62, width: 44, height: 46, rx: 4, fill: envelopeCream, ...inkStrokeAttrs({ strokeWidth: 2.3 }) }),
    svgEl('rect', { x: -18.5, y: -58.5, width: 37, height: 39, rx: 2, fill: 'none', stroke: labelBorder, 'stroke-width': 1.8 }),
    renderBottleEmblem(isSchnapps, 0, -49),
    svgEl('text', {
      x: 0,
      y: -33,
      'text-anchor': 'middle',
      'font-family': TOKENS.typography.fontFamilyDisplay,
      'font-size': 8.8,
      'font-weight': '900',
      'letter-spacing': '0.3',
      fill: inkOutline,
    }, escapeXml(line1)),
    svgEl('text', {
      x: 0,
      y: -22.5,
      'text-anchor': 'middle',
      'font-family': TOKENS.typography.fontFamilyDisplay,
      'font-size': isSchnapps ? 8.2 : 9.4,
      'font-weight': '900',
      'letter-spacing': '0.4',
      fill: labelBorder,
    }, escapeXml(line2)),
  ]);

  const glint = svgEl('path', {
    d: 'M -17 -74 Q -13 -80 -10 -86',
    fill: 'none',
    stroke: pureWhite,
    'stroke-width': 3,
    'stroke-linecap': 'round',
    opacity: 0.72,
  });

  const inner = svgEl('g', { 'data-prop': 'whisky_war_bottle', 'data-variant': variant, filter: svgUrl(TOKENS.filters.ids.stickerShadow) }, [
    shadow, glassBody, liquidGlow, rightShade, neckFoil, label, glint,
  ]);

  const transform = svgTransform({ x: round2(options.x ?? 0), y: round2(options.y ?? 0), scale: options.scale, rotate: options.rotate, flipX: options.flipX });
  return transform || options.id || options.opacity !== undefined
    ? svgEl('g', { id: options.id, transform: transform || undefined, opacity: options.opacity }, inner)
    : inner;
}

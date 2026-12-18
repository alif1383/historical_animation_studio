import { TOKENS, svgUrl } from '../../theme/tokens';
import { escapeXml, inkPath, inkStrokeAttrs, round2, svgEl, svgTransform } from '../../engine/svgUtils';
import type { PropRenderOptions } from './types';

function renderSparkle(cx: number, cy: number, r: number): string {
  return svgEl('path', {
    d: `M ${cx} ${cy - r} L ${round2(cx + r * 0.28)} ${round2(cy - r * 0.28)} L ${cx + r} ${cy} L ${round2(cx + r * 0.28)} ${round2(cy + r * 0.28)} L ${cx} ${cy + r} L ${round2(cx - r * 0.28)} ${round2(cy + r * 0.28)} L ${cx - r} ${cy} L ${round2(cx - r * 0.28)} ${round2(cy - r * 0.28)} Z`,
    fill: TOKENS.colors.flightPathYellow,
    stroke: TOKENS.colors.inkOutline,
    'stroke-width': 0.9,
  });
}

function renderCoin(cx: number, cy: number, rx: number, ry: number, shade = false): string {
  return svgEl('ellipse', { cx, cy, rx, ry, fill: shade ? '#EAB308' : '#FACC15', ...inkStrokeAttrs({ strokeWidth: 1.6 }) });
}

function renderStencilText(display: string, y: number, maxW: number, fontSize: number): string {
  return svgEl('text', {
    x: 0,
    y,
    'text-anchor': 'middle',
    textLength: display.length > 7 ? round2(maxW) : undefined,
    lengthAdjust: display.length > 7 ? 'spacingAndGlyphs' : undefined,
    'font-family': TOKENS.typography.fontFamilyDisplay,
    'font-size': fontSize,
    'font-weight': '900',
    'letter-spacing': '0.6',
    fill: TOKENS.colors.inkOutline,
  }, escapeXml(display));
}

function renderCoinSpill(offsetX: number): string {
  return svgEl('g', { 'data-part': 'coin-spill' }, [
    renderCoin(offsetX - 6, 1, 8, 3.8, true),
    renderCoin(offsetX - 6, -3, 8, 3.8),
    renderCoin(offsetX - 6, -7, 8, 3.8, true),
    renderCoin(offsetX - 6, -11, 8, 3.8),
    renderCoin(offsetX + 9, 2, 7.5, 3.6, true),
    renderCoin(offsetX + 9, -2, 7.5, 3.6),
    renderCoin(offsetX + 2, 4, 7.5, 3.6),
    renderSparkle(offsetX + 10, -14, 4.5),
    renderSparkle(offsetX + 18, -3, 3.4),
  ]);
}

function renderSackVariant(canvasColor: string, ribbonColor: string, display: string): string {
  const shadow = svgEl('ellipse', { cx: 0, cy: 2, rx: 41, ry: 6, fill: TOKENS.colors.pureBlack, opacity: 0.24 });
  const topEars = inkPath(
    'M -13 -61 C -21 -74 -20 -86 -10 -84 C -4 -82 -2 -74 0 -70 C 2 -75 6 -85 13 -85 C 21 -84 21 -73 13 -61 Z',
    canvasColor,
    { strokeWidth: 2.5 }
  );
  const earFolds = svgEl('path', {
    d: 'M -9 -79 Q -6 -70 -4 -62 M 10 -80 Q 6 -70 4 -62',
    fill: 'none',
    stroke: TOKENS.colors.inkOutline,
    'stroke-width': 1.6,
    'stroke-linecap': 'round',
    opacity: 0.5,
  });
  const body = inkPath(
    'M -12 -61 C -28 -52 -37 -27 -35 -7 C -33 3 -15 4 0 4 C 15 4 32 3 34 -7 C 36 -27 27 -52 12 -61 Z',
    canvasColor,
    { strokeWidth: 2.8 }
  );
  const shade = svgEl('path', {
    d: 'M 9 -58 C 22 -48 29 -27 27 -8 C 25 1 12 2 -4 2 C 9 -2 17 -14 17 -32 C 17 -45 13 -53 9 -58 Z',
    fill: TOKENS.colors.inkOutline,
    opacity: 0.14,
  });
  const highlight = svgEl('path', {
    d: 'M -25 -28 C -26 -40 -20 -50 -13 -54 C -17 -45 -19 -34 -18 -22 Z',
    fill: TOKENS.colors.pureWhite,
    opacity: 0.36,
  });
  const stitches = svgEl('path', {
    d: 'M -28 -25 L -24 -24 M -29 -17 L -25 -16 M 24 -25 L 28 -24 M 25 -17 L 29 -16',
    fill: 'none',
    stroke: TOKENS.colors.woodDark,
    'stroke-width': 1.8,
    'stroke-linecap': 'round',
  });
  const ribbon = svgEl('g', { 'data-part': 'dutch-ribbon' }, [
    svgEl('rect', { x: -14, y: -64, width: 28, height: 6.5, rx: 2.5, fill: ribbonColor, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
    svgEl('path', { d: 'M 11 -58 Q 20 -52 17 -44 M 12 -60 Q 23 -57 24 -49', fill: 'none', stroke: ribbonColor, 'stroke-width': 2.6, 'stroke-linecap': 'round' }),
  ]);
  const emblem = svgEl('g', { 'data-part': 'crown-emblem' }, [
    svgEl('circle', { cx: 0, cy: -43, r: 8, fill: '#FACC15', ...inkStrokeAttrs({ strokeWidth: 1.7 }) }),
    inkPath('M -4.5 -40.5 L -4.5 -45.5 L -2 -43 L 0 -46.8 L 2 -43 L 4.5 -45.5 L 4.5 -40.5 Z', '#D97706', { strokeWidth: 1.2 }),
  ]);
  const leftCoins = svgEl('g', { 'data-part': 'left-coins' }, [
    renderCoin(-37, 1, 7, 3.3, true),
    renderCoin(-32, 3, 6.5, 3),
    renderSparkle(-41, -11, 3.6),
  ]);
  const label = renderStencilText(display, -19, 48, display.length <= 6 ? 14 : 11.5);

  return svgEl('g', { 'data-prop': 'kettle_war_guilders', 'data-variant': 'sack', filter: svgUrl(TOKENS.filters.ids.stickerShadow) }, [
    shadow, topEars, earFolds, body, shade, highlight, stitches, ribbon, emblem, label, leftCoins, renderCoinSpill(28),
  ]);
}

function renderChestVariant(woodColor: string, display: string): string {
  const shadow = svgEl('ellipse', { cx: 0, cy: 2, rx: 47, ry: 6.5, fill: TOKENS.colors.pureBlack, opacity: 0.24 });
  const lidBack = inkPath('M -40 -47 L -37 -78 C -36 -84 -24 -86 0 -86 C 24 -86 36 -84 37 -78 L 40 -47 Z', '#4A2E19', { strokeWidth: 2.6 });
  const lidRim = inkPath('M -37 -78 C -36 -84 -24 -86 0 -86 C 24 -86 36 -84 37 -78 L 37 -72 C 24 -76 -24 -76 -37 -72 Z', woodColor, { strokeWidth: 2.2 });
  const lidStraps = svgEl('g', { 'data-part': 'lid-straps' }, [
    svgEl('rect', { x: -29, y: -84, width: 7, height: 37, fill: '#334155', ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
    svgEl('rect', { x: 22, y: -84, width: 7, height: 37, fill: '#334155', ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
  ]);
  const coinMound = inkPath('M -36 -46 C -35 -60 -20 -68 -4 -66 C 8 -70 25 -66 36 -46 Z', '#FACC15', { strokeWidth: 2.4 });
  const moundCoins = [
    renderCoin(-20, -54, 7.5, 3.6, true), renderCoin(-5, -59, 8, 3.8), renderCoin(11, -57, 8, 3.8, true),
    renderCoin(23, -51, 7.2, 3.5), renderCoin(-12, -49, 7.8, 3.6), renderCoin(4, -50, 8, 3.8, true),
  ];
  const box = svgEl('rect', { x: -41, y: -47, width: 82, height: 48, rx: 3, fill: woodColor, ...inkStrokeAttrs({ strokeWidth: 2.8 }) });
  const planks = svgEl('path', { d: 'M -39 -31 L 39 -31 M -39 -15 L 39 -15', stroke: TOKENS.colors.woodDark, 'stroke-width': 2 });
  const straps = svgEl('g', { 'data-part': 'chest-straps' }, [
    svgEl('rect', { x: -33, y: -47, width: 8, height: 48, fill: '#334155', ...inkStrokeAttrs({ strokeWidth: 2 }) }),
    svgEl('rect', { x: 25, y: -47, width: 8, height: 48, fill: '#334155', ...inkStrokeAttrs({ strokeWidth: 2 }) }),
    svgEl('rect', { x: -42, y: -48, width: 84, height: 7, rx: 2, fill: '#334155', ...inkStrokeAttrs({ strokeWidth: 2 }) }),
  ]);
  const clasp = svgEl('g', { 'data-part': 'brass-clasp' }, [
    svgEl('rect', { x: -5.5, y: -48, width: 11, height: 12, rx: 2.5, fill: '#FACC15', ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
    svgEl('circle', { cx: 0, cy: -42, r: 1.8, fill: TOKENS.colors.inkOutline }),
  ]);
  const plaque = svgEl('rect', { x: -23, y: -32, width: 46, height: 21, rx: 2, fill: TOKENS.colors.envelopeCream, ...inkStrokeAttrs({ strokeWidth: 1.9 }) });
  const label = renderStencilText(display, -17.5, 40, display.length <= 6 ? 12.5 : 10.5);
  const sparkles = [renderSparkle(-24, -71, 4.5), renderSparkle(16, -73, 5), renderSparkle(36, -59, 3.8)];

  return svgEl('g', { 'data-prop': 'kettle_war_guilders', 'data-variant': 'chest', filter: svgUrl(TOKENS.filters.ids.stickerShadow) }, [
    shadow, lidBack, lidRim, lidStraps, coinMound, ...moundCoins, box, planks, straps, clasp, plaque, label, ...sparkles, renderCoinSpill(29),
  ]);
}

/**
 * Renders a Dutch guilders ransom sack or treasury chest (`'kettle_war_guilders'`) anchored at `(0, 0)` bottom-center.
 * Supports `variant: 'sack' | 'chest'`, `color`, `secondaryColor`, and stencil `text`.
 */
export function renderKettleWarGuilders(options: Partial<PropRenderOptions> = {}): string {
  const variant = options.variant === 'chest' ? 'chest' : 'sack';
  const mainColor = options.color ?? (variant === 'chest' ? TOKENS.colors.woodPlank : '#DEC89B');
  const ribbonColor = options.secondaryColor ?? TOKENS.colors.ussrOrange;
  const display = (options.text ?? 'GUILDERS').trim().toUpperCase() || 'GUILDERS';
  const inner = variant === 'chest' ? renderChestVariant(mainColor, display) : renderSackVariant(mainColor, ribbonColor, display);

  const transform = svgTransform({ x: options.x, y: options.y, scale: options.scale, rotate: options.rotate, flipX: options.flipX });
  return transform || options.id || options.opacity !== undefined
    ? svgEl('g', { id: options.id, transform: transform || undefined, opacity: options.opacity }, inner)
    : inner;
}
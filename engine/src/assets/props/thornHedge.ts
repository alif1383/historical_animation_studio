import { TOKENS, svgUrl } from '../../theme/tokens';
import { escapeXml, inkPath, inkStrokeAttrs, round2, svgEl, svgTransform } from '../../engine/svgUtils';
import type { PropRenderOptions } from './types';

const SHADOW_GREEN = '#1E3D22';
const HIGHLIGHT_GREEN = '#4E7D44';

function renderPlaque(text: string, y: number, scale = 1): string {
  const display = text.trim().toUpperCase();
  const fontSize = round2((display.length > 9 ? 11.5 : 13.5) * scale);
  const w = round2(Math.max(76 * scale, display.length * fontSize * 0.68 + 20 * scale));
  const h = round2(26 * scale);
  const hw = round2(w / 2);
  const hh = round2(h / 2);

  return svgEl('g', { 'data-part': 'customs-plaque', transform: `translate(0, ${round2(y)}) rotate(-4)` }, [
    svgEl('rect', { x: -hw, y: -hh, width: w, height: h, rx: 3, fill: TOKENS.colors.woodPlank, ...inkStrokeAttrs({ strokeWidth: 2.2 }) }),
    svgEl('rect', { x: round2(-hw + 3), y: round2(-hh + 3), width: round2(w - 6), height: round2(h - 6), rx: 1.5, fill: 'none', stroke: TOKENS.colors.woodDark, 'stroke-width': 1.2 }),
    svgEl('circle', { cx: round2(-hw + 6), cy: 0, r: 1.5, fill: TOKENS.colors.inkOutline }),
    svgEl('circle', { cx: round2(hw - 6), cy: 0, r: 1.5, fill: TOKENS.colors.inkOutline }),
    svgEl('text', {
      x: 0,
      y: round2(fontSize * 0.36),
      'text-anchor': 'middle',
      'font-family': TOKENS.typography.fontFamilyDisplay,
      'font-size': fontSize,
      'font-weight': '900',
      'letter-spacing': '0.6',
      fill: TOKENS.colors.pureWhite,
    }, escapeXml(display)),
  ]);
}

function renderThorns(coords: Array<[number, number, number, number]>, halfBase: number, strokeWidth: number): string[] {
  return coords.map(([x1, y1, x2, y2]) =>
    inkPath(
      `M ${x1} ${round2(y1 - halfBase)} L ${x2} ${y2} L ${round2(x1 + (x2 > x1 ? 1 : -1))} ${round2(y1 + halfBase)} Z`,
      TOKENS.colors.envelopeCream,
      { strokeWidth }
    )
  );
}

function renderBerries(coords: Array<[number, number]>, r: number, strokeWidth: number): string[] {
  return coords.map(([cx, cy]) =>
    svgEl('circle', { cx, cy, r, fill: TOKENS.colors.waxRed, ...inkStrokeAttrs({ strokeWidth }) })
  );
}

function renderWallVariant(baseColor: string, text: string): string {
  const groundShadow = svgEl('ellipse', { cx: 0, cy: 2.5, rx: 74, ry: 5.5, fill: TOKENS.colors.pureBlack, opacity: 0.24 });
  const stakes = [-50, -18, 18, 50].map((sx) =>
    svgEl('rect', { x: sx - 3.5, y: -14, width: 7, height: 16, rx: 1.5, fill: TOKENS.colors.woodDark, ...inkStrokeAttrs({ strokeWidth: 2 }) })
  );
  const paddles = [
    inkPath('M -34 -112 C -42 -128 -30 -138 -20 -134 C -12 -130 -14 -116 -22 -110 Z', TOKENS.colors.italyGreen, { strokeWidth: 2.2 }),
    inkPath('M 18 -114 C 14 -129 27 -137 36 -131 C 43 -125 36 -112 26 -108 Z', TOKENS.colors.italyGreen, { strokeWidth: 2.2 }),
    inkPath('M 62 -68 C 75 -75 81 -63 77 -53 C 73 -46 62 -49 58 -56 Z', TOKENS.colors.italyGreen, { strokeWidth: 2.2 }),
  ];
  const body = inkPath(
    'M -72 -4 C -76 -26 -72 -46 -68 -66 C -74 -84 -66 -108 -48 -114 C -36 -125 -12 -124 0 -118 C 16 -126 42 -124 52 -112 C 69 -105 74 -82 68 -64 C 75 -44 74 -20 71 -4 C 48 1 -46 1 -72 -4 Z',
    baseColor,
    { strokeWidth: 2.8 }
  );
  const undersideShadow = svgEl('path', {
    d: 'M -69 -7 C -56 -22 -30 -16 -10 -22 C 12 -28 32 -16 54 -28 C 65 -34 69 -52 67 -62 C 73 -43 72 -20 70 -5 C 46 0 -46 0 -69 -7 Z',
    fill: SHADOW_GREEN,
    opacity: 0.72,
  });
  const topHighlight = svgEl('path', {
    d: 'M -62 -86 C -60 -103 -46 -112 -32 -110 C -22 -119 -4 -118 6 -110 C 18 -118 36 -117 44 -106 C 32 -100 18 -105 6 -98 C -10 -106 -30 -96 -46 -98 Z',
    fill: HIGHLIGHT_GREEN,
    opacity: 0.8,
  });
  const foliageLines = svgEl('path', {
    d: 'M -52 -66 Q -36 -76 -20 -66 M -8 -84 Q 8 -94 24 -84 M 28 -56 Q 44 -66 58 -54 M -44 -34 Q -24 -44 -8 -32',
    fill: 'none',
    stroke: SHADOW_GREEN,
    'stroke-width': 2.2,
    'stroke-linecap': 'round',
  });
  const thorns = renderThorns([
    [-70, -54, -80, -60], [-71, -86, -80, -93], [-52, -112, -60, -123],
    [-25, -121, -28, -136], [10, -120, 11, -133], [46, -114, 56, -125],
    [69, -86, 80, -94], [70, -34, 80, -38], [-68, -26, -79, -29],
    [-38, -82, -47, -91], [-6, -58, 3, -69], [36, -86, 46, -96], [16, -34, 26, -42],
  ], 2.4, 1.4);
  const berries = renderBerries([[-46, -92], [-18, -74], [22, -98], [48, -74], [-34, -46], [42, -38]], 3.3, 1.4);

  const children = [groundShadow, ...stakes, ...paddles, body, undersideShadow, topHighlight, foliageLines, ...thorns, ...berries];
  if (text) children.push(renderPlaque(text, -48, 1));
  return svgEl('g', { 'data-prop': 'thorn_hedge', 'data-variant': 'wall', filter: svgUrl(TOKENS.filters.ids.stickerShadow) }, children);
}

function renderBushPatchVariant(baseColor: string, text: string): string {
  const groundShadow = svgEl('ellipse', { cx: 0, cy: 2, rx: 43, ry: 4, fill: TOKENS.colors.pureBlack, opacity: 0.24 });
  const paddle = inkPath('M 12 -50 C 10 -63 21 -69 27 -64 C 32 -59 27 -48 18 -46 Z', TOKENS.colors.italyGreen, { strokeWidth: 2 });
  const body = inkPath(
    'M -42 -2 C -45 -18 -38 -36 -25 -42 C -17 -57 8 -59 18 -46 C 33 -46 44 -28 42 -4 C 24 1 -24 1 -42 -2 Z',
    baseColor,
    { strokeWidth: 2.6 }
  );
  const innerShadow = svgEl('path', {
    d: 'M -39 -4 C -24 -14 0 -10 18 -18 C 30 -23 38 -34 40 -26 C 42 -14 41 -4 39 -2 C 20 1 -20 1 -39 -4 Z',
    fill: SHADOW_GREEN,
    opacity: 0.7,
  });
  const innerHighlight = svgEl('path', {
    d: 'M -34 -28 C -28 -40 -16 -46 -4 -48 C 4 -52 14 -48 18 -40 C 6 -36 -14 -34 -34 -28 Z',
    fill: HIGHLIGHT_GREEN,
    opacity: 0.78,
  });
  const thorns = renderThorns([
    [-40, -20, -48, -24], [-26, -40, -34, -50], [-4, -54, -5, -68],
    [34, -36, 44, -44], [41, -16, 48, -20], [-14, -26, -6, -34], [14, -28, 22, -36],
  ], 2, 1.3);
  const berries = renderBerries([[-22, -28], [6, -38], [26, -20]], 2.8, 1.3);

  const children = [groundShadow, paddle, body, innerShadow, innerHighlight, ...thorns, ...berries];
  if (text) children.push(renderPlaque(text, -24, 0.78));
  return svgEl('g', { 'data-prop': 'thorn_hedge', 'data-variant': 'bush_patch', filter: svgUrl(TOKENS.filters.ids.stickerShadow) }, children);
}

/**
 * Renders the thorny Great Hedge of India (`'thorn_hedge'`) anchored at `(0, 0)` bottom-center ground contact.
 * Supports `variant: 'wall' | 'bush_patch'`, `color`, and optional wooden customs plaque `text`.
 */
export function renderThornHedge(options: Partial<PropRenderOptions> = {}): string {
  const variant = options.variant === 'bush_patch' ? 'bush_patch' : 'wall';
  const baseColor = options.color ?? '#2F5D34';
  const text = (options.text ?? '').trim();
  const inner = variant === 'bush_patch' ? renderBushPatchVariant(baseColor, text) : renderWallVariant(baseColor, text);

  const transform = svgTransform({ x: options.x, y: options.y, scale: options.scale, rotate: options.rotate, flipX: options.flipX });
  return transform || options.id || options.opacity !== undefined
    ? svgEl('g', { id: options.id, transform: transform || undefined, opacity: options.opacity }, inner)
    : inner;
}

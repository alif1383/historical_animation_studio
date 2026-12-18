import { TOKENS, svgUrl } from '../../theme/tokens';
import { escapeXml, inkPath, inkStrokeAttrs, round2, svgEl, svgTransform } from '../../engine/svgUtils';
import { renderFlag } from '../flags';
import type { PropRenderOptions } from './types';

function renderSnowCap(): string {
  return svgEl('g', { 'data-part': 'sign-snow-cap' }, [
    inkPath(
      'M -84 -106 C -76 -119 -54 -120 -36 -114 C -16 -122 18 -122 38 -114 C 58 -120 78 -117 84 -105 C 84 -98 73 -97 65 -101 C 54 -95 40 -100 30 -102 C 18 -94 4 -101 -8 -102 C -22 -94 -38 -100 -52 -102 C -64 -96 -78 -98 -84 -106 Z',
      TOKENS.colors.pureWhite,
      { strokeWidth: 2.2 }
    ),
    svgEl('path', {
      d: 'M -70 -103 Q -54 -99 -40 -103 M -16 -103 Q 2 -98 20 -103 M 44 -102 Q 58 -99 72 -103',
      fill: 'none',
      stroke: '#BAE6FD',
      'stroke-width': 2.2,
      'stroke-linecap': 'round',
    }),
  ]);
}

function renderTopFlags(variant: 'canada_sign' | 'denmark_sign' | 'split_border'): string {
  const { woodDark, statYellow } = TOKENS.colors;
  if (variant === 'split_border') {
    return svgEl('g', { 'data-part': 'split-border-flags' }, [
      svgEl('g', { transform: 'translate(-22, -112) rotate(-14)' }, [
        svgEl('rect', { x: -2.5, y: -42, width: 5, height: 44, rx: 1.5, fill: woodDark, ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
        renderFlag('CAN', { x: -46, y: -40, width: 44, height: 28, borderWidth: 1.8, rx: 1.5 }),
        svgEl('circle', { cx: 0, cy: -44, r: 3.5, fill: statYellow, ...inkStrokeAttrs({ strokeWidth: 1.4 }) }),
      ]),
      svgEl('g', { transform: 'translate(22, -112) rotate(14)' }, [
        svgEl('rect', { x: -2.5, y: -42, width: 5, height: 44, rx: 1.5, fill: woodDark, ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
        renderFlag('DNK', { x: 2, y: -40, width: 44, height: 28, borderWidth: 1.8, rx: 1.5 }),
        svgEl('circle', { cx: 0, cy: -44, r: 3.5, fill: statYellow, ...inkStrokeAttrs({ strokeWidth: 1.4 }) }),
      ]),
    ]);
  }
  const flagCode = variant === 'denmark_sign' ? 'DNK' : 'CAN';
  return svgEl('g', { 'data-part': 'single-flag' }, [
    svgEl('rect', { x: -24, y: -156, width: 5.5, height: 46, rx: 1.5, fill: woodDark, ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
    renderFlag(flagCode, { x: -18.5, y: -153, width: 52, height: 32, borderWidth: 2, rx: 1.5 }),
    svgEl('circle', { cx: -21.25, cy: -158, r: 3.8, fill: statYellow, ...inkStrokeAttrs({ strokeWidth: 1.5 }) }),
  ]);
}

/**
 * Renders an Arctic snow-capped Hans Island wooden sign planted in a snowy rock mound
 * (`'whisky_war_island_sign'`) anchored at bottom-center `(0, 0)`.
 * - `variant: 'canada_sign'` (default): Maple Leaf flag + `"WELCOME TO | CANADA!"`
 * - `variant: 'denmark_sign'`: Danish flag + `"WELCOME TO | DENMARK!"`
 * - `variant: 'split_border'`: Twin CAN & DNK flags + `"50/50 SPLIT | 2022 BORDER!"`
 * Local bounds: `x: -88..88`, `y: -162..6`.
 */
export function renderWhiskyWarIslandSign(options: Partial<PropRenderOptions> = {}): string {
  const variant: 'canada_sign' | 'denmark_sign' | 'split_border' =
    options.variant === 'denmark_sign'
      ? 'denmark_sign'
      : options.variant === 'split_border'
        ? 'split_border'
        : 'canada_sign';

  const { inkOutline, pureBlack, pureWhite, woodDark, woodPlank, envelopeCream, axisRed, franceBlue, statYellow, cabinetGrey } = TOKENS.colors;
  const customLines = (options.text ?? '').split('|').map((s) => s.trim()).filter(Boolean);
  const line1 = (customLines[0] ?? (variant === 'split_border' ? '50/50 SPLIT' : 'WELCOME TO')).toUpperCase();
  const line2 = (customLines[1] ?? (variant === 'denmark_sign' ? 'DENMARK!' : variant === 'split_border' ? '2022 BORDER!' : 'CANADA!')).toUpperCase();

  const boardFill = options.color ?? (variant === 'split_border' ? '#1E293B' : variant === 'denmark_sign' ? '#1E3A5F' : woodPlank);
  const accentStroke = options.secondaryColor ?? (variant === 'split_border' ? statYellow : variant === 'denmark_sign' ? '#F87171' : axisRed);

  const shadow = svgEl('ellipse', { cx: 0, cy: 2.5, rx: 42, ry: 6.5, fill: pureBlack, opacity: 0.24 });
  const baseAndPost = svgEl('g', { 'data-part': 'arctic-rock-post' }, [
    svgEl('rect', { x: -7, y: -112, width: 14, height: 108, rx: 2.5, fill: woodDark, ...inkStrokeAttrs({ strokeWidth: 2.4 }) }),
    inkPath('M -38 2 L -26 -16 L -8 -19 L 12 -18 L 28 -14 L 38 2 Z', cabinetGrey, { strokeWidth: 2.4 }),
    inkPath('M -28 -12 Q -14 -21 0 -17 Q 15 -22 28 -11 Q 14 -6 0 -8 Q -15 -5 -28 -12 Z', pureWhite, { strokeWidth: 1.8 }),
  ]);

  const splitDivider = variant === 'split_border'
    ? svgEl('g', { 'data-part': 'split-header-bar' }, [
        svgEl('rect', { x: -74, y: -102, width: 74, height: 8, fill: axisRed }),
        svgEl('rect', { x: 0, y: -102, width: 74, height: 8, fill: franceBlue }),
      ])
    : '';

  const board = svgEl('g', { 'data-part': 'island-sign-board' }, [
    svgEl('rect', { x: -82, y: -108, width: 164, height: 64, rx: 6, fill: boardFill, ...inkStrokeAttrs({ strokeWidth: 3 }) }),
    splitDivider,
    svgEl('rect', { x: -75, y: -101, width: 150, height: 50, rx: 3.5, fill: 'none', stroke: accentStroke, 'stroke-width': 2.5 }),
    svgEl('text', {
      x: 0,
      y: -78,
      'text-anchor': 'middle',
      'font-family': TOKENS.typography.fontFamilyDisplay,
      'font-size': 16.5,
      'font-weight': '900',
      'letter-spacing': '0.8',
      fill: envelopeCream,
      stroke: inkOutline,
      'stroke-width': 2.8,
      'paint-order': 'stroke fill',
    }, escapeXml(line1)),
    svgEl('text', {
      x: 0,
      y: -56,
      'text-anchor': 'middle',
      'font-family': TOKENS.typography.fontFamilyDisplay,
      'font-size': 21,
      'font-weight': '900',
      'letter-spacing': '1',
      fill: variant === 'split_border' ? statYellow : pureWhite,
      stroke: inkOutline,
      'stroke-width': 3.2,
      'paint-order': 'stroke fill',
    }, escapeXml(line2)),
  ]);

  const inner = svgEl('g', { 'data-prop': 'whisky_war_island_sign', 'data-variant': variant, filter: svgUrl(TOKENS.filters.ids.stickerShadow) }, [
    shadow, baseAndPost, renderTopFlags(variant), board, renderSnowCap(),
  ]);

  const transform = svgTransform({ x: round2(options.x ?? 0), y: round2(options.y ?? 0), scale: options.scale, rotate: options.rotate, flipX: options.flipX });
  return transform || options.id || options.opacity !== undefined
    ? svgEl('g', { id: options.id, transform: transform || undefined, opacity: options.opacity }, inner)
    : inner;
}

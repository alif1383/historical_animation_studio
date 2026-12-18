import { TOKENS, svgUrl } from '../../theme/tokens';
import {
  escapeXml,
  inkPath,
  inkStrokeAttrs,
  svgEl,
  svgTransform,
} from '../../engine/svgUtils';
import type { PropRenderOptions } from './types';

const PAPAL_GOLD = '#EAB308';
const PAPAL_PURPLE = '#6B21A8';
const SAKOKU_RED = '#B91C1C';

function renderRomanCitizenScroll(titleText: string, parchmentColor: string, accentColor: string): string {
  const { inkOutline, woodDark, pureWhite, statYellow } = TOKENS.colors;
  const parts = titleText.split('·').map((s) => s.trim()).filter(Boolean);
  const line1 = parts[0] ?? 'ROMAN CITIZEN';
  const line2 = parts[1] ?? '1615';

  return svgEl('g', { 'data-part': 'roman-citizen-scroll' }, [
    // Bottom scroll roller sitting cleanly on y = 0
    svgEl('rect', { x: -64, y: -12, width: 128, height: 11, rx: 4, fill: woodDark, ...inkStrokeAttrs({ strokeWidth: 2.3 }) }),
    svgEl('circle', { cx: -68, cy: -6.5, r: 6.5, fill: PAPAL_GOLD, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
    svgEl('circle', { cx: 68, cy: -6.5, r: 6.5, fill: PAPAL_GOLD, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
    // Parchment body rising upward from y = -11 to y = -124
    svgEl('rect', { x: -56, y: -124, width: 112, height: 114, rx: 2, fill: parchmentColor, ...inkStrokeAttrs({ strokeWidth: 2.4 }) }),
    // Decorative double papal border
    svgEl('rect', { x: -49, y: -117, width: 98, height: 100, rx: 1, fill: 'none', stroke: accentColor, 'stroke-width': 2.2 }),
    svgEl('rect', { x: -45, y: -113, width: 90, height: 92, fill: 'none', stroke: PAPAL_GOLD, 'stroke-width': 1.2 }),
    // Top scroll roller
    svgEl('rect', { x: -64, y: -133, width: 128, height: 11, rx: 4, fill: woodDark, ...inkStrokeAttrs({ strokeWidth: 2.3 }) }),
    svgEl('circle', { cx: -68, cy: -127.5, r: 6.5, fill: PAPAL_GOLD, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
    svgEl('circle', { cx: 68, cy: -127.5, r: 6.5, fill: PAPAL_GOLD, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
    // Header ribbon
    svgEl('rect', { x: -42, y: -107, width: 84, height: 16, rx: 2, fill: accentColor, ...inkStrokeAttrs({ strokeWidth: 1.6 }) }),
    svgEl('text', {
      x: 0, y: -95.2, 'text-anchor': 'middle',
      'font-family': TOKENS.typography.fontFamilyDisplay,
      'font-size': 10.5, 'font-weight': '900', 'letter-spacing': '0.9', fill: statYellow,
    }, escapeXml('SENATUS · ROMA')),
    // Bold diploma headline & date
    svgEl('text', {
      x: 0, y: -73, 'text-anchor': 'middle',
      textLength: line1.length > 13 ? 84 : undefined,
      lengthAdjust: line1.length > 13 ? 'spacingAndGlyphs' : undefined,
      'font-family': TOKENS.typography.fontFamilyDisplay,
      'font-size': 13.5, 'font-weight': '900', 'letter-spacing': '0.4', fill: inkOutline,
    }, escapeXml(line1)),
    svgEl('path', { d: 'M -36 -65 H 36', stroke: PAPAL_GOLD, 'stroke-width': 1.6 }),
    svgEl('text', {
      x: 0, y: -51, 'text-anchor': 'middle',
      'font-family': TOKENS.typography.fontFamilyDisplay,
      'font-size': 12.5, 'font-weight': '900', 'letter-spacing': '0.8', fill: accentColor,
    }, escapeXml(line2)),
    // Hanging crimson ribbons + gold SPQR wax seal
    inkPath('M -8 -31 L -15 -14 L -6 -19 L -1 -13 L -1 -31 Z', SAKOKU_RED, { strokeWidth: 1.5 }),
    inkPath('M 8 -31 L 15 -14 L 6 -19 L 1 -13 L 1 -31 Z', SAKOKU_RED, { strokeWidth: 1.5 }),
    svgEl('circle', { cx: 0, cy: -32, r: 13.5, fill: PAPAL_GOLD, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
    svgEl('circle', { cx: 0, cy: -32, r: 10, fill: SAKOKU_RED, stroke: pureWhite, 'stroke-width': 1 }),
    svgEl('text', {
      x: 0, y: -28.5, 'text-anchor': 'middle',
      'font-family': TOKENS.typography.fontFamilyDisplay,
      'font-size': 8.2, 'font-weight': '900', 'letter-spacing': '0.5', fill: statYellow,
    }, escapeXml('SPQR')),
  ]);
}

function renderSakokuClosedSign(signText: string, boardColor: string): string {
  const { inkOutline, woodDark, woodPlank, pureWhite, statYellow, cabinetGrey } = TOKENS.colors;
  const parts = signText.split('·').map((s) => s.trim()).filter(Boolean);
  const line1 = parts[0] ?? 'JAPAN CLOSED!';
  const line2 = parts[1] ?? '1620';

  return svgEl('g', { 'data-part': 'sakoku-closed-sign' }, [
    // Ground shadow + stout timber post anchored at bottom-center (0, 0)
    svgEl('ellipse', { cx: 0, cy: 0, rx: 24, ry: 4.5, fill: '#000000', opacity: 0.24 }),
    svgEl('rect', { x: -9, y: -136, width: 18, height: 136, rx: 2.5, fill: woodDark, ...inkStrokeAttrs({ strokeWidth: 2.5 }) }),
    // Angled Edo-style roof cap above notice board (kosatsu)
    inkPath('M -76 -116 L 0 -138 L 76 -116 L 68 -108 L 0 -126 L -68 -108 Z', woodPlank, { strokeWidth: 2.6 }),
    // Bold crimson wooden gate-lock board
    svgEl('rect', { x: -68, y: -112, width: 136, height: 74, rx: 4, fill: boardColor, ...inkStrokeAttrs({ strokeWidth: 2.8 }) }),
    svgEl('rect', { x: -61, y: -105, width: 122, height: 60, rx: 2, fill: 'none', stroke: statYellow, 'stroke-width': 2.2 }),
    // Iron corner rivets
    svgEl('circle', { cx: -55, cy: -99, r: 2.4, fill: cabinetGrey, stroke: inkOutline, 'stroke-width': 1.2 }),
    svgEl('circle', { cx: 55, cy: -99, r: 2.4, fill: cabinetGrey, stroke: inkOutline, 'stroke-width': 1.2 }),
    svgEl('circle', { cx: -55, cy: -51, r: 2.4, fill: cabinetGrey, stroke: inkOutline, 'stroke-width': 1.2 }),
    svgEl('circle', { cx: 55, cy: -51, r: 2.4, fill: cabinetGrey, stroke: inkOutline, 'stroke-width': 1.2 }),
    // Bold text lines
    svgEl('text', {
      x: 0, y: -79, 'text-anchor': 'middle',
      textLength: line1.length > 12 ? 110 : undefined,
      lengthAdjust: line1.length > 12 ? 'spacingAndGlyphs' : undefined,
      'font-family': TOKENS.typography.fontFamilyDisplay,
      'font-size': 18.5, 'font-weight': '900', 'letter-spacing': '0.5',
      fill: pureWhite, stroke: inkOutline, 'stroke-width': 3.2, 'paint-order': 'stroke fill',
    }, escapeXml(line1)),
    svgEl('rect', { x: -34, y: -68, width: 68, height: 18, rx: 3, fill: statYellow, ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
    svgEl('text', {
      x: 0, y: -54.5, 'text-anchor': 'middle',
      'font-family': TOKENS.typography.fontFamilyDisplay,
      'font-size': 13, 'font-weight': '900', 'letter-spacing': '0.7', fill: inkOutline,
    }, escapeXml(line2)),
    // Chunky iron padlock latched onto lower center crossbar
    svgEl('path', {
      d: 'M -7 -39 V -45 A 7 7 0 0 1 7 -45 V -39',
      fill: 'none', stroke: cabinetGrey, 'stroke-width': 4, 'stroke-linecap': 'round',
    }),
    svgEl('rect', { x: -11, y: -40, width: 22, height: 18, rx: 3, fill: '#334155', ...inkStrokeAttrs({ strokeWidth: 2 }) }),
    svgEl('circle', { cx: 0, cy: -32, r: 2.3, fill: statYellow }),
    svgEl('rect', { x: -1.3, y: -31, width: 2.6, height: 5.5, fill: statYellow }),
  ]);
}

/**
 * Renders either the ornate 1615 Vatican/Roman Senate honorary citizen scroll
 * (`variant: 'roman_citizen'`) or the bold 1620 Tokugawa *sakoku* gate-lock sign
 * (`variant: 'sakoku_closed'`), anchored at bottom-center `(0, 0)`.
 * Local bounds: `x: -76..76`, `y: -138..5`.
 */
export function renderSamuraiRomeScroll(
  options: Partial<PropRenderOptions> = {}
): string {
  const isClosed = options.variant === 'sakoku_closed';
  const variant = isClosed ? 'sakoku_closed' : 'roman_citizen';
  const defaultText = isClosed ? 'JAPAN CLOSED! · 1620' : 'ROMAN CITIZEN · 1615';
  const label = (options.text ?? defaultText).trim().toUpperCase() || defaultText;

  const content = isClosed
    ? renderSakokuClosedSign(label, options.color ?? SAKOKU_RED)
    : renderRomanCitizenScroll(
        label,
        options.secondaryColor ?? TOKENS.colors.envelopeCream,
        options.color ?? PAPAL_PURPLE
      );

  const inner = svgEl(
    'g',
    {
      'data-prop': 'samurai_rome_scroll',
      'data-variant': variant,
      filter: svgUrl(TOKENS.filters.ids.stickerShadow),
    },
    content
  );

  const transform = svgTransform({
    x: options.x, y: options.y, scale: options.scale, rotate: options.rotate, flipX: options.flipX,
  });
  return transform || options.id || options.opacity !== undefined
    ? svgEl('g', { id: options.id, transform: transform || undefined, opacity: options.opacity }, inner)
    : inner;
}

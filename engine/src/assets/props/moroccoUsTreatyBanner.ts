import { TOKENS, svgUrl } from '../../theme/tokens';
import {
  escapeXml,
  inkPath,
  inkStrokeAttrs,
  round2,
  svgEl,
  svgTransform,
} from '../../engine/svgUtils';
import type { PropRenderOptions } from './types';

const MOROCCO_CRIMSON = '#C1272D';
const MOROCCO_EMERALD = '#006233';
const ROYAL_GOLD = '#EAB308';

function renderMoroccanStar(cx: number, cy: number, r: number, strokeColor: string): string {
  const pts: string[] = [];
  for (let i = 0; i < 5; i++) {
    const a = (-90 + i * 144) * (Math.PI / 180);
    pts.push(`${round2(cx + Math.cos(a) * r)},${round2(cy + Math.sin(a) * r)}`);
  }
  return svgEl('polygon', {
    points: pts.join(' '),
    fill: 'none',
    stroke: strokeColor,
    'stroke-width': 2.3,
    'stroke-linejoin': 'round',
  });
}

function renderRoyalLetter(caption: string, primary: string, parchment: string): string[] {
  const { inkOutline, pureWhite } = TOKENS.colors;
  // Crossbar brass rod & hanging cord
  const rod = svgEl('g', { 'data-part': 'banner-rod' }, [
    svgEl('path', { d: 'M -28 -144 L 0 -156 L 28 -144', fill: 'none', stroke: ROYAL_GOLD, 'stroke-width': 2.8, 'stroke-linejoin': 'round' }),
    svgEl('circle', { cx: 0, cy: -156, r: 3.2, fill: ROYAL_GOLD, ...inkStrokeAttrs({ strokeWidth: 1.6 }) }),
    svgEl('rect', { x: -64, y: -146, width: 128, height: 7, rx: 3.5, fill: ROYAL_GOLD, ...inkStrokeAttrs({ strokeWidth: 2.2 }) }),
    svgEl('circle', { cx: -66, cy: -142.5, r: 5, fill: ROYAL_GOLD, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
    svgEl('circle', { cx: 66, cy: -142.5, r: 5, fill: ROYAL_GOLD, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
  ]);

  // Pointed crimson imperial banner body anchored at bottom-center (0, 0)
  const bannerBody = inkPath(
    'M -56 -139 L 56 -139 L 56 -22 L 0 -2 L -56 -22 Z',
    primary,
    { strokeWidth: 3 }
  );
  const goldTrim = svgEl('path', {
    d: 'M -50 -133 L 50 -133 L 50 -26 L 0 -9 L -50 -26 Z',
    fill: 'none',
    stroke: ROYAL_GOLD,
    'stroke-width': 2,
  });

  // Emerald & gold Moroccan royal seal medallion
  const crest = svgEl('g', { 'data-part': 'moroccan-royal-crest' }, [
    svgEl('circle', { cx: 0, cy: -104, r: 21, fill: MOROCCO_EMERALD, ...inkStrokeAttrs({ strokeWidth: 2.2 }) }),
    svgEl('circle', { cx: 0, cy: -104, r: 17.5, fill: 'none', stroke: ROYAL_GOLD, 'stroke-width': 1.8 }),
    renderMoroccanStar(0, -104, 12.5, ROYAL_GOLD),
    svgEl('text', {
      x: 0, y: -74, 'text-anchor': 'middle',
      textLength: 92,
      lengthAdjust: 'spacingAndGlyphs',
      'font-family': TOKENS.typography.fontFamilyDisplay,
      'font-size': 9.8, 'font-weight': '900', 'letter-spacing': '0.4', fill: pureWhite,
    }, escapeXml('MOROCCO · ROYAL DECREE')),
  ]);

  // Cream proclamation plaque + crimson wax seal
  const plaque = svgEl('g', { 'data-part': 'decree-plaque' }, [
    svgEl('rect', { x: -46, y: -67, width: 92, height: 34, rx: 4, fill: parchment, ...inkStrokeAttrs({ strokeWidth: 2.2 }) }),
    svgEl('rect', { x: -42, y: -63, width: 84, height: 26, rx: 2, fill: 'none', stroke: ROYAL_GOLD, 'stroke-width': 1.2 }),
    svgEl('text', {
      x: 0, y: -46, 'text-anchor': 'middle',
      textLength: caption.length > 14 ? 78 : undefined,
      lengthAdjust: caption.length > 14 ? 'spacingAndGlyphs' : undefined,
      'font-family': TOKENS.typography.fontFamilyDisplay,
      'font-size': 12.5, 'font-weight': '900', 'letter-spacing': '0.4', fill: inkOutline,
    }, escapeXml(caption)),
    svgEl('circle', { cx: 0, cy: -22, r: 8.5, fill: ROYAL_GOLD, ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
    renderMoroccanStar(0, -22, 5.2, primary),
  ]);

  return [rod, bannerBody, goldTrim, crest, plaque];
}

function renderTreatyScroll(caption: string, primary: string, parchment: string): string[] {
  const { woodDark, navyUniform, pureWhite } = TOKENS.colors;
  // Top and bottom wooden gold-capped scroll rollers
  const roller = (y: number): string =>
    svgEl('g', { 'data-part': 'scroll-roller' }, [
      svgEl('rect', { x: -64, y, width: 128, height: 11, rx: 4, fill: woodDark, ...inkStrokeAttrs({ strokeWidth: 2.3 }) }),
      svgEl('rect', { x: -71, y: y - 1, width: 9, height: 13, rx: 3, fill: ROYAL_GOLD, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
      svgEl('rect', { x: 62, y: y - 1, width: 9, height: 13, rx: 3, fill: ROYAL_GOLD, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
    ]);

  // Main unfurled treaty parchment anchored cleanly above y = 0
  const sheet = svgEl('rect', {
    x: -58, y: -138, width: 116, height: 126, rx: 2,
    fill: parchment, ...inkStrokeAttrs({ strokeWidth: 2.6 }),
  });
  const border = svgEl('rect', {
    x: -51, y: -131, width: 102, height: 112, rx: 1.5,
    fill: 'none', stroke: primary, 'stroke-width': 2.2,
  });
  const innerGold = svgEl('rect', {
    x: -47, y: -127, width: 94, height: 104,
    fill: 'none', stroke: ROYAL_GOLD, 'stroke-width': 1.2,
  });

  // Crimson header bar + calligraphic treaty text lines
  const headerBand = svgEl('rect', {
    x: -48, y: -124, width: 96, height: 19, rx: 2,
    fill: primary, ...inkStrokeAttrs({ strokeWidth: 1.6 }),
  });
  const headerText = svgEl('text', {
    x: 0, y: -111, 'text-anchor': 'middle',
    textLength: 86,
    lengthAdjust: 'spacingAndGlyphs',
    'font-family': TOKENS.typography.fontFamilyDisplay,
    'font-size': 9.8, 'font-weight': '900', 'letter-spacing': '0.35', fill: pureWhite,
  }, escapeXml('TREATY OF MARRAKESH'));

  const treatyLines = svgEl('path', {
    d: 'M -36 -94 H 36 M -38 -84 H 38 M -34 -74 H 34 M -38 -64 H 28',
    fill: 'none', stroke: '#5C3A21', 'stroke-width': 2.2, 'stroke-linecap': 'round', opacity: 0.72,
  });

  // Dual diplomatic seals (left: Morocco crimson/emerald; right: USA navy/gold)
  const seals = svgEl('g', { 'data-part': 'treaty-seals' }, [
    svgEl('circle', { cx: -24, cy: -47, r: 10.5, fill: primary, ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
    renderMoroccanStar(-24, -47, 6.2, ROYAL_GOLD),
    svgEl('circle', { cx: 24, cy: -47, r: 10.5, fill: navyUniform, ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
    renderMoroccanStar(24, -47, 6.2, pureWhite),
    svgEl('path', { d: 'M -10 -47 H 10', stroke: ROYAL_GOLD, 'stroke-width': 2.4, 'stroke-linecap': 'round' }),
  ]);

  // Bold status ribbon strip at bottom of scroll
  const ribbon = svgEl('g', { 'data-part': 'treaty-ribbon' }, [
    svgEl('rect', { x: -49, y: -33, width: 98, height: 16, rx: 3, fill: MOROCCO_EMERALD, ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
    svgEl('text', {
      x: 0, y: -21.5, 'text-anchor': 'middle',
      textLength: caption.length > 18 ? 90 : undefined,
      lengthAdjust: caption.length > 18 ? 'spacingAndGlyphs' : undefined,
      'font-family': TOKENS.typography.fontFamilyDisplay,
      'font-size': 9.8, 'font-weight': '900', 'letter-spacing': '0.35', fill: TOKENS.colors.statYellow,
    }, escapeXml(caption)),
  ]);

  return [sheet, border, innerGold, headerBand, headerText, treatyLines, seals, ribbon, roller(-146), roller(-14)];
}

/**
 * Renders the Moroccan imperial royal banner / 1786 Marrakesh treaty scroll (`'morocco_us_treaty_banner'`)
 * anchored at bottom-center `(0, 0)`. Local bounds: `x: -72..72`, `y: -158..4`.
 * Supports `variant: 'royal_letter' | 'treaty_scroll'` and `text` caption override.
 */
export function renderMoroccoUsTreatyBanner(
  options: Partial<PropRenderOptions> = {}
): string {
  const variant = options.variant === 'treaty_scroll' ? 'treaty_scroll' : 'royal_letter';
  const primary = options.color ?? MOROCCO_CRIMSON;
  const parchment = options.secondaryColor ?? TOKENS.colors.envelopeCream;
  const defaultText = variant === 'treaty_scroll' ? '1786 TREATY · STILL ACTIVE!' : 'PORTS OPEN · 1777';
  const caption = (options.text ?? defaultText).trim().toUpperCase() || defaultText;

  const parts = variant === 'treaty_scroll'
    ? renderTreatyScroll(caption, primary, parchment)
    : renderRoyalLetter(caption, primary, parchment);

  const inner = svgEl(
    'g',
    {
      'data-prop': 'morocco_us_treaty_banner',
      'data-variant': variant,
      filter: svgUrl(TOKENS.filters.ids.stickerShadow),
    },
    parts
  );

  const transform = svgTransform({
    x: options.x, y: options.y, scale: options.scale, rotate: options.rotate, flipX: options.flipX,
  });
  return transform || options.id || options.opacity !== undefined
    ? svgEl('g', { id: options.id, transform: transform || undefined, opacity: options.opacity }, inner)
    : inner;
}

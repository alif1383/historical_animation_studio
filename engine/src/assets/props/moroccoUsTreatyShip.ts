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
const ROYAL_GOLD = '#FACC15';

function renderBrigHull(hullColor: string, trimColor: string): string {
  const { woodDark, inkOutline, envelopeCream, navyUniform, pureWhite, stampRed } = TOKENS.colors;
  return svgEl('g', { 'data-part': 'brig-hull' }, [
    // Carved bowsprit extending forward (+X)
    svgEl('line', {
      x1: 52, y1: -26, x2: 84, y2: -39,
      stroke: woodDark, 'stroke-width': 4.4, 'stroke-linecap': 'round',
    }),
    svgEl('line', {
      x1: 52, y1: -26, x2: 84, y2: -39,
      stroke: inkOutline, 'stroke-width': 1.4, 'stroke-linecap': 'round',
    }),
    // Main 18th-century wooden merchant hull
    inkPath(
      'M -62 -28 L 58 -28 Q 66 -18, 52 -4 L -48 -4 Q -64 -14, -62 -28 Z',
      hullColor,
      { strokeWidth: 2.8 }
    ),
    // Lower dark keel shading & cream gunwale trim
    svgEl('path', {
      d: 'M -55 -13 L 54 -13 L 49 -5 L -47 -5 Z',
      fill: woodDark,
      opacity: 0.78,
    }),
    svgEl('path', {
      d: 'M -60 -22 L 57 -22',
      fill: 'none',
      stroke: trimColor,
      'stroke-width': 3.4,
      'stroke-linecap': 'round',
    }),
    // Tiny stern cabin windows + crisp nameplate
    svgEl('rect', { x: -53, y: -25, width: 7, height: 6, rx: 1, fill: ROYAL_GOLD, ...inkStrokeAttrs({ strokeWidth: 1.4 }) }),
    svgEl('rect', { x: -42, y: -25, width: 7, height: 6, rx: 1, fill: ROYAL_GOLD, ...inkStrokeAttrs({ strokeWidth: 1.4 }) }),
    svgEl('rect', { x: -12, y: -20, width: 38, height: 11, rx: 2, fill: envelopeCream, ...inkStrokeAttrs({ strokeWidth: 1.3 }) }),
    svgEl('text', {
      x: 7, y: -11.5, 'text-anchor': 'middle',
      'font-family': TOKENS.typography.fontFamilyDisplay,
      'font-size': 8.5, 'font-weight': '900', 'letter-spacing': '0.4', fill: inkOutline,
    }, escapeXml('BETSEY')),
    // Stern U.S. ensign flag on angled aft staff
    svgEl('line', { x1: -60, y1: -27, x2: -74, y2: -46, stroke: woodDark, 'stroke-width': 2.4, 'stroke-linecap': 'round' }),
    svgEl('g', { transform: 'translate(-73, -46)' }, [
      svgEl('rect', { x: -13, y: 0, width: 15, height: 10, rx: 1, fill: pureWhite, ...inkStrokeAttrs({ strokeWidth: 1.3 }) }),
      svgEl('rect', { x: -13, y: 0, width: 15, height: 2.4, fill: stampRed }),
      svgEl('rect', { x: -13, y: 4.5, width: 15, height: 2.2, fill: stampRed }),
      svgEl('rect', { x: -13, y: 8, width: 15, height: 2, fill: stampRed }),
      svgEl('rect', { x: -13, y: 0, width: 6.5, height: 5.5, fill: navyUniform }),
    ]),
  ]);
}

function renderMastsAndSails(sailColor: string): string {
  const { woodDark, inkOutline } = TOKENS.colors;
  return svgEl('g', { 'data-part': 'masts-sails' }, [
    // Rigging stays
    svgEl('path', {
      d: 'M -52 -28 L -18 -94 L 22 -86 L 80 -38',
      fill: 'none', stroke: inkOutline, 'stroke-width': 1.4, opacity: 0.65,
    }),
    // Mainmast (-18) & Foremast (+22)
    svgEl('rect', { x: -21, y: -98, width: 5.5, height: 71, rx: 2, fill: woodDark, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
    svgEl('rect', { x: 19, y: -89, width: 5, height: 62, rx: 2, fill: woodDark, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
    // Billowing square sails (main lower, main upper, fore lower, fore upper, jib)
    inkPath('M -38 -62 Q -14 -59, 6 -62 Q 12 -46, 5 -32 Q -15 -34, -36 -32 Q -43 -46, -38 -62 Z', sailColor, { strokeWidth: 2.3 }),
    inkPath('M -33 -86 Q -16 -84, 1 -86 Q 5 -74, 0 -64 Q -16 -66, -32 -64 Q -36 -74, -33 -86 Z', sailColor, { strokeWidth: 2.1 }),
    inkPath('M 6 -58 Q 24 -56, 40 -58 Q 45 -45, 39 -33 Q 24 -35, 7 -33 Q 2 -45, 6 -58 Z', sailColor, { strokeWidth: 2.2 }),
    inkPath('M 10 -80 Q 23 -78, 35 -80 Q 38 -69, 34 -60 Q 23 -62, 11 -60 Q 8 -69, 10 -80 Z', sailColor, { strokeWidth: 2 }),
    inkPath('M 42 -66 Q 64 -53, 76 -39 Q 56 -39, 44 -44 Q 40 -55, 42 -66 Z', sailColor, { strokeWidth: 2 }),
  ]);
}

function renderDetainedExtras(bannerText: string): string {
  const { inkOutline, statYellow, pureWhite, censorFrost } = TOKENS.colors;
  return svgEl('g', { 'data-part': 'politely-detained-gag' }, [
    // Friendly Moroccan crimson pennant on foremast
    inkPath('M 24 -88 L 49 -84 L 24 -79 Z', MOROCCO_CRIMSON, { strokeWidth: 1.8 }),
    // Comic "WRITE BACK!" pennant banner flying high off the mainmast
    svgEl('g', { transform: 'translate(2, -108) rotate(-5)' }, [
      svgEl('rect', { x: -46, y: -13, width: 92, height: 22, rx: 11, fill: statYellow, ...inkStrokeAttrs({ strokeWidth: 2.4 }) }),
      svgEl('text', {
        x: 0, y: 2.5, 'text-anchor': 'middle',
        textLength: bannerText.length > 11 ? 78 : undefined,
        lengthAdjust: bannerText.length > 11 ? 'spacingAndGlyphs' : undefined,
        'font-family': TOKENS.typography.fontFamilyDisplay,
        'font-size': 12, 'font-weight': '900', 'letter-spacing': '0.5', fill: inkOutline,
      }, escapeXml(bannerText)),
    ]),
    // Stylized #censor-blur comedic bow sea-splash puff (YouTube-safe OverSimplified gag)
    svgEl('g', { 'data-part': 'censor-splash', filter: svgUrl(TOKENS.filters.ids.censorBlur), opacity: 0.9 }, [
      svgEl('circle', { cx: 64, cy: -14, r: 15, fill: '#7DD3FC' }),
      svgEl('circle', { cx: 74, cy: -22, r: 11, fill: censorFrost }),
    ]),
    inkPath('M 54 -6 Q 66 -26, 78 -14 Q 84 -6, 72 -2 Q 62 0, 54 -6 Z', pureWhite, { strokeWidth: 2 }),
  ]);
}

/**
 * Renders the 18th-century American merchant brig *Betsey* (`'morocco_us_treaty_ship'`)
 * anchored at bottom-center waterline `(0, 0)` facing `+X`.
 * Supports `variant: 'betsey_sailing' | 'politely_detained'` and `text` pennant override.
 * Local bounds: `x: -86..86`, `y: -124..10`.
 */
export function renderMoroccoUsTreatyShip(
  options: Partial<PropRenderOptions> = {}
): string {
  const variant = options.variant === 'politely_detained' ? 'politely_detained' : 'betsey_sailing';
  const hullColor = options.color ?? TOKENS.colors.woodPlank;
  const sailColor = options.secondaryColor ?? TOKENS.colors.envelopeCream;
  const bannerText = (options.text ?? 'WRITE BACK!').trim().toUpperCase() || 'WRITE BACK!';

  const frameIndex = typeof options.frameIndex === 'number' && Number.isFinite(options.frameIndex) ? options.frameIndex : 0;
  const bobY = round2(Math.sin(frameIndex * 0.28) * 2.1);
  const rockDeg = round2(Math.sin(frameIndex * 0.21) * 1.8);

  const waves = svgEl('g', { 'data-part': 'waterline-wake' }, [
    svgEl('path', {
      d: 'M -70 2 Q -52 -5, -34 2 Q -16 -5, 2 2 Q 20 -5, 38 2 Q 56 -5, 72 2',
      fill: 'none', stroke: TOKENS.colors.pureWhite, 'stroke-width': 3.2, 'stroke-linecap': 'round', opacity: 0.9,
    }),
    svgEl('path', {
      d: 'M -56 7 Q -32 3, -8 7 Q 18 3, 44 7 Q 58 5, 68 7',
      fill: 'none', stroke: '#BAE6FD', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.78,
    }),
  ]);

  const shipBody = svgEl(
    'g',
    { transform: `translate(0, ${bobY}) rotate(${rockDeg})` },
    [
      renderMastsAndSails(sailColor),
      renderBrigHull(hullColor, TOKENS.colors.envelopeCream),
      variant === 'politely_detained' ? renderDetainedExtras(bannerText) : '',
    ]
  );

  const inner = svgEl(
    'g',
    {
      'data-prop': 'morocco_us_treaty_ship',
      'data-variant': variant,
      filter: svgUrl(TOKENS.filters.ids.stickerShadow),
    },
    [shipBody, waves]
  );

  const transform = svgTransform({
    x: options.x, y: options.y, scale: options.scale, rotate: options.rotate, flipX: options.flipX,
  });
  return transform || options.id || options.opacity !== undefined
    ? svgEl('g', { id: options.id, transform: transform || undefined, opacity: options.opacity }, inner)
    : inner;
}

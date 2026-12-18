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

function renderWaterWell(signText: string): string {
  const { inkOutline, pureBlack, pureWhite, woodPlank, woodDark, cabinetGrey, cabinetDark, envelopeCream, statYellow } =
    TOKENS.colors;

  return svgEl('g', { 'data-part': 'water-well' }, [
    svgEl('ellipse', { cx: 0, cy: 2, rx: 46, ry: 6.5, fill: pureBlack, opacity: 0.22 }),
    // Dry dusty timber platform
    svgEl('rect', { x: -42, y: -12, width: 84, height: 12, rx: 3, fill: woodPlank, ...inkStrokeAttrs({ strokeWidth: 2.5 }) }),
    svgEl('line', { x1: -14, y1: -12, x2: -14, y2: 0, stroke: inkOutline, 'stroke-width': 1.6 }),
    svgEl('line', { x1: 14, y1: -12, x2: 14, y2: 0, stroke: inkOutline, 'stroke-width': 1.6 }),
    // Cast-iron roadside hand pump body
    svgEl('rect', { x: -12, y: -62, width: 20, height: 50, rx: 3, fill: cabinetDark, ...inkStrokeAttrs({ strokeWidth: 2.6 }) }),
    svgEl('rect', { x: -15, y: -67, width: 26, height: 8, rx: 3, fill: cabinetGrey, ...inkStrokeAttrs({ strokeWidth: 2.3 }) }),
    // Pump spout + single lonely water droplet
    inkPath('M 8 -50 L 24 -44 L 22 -37 L 8 -42 Z', cabinetGrey, { strokeWidth: 2.2 }),
    inkPath('M 23 -32 Q 28 -25, 23 -20 Q 18 -25, 23 -32 Z', '#38BDF8', { strokeWidth: 1.8 }),
    // Pump handle
    svgEl('path', {
      d: 'M -12 -52 L -34 -64 L -38 -58',
      fill: 'none',
      stroke: inkOutline,
      'stroke-width': 4.8,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }),
    svgEl('path', {
      d: 'M -12 -52 L -34 -64 L -38 -58',
      fill: 'none',
      stroke: cabinetGrey,
      'stroke-width': 2.4,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }),
    // Tin water bucket under spout
    inkPath('M 12 -22 L 32 -22 L 29 -6 L 15 -6 Z', '#94A3B8', { strokeWidth: 2.2 }),
    svgEl('ellipse', { cx: 22, cy: -21, rx: 8.5, ry: 2.4, fill: '#38BDF8', stroke: inkOutline, 'stroke-width': 1.4 }),
    // Wooden signpost sticking up beside pump
    svgEl('rect', { x: -4, y: -112, width: 7, height: 48, rx: 2, fill: woodDark, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
    svgEl('g', { transform: 'translate(0, -98) rotate(-3)' }, [
      svgEl('rect', { x: -56, y: -16, width: 112, height: 28, rx: 5, fill: envelopeCream, ...inkStrokeAttrs({ strokeWidth: 2.6 }) }),
      svgEl('rect', { x: -52, y: -12, width: 104, height: 20, rx: 3, fill: 'none', stroke: statYellow, 'stroke-width': 1.8 }),
      svgEl(
        'text',
        {
          x: 0,
          y: 3.5,
          'text-anchor': 'middle',
          'font-family': TOKENS.typography.fontFamilyDisplay,
          'font-size': 13.5,
          'font-weight': '900',
          'letter-spacing': '0.4',
          fill: inkOutline,
        },
        escapeXml(signText)
      ),
    ]),
    // Sun gleam on pump top
    svgEl('line', { x1: -8, y1: -58, x2: -8, y2: -24, stroke: pureWhite, 'stroke-width': 2, opacity: 0.35, 'stroke-linecap': 'round' }),
  ]);
}

function renderPoisonBrandyTray(bannerText: string): string {
  const { inkOutline, pureBlack, pureWhite, envelopeCream, stampRed, statYellow, cabinetGrey } = TOKENS.colors;

  return svgEl('g', { 'data-part': 'poison-brandy-tray' }, [
    svgEl('ellipse', { cx: 0, cy: 2, rx: 58, ry: 7, fill: pureBlack, opacity: 0.24 }),
    // Silver trainer tray
    inkPath('M -56 -10 L 56 -10 L 48 -2 L -48 -2 Z', cabinetGrey, { strokeWidth: 2.5 }),
    svgEl('rect', { x: -58, y: -14, width: 116, height: 6, rx: 3, fill: '#CBD5E1', ...inkStrokeAttrs({ strokeWidth: 2.2 }) }),

    // Left: Amber Brandy bottle
    inkPath(
      'M -44 -14 L -44 -56 Q -44 -63, -34 -66 L -34 -80 L -22 -80 L -22 -66 Q -12 -63, -12 -56 L -12 -14 Z',
      '#B45309',
      { strokeWidth: 2.6 }
    ),
    svgEl('rect', { x: -35, y: -86, width: 14, height: 7, rx: 2, fill: statYellow, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
    svgEl('rect', { x: -41, y: -50, width: 26, height: 22, rx: 2, fill: envelopeCream, ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
    svgEl(
      'text',
      {
        x: -28,
        y: -36,
        'text-anchor': 'middle',
        'font-family': TOKENS.typography.fontFamilyDisplay,
        'font-size': 7.4,
        'font-weight': '900',
        fill: '#78350F',
      },
      'BRANDY'
    ),

    // Center: Raw egg cup
    inkPath('M -8 -14 L 10 -14 L 7 -28 L -5 -28 Z', envelopeCream, { strokeWidth: 2 }),
    svgEl('ellipse', { cx: 1, cy: -34, rx: 9.5, ry: 11.5, fill: pureWhite, ...inkStrokeAttrs({ strokeWidth: 2.2 }) }),
    svgEl('circle', { cx: 1, cy: -32, r: 4.5, fill: statYellow }),

    // Right: Cartoon green Strychnine ("Rat Poison") flask with comic skull-crossbones badge
    inkPath(
      'M 16 -14 L 14 -50 Q 14 -60, 26 -64 L 26 -78 L 38 -78 L 38 -64 Q 50 -60, 50 -50 L 48 -14 Z',
      '#16A34A',
      { strokeWidth: 2.6 }
    ),
    svgEl('rect', { x: 25, y: -84, width: 14, height: 7, rx: 2, fill: stampRed, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
    // Cartoon skull label (stylized comic warning icon, zero gore)
    svgEl('rect', { x: 18, y: -52, width: 28, height: 28, rx: 3, fill: '#111827', ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
    svgEl('circle', { cx: 32, cy: -42, r: 6.2, fill: pureWhite }),
    svgEl('rect', { x: 28.5, y: -37.5, width: 7, height: 4.2, rx: 1, fill: pureWhite }),
    svgEl('circle', { cx: 29.8, cy: -42.2, r: 1.5, fill: inkOutline }),
    svgEl('circle', { cx: 34.2, cy: -42.2, r: 1.5, fill: inkOutline }),
    svgEl('path', {
      d: 'M 24 -30 L 40 -26 M 40 -30 L 24 -26',
      stroke: pureWhite,
      'stroke-width': 2.2,
      'stroke-linecap': 'round',
    }),
    // Dizzy comic fizz bubbles above poison flask
    svgEl('circle', { cx: 34, cy: -93, r: 4, fill: '#86EFAC', ...inkStrokeAttrs({ strokeWidth: 1.6 }) }),
    svgEl('circle', { cx: 43, cy: -101, r: 2.8, fill: '#86EFAC', ...inkStrokeAttrs({ strokeWidth: 1.4 }) }),

    // Comic top warning banner
    svgEl('g', { transform: 'translate(0, -104) rotate(2)' }, [
      svgEl('rect', { x: -64, y: -13, width: 128, height: 23, rx: 5, fill: stampRed, ...inkStrokeAttrs({ strokeWidth: 2.4 }) }),
      svgEl(
        'text',
        {
          x: 0,
          y: 2.5,
          'text-anchor': 'middle',
          'font-family': TOKENS.typography.fontFamilyDisplay,
          'font-size': 11.4,
          'font-weight': '900',
          'letter-spacing': '0.3',
          fill: statYellow,
        },
        escapeXml(bannerText)
      ),
    ]),
  ]);
}

/**
 * Renders a 1904 Olympic Marathon comedic tonic/water prop (`'st_louis_marathon_tonic'`)
 * anchored at bottom-center `(0, 0)`.
 * - `variant: 'poison_brandy'` (default): silver tray with brandy bottle, raw egg cup & comic strychnine flask (`"BRANDY + RAT POISON?!"`).
 * - `variant: 'water_well'`: lonely Missouri roadside wooden pump with `"1 WATER WELL"` sign.
 * Local bounds: `x: -66..66`, `y: -120..6`.
 */
export function renderStLouisMarathonTonic(
  options: Partial<PropRenderOptions> = {}
): string {
  const isWell = options.variant === 'water_well';
  const variant = isWell ? 'water_well' : 'poison_brandy';
  const defaultText = isWell ? '1 WATER WELL' : 'BRANDY + RAT POISON?!';
  const labelText = (options.text ?? defaultText).toUpperCase();

  const inner = svgEl(
    'g',
    {
      'data-prop': 'st_louis_marathon_tonic',
      'data-variant': variant,
      filter: svgUrl(TOKENS.filters.ids.stickerShadow),
    },
    [isWell ? renderWaterWell(labelText) : renderPoisonBrandyTray(labelText)]
  );

  const transform = svgTransform({
    x: round2(options.x ?? 0),
    y: round2(options.y ?? 0),
    scale: options.scale,
    rotate: options.rotate,
    flipX: options.flipX,
  });
  return transform || options.id || options.opacity !== undefined
    ? svgEl('g', { id: options.id, transform: transform || undefined, opacity: options.opacity }, inner)
    : inner;
}

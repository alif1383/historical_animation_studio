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

function renderTaxBillVariant(line1: string, line2: string, boardFill: string): string {
  const { inkOutline, envelopeCream, statYellow, waxRed, stampRed, pureWhite, woodDark } =
    TOKENS.colors;

  return svgEl('g', { 'data-part': 'tax-bill-clipboard' }, [
    svgEl('rect', { x: -74, y: -58, width: 148, height: 116, rx: 8, fill: boardFill, ...inkStrokeAttrs({ strokeWidth: 3 }) }),
    svgEl('rect', { x: -28, y: -66, width: 56, height: 16, rx: 4, fill: statYellow, ...inkStrokeAttrs({ strokeWidth: 2.4 }) }),
    svgEl('circle', { cx: 0, cy: -58, r: 3.5, fill: woodDark, stroke: inkOutline, 'stroke-width': 1.4 }),
    svgEl('rect', { x: -64, y: -46, width: 128, height: 94, rx: 3, fill: envelopeCream, ...inkStrokeAttrs({ strokeWidth: 2.2 }) }),
    svgEl('circle', { cx: 50, cy: -30, r: 9.5, fill: waxRed, ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
    inkPath('M 45 -28 L 46.5 -34 L 50 -30.5 L 53.5 -34 L 55 -28 Z', statYellow, { strokeWidth: 1.2 }),
    ...[-14, 0, 14].map((ly) =>
      svgEl('line', { x1: -54, y1: ly, x2: 52, y2: ly, stroke: '#94A3B8', 'stroke-width': 1.4 })
    ),
    svgEl(
      'text',
      {
        x: -13,
        y: -24,
        'text-anchor': 'middle',
        'font-family': TOKENS.typography.fontFamilyDisplay,
        'font-size': 13.5,
        'font-weight': '900',
        fill: inkOutline,
      },
      escapeXml(line1)
    ),
    svgEl(
      'text',
      {
        x: 0,
        y: -2,
        'text-anchor': 'middle',
        'font-family': TOKENS.typography.fontFamilyMono,
        'font-size': 12.5,
        'font-weight': '700',
        fill: '#475569',
      },
      '||||  ||||  ||'
    ),
    svgEl('g', { transform: 'translate(0, 26) rotate(-5)' }, [
      svgEl('rect', { x: -48, y: -14, width: 96, height: 28, rx: 4, fill: pureWhite, stroke: stampRed, 'stroke-width': 3 }),
      svgEl(
        'text',
        {
          x: 0,
          y: 6,
          'text-anchor': 'middle',
          'font-family': TOKENS.typography.fontFamilyDisplay,
          'font-size': 18,
          'font-weight': '900',
          'letter-spacing': '0.8',
          fill: stampRed,
        },
        escapeXml(line2)
      ),
    ]),
  ]);
}

function renderMythBustedVariant(line1: string, line2: string, cardFill: string): string {
  const { inkOutline, statYellow, stampRed, pureWhite, slatePanel } = TOKENS.colors;

  return svgEl('g', { 'data-part': 'myth-busted-badge' }, [
    svgEl('rect', { x: -92, y: -52, width: 184, height: 104, rx: 10, fill: cardFill, ...inkStrokeAttrs({ strokeWidth: 3.4 }) }),
    svgEl('rect', { x: -84, y: -44, width: 168, height: 88, rx: 6, fill: 'none', stroke: statYellow, 'stroke-width': 2.6 }),
    svgEl(
      'text',
      {
        x: 0,
        y: -23,
        'text-anchor': 'middle',
        'font-family': TOKENS.typography.fontFamilyDisplay,
        'font-size': 14.5,
        'font-weight': '900',
        'letter-spacing': '0.5',
        fill: '#CBD5E1',
      },
      '&quot;DAYLIGHT ROBBERY&quot;'
    ),
    svgEl('line', { x1: -66, y1: -28, x2: 66, y2: -28, stroke: stampRed, 'stroke-width': 3.2, 'stroke-linecap': 'round' }),
    svgEl('rect', { x: -76, y: -12, width: 152, height: 32, rx: 4, fill: stampRed, ...inkStrokeAttrs({ strokeWidth: 2.4 }) }),
    svgEl(
      'text',
      {
        x: 0,
        y: 11,
        'text-anchor': 'middle',
        'font-family': TOKENS.typography.fontFamilyDisplay,
        'font-size': 21,
        'font-weight': '900',
        'letter-spacing': '1',
        fill: pureWhite,
        stroke: inkOutline,
        'stroke-width': 2.5,
        'paint-order': 'stroke fill',
      },
      escapeXml(line1)
    ),
    svgEl('rect', { x: -68, y: 25, width: 136, height: 16, rx: 3, fill: slatePanel }),
    svgEl(
      'text',
      {
        x: 0,
        y: 37,
        'text-anchor': 'middle',
        'font-family': TOKENS.typography.fontFamilyDisplay,
        'font-size': 12.5,
        'font-weight': '900',
        'letter-spacing': '0.6',
        fill: statYellow,
      },
      escapeXml(line2)
    ),
  ]);
}

/**
 * Renders a Georgian royal tax ledger or editorial myth-busted badge (`'britain_window_tax_ledger'`)
 * centered at `(0, 0)`.
 * - `variant: 'tax_bill'` (default): wooden clipboard (`"WINDOW COUNT: 12"` / `"PAY UP!"`) with royal wax seal.
 * - `variant: 'myth_busted'`: editorial badge crossing out `"DAYLIGHT ROBBERY"` with `"MYTH BUSTED!"` / `"FIRST PRINTED · 1863"`.
 * Local bounds: `x: -94..94`, `y: -68..60`.
 */
export function renderBritainWindowTaxLedger(
  options: Partial<PropRenderOptions> = {}
): string {
  const isMyth = options.variant === 'myth_busted';
  const variant = isMyth ? 'myth_busted' : 'tax_bill';
  const parts = (options.text ?? '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

  const line1 = (parts[0] ?? (isMyth ? 'MYTH BUSTED!' : 'WINDOW COUNT: 12')).toUpperCase();
  const line2 = (parts[1] ?? (isMyth ? 'FIRST PRINTED · 1863' : 'PAY UP!')).toUpperCase();
  const fill = options.color ?? (isMyth ? TOKENS.colors.slateDeep : TOKENS.colors.woodPlank);

  const inner = svgEl(
    'g',
    {
      'data-prop': 'britain_window_tax_ledger',
      'data-variant': variant,
      filter: svgUrl(TOKENS.filters.ids.stickerShadow),
    },
    isMyth ? renderMythBustedVariant(line1, line2, fill) : renderTaxBillVariant(line1, line2, fill)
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

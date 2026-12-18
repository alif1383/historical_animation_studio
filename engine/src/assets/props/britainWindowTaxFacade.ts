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

function renderWindowBay(cx: number, cy: number, bricked: boolean): string {
  const { envelopeCream, explosionYellow, pureWhite, woodPlank } = TOKENS.colors;
  const w = 32;
  const h = 40;
  const x = round2(cx - w / 2);
  const y = round2(cy - h / 2);

  if (bricked) {
    const mortarLines = [
      `M ${x + 2} ${y + 10} L ${x + w - 2} ${y + 10}`,
      `M ${x + 2} ${y + 20} L ${x + w - 2} ${y + 20}`,
      `M ${x + 2} ${y + 30} L ${x + w - 2} ${y + 30}`,
      `M ${x + 11} ${y + 2} L ${x + 11} ${y + 10}`,
      `M ${x + 22} ${y + 2} L ${x + 22} ${y + 10}`,
      `M ${x + 16} ${y + 10} L ${x + 16} ${y + 20}`,
      `M ${x + 10} ${y + 20} L ${x + 10} ${y + 30}`,
      `M ${x + 22} ${y + 20} L ${x + 22} ${y + 30}`,
      `M ${x + 16} ${y + 30} L ${x + 16} ${y + h - 2}`,
    ].join(' ');

    return svgEl('g', { 'data-part': 'bricked-window' }, [
      svgEl('rect', { x: x - 3, y: y - 5, width: w + 6, height: 6, rx: 1.5, fill: '#CBD5E1', ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
      svgEl('rect', { x, y, width: w, height: h, rx: 1.5, fill: '#9A3412', ...inkStrokeAttrs({ strokeWidth: 2.2 }) }),
      svgEl('rect', { x: x + 2, y: y + 10, width: 14, height: 10, fill: '#B45309', opacity: 0.72 }),
      svgEl('rect', { x: x + 16, y: y + 20, width: 14, height: 10, fill: '#7C2D12', opacity: 0.65 }),
      svgEl('path', { d: mortarLines, fill: 'none', stroke: envelopeCream, 'stroke-width': 1.5, opacity: 0.85 }),
      svgEl('rect', { x: x - 4, y: y + h - 1, width: w + 8, height: 6, rx: 1.5, fill: '#94A3B8', ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
    ]);
  }

  return svgEl('g', { 'data-part': 'open-window' }, [
    svgEl('rect', { x: x - 3, y: y - 5, width: w + 6, height: 6, rx: 1.5, fill: envelopeCream, ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
    svgEl('rect', { x, y, width: w, height: h, rx: 1.5, fill: explosionYellow, ...inkStrokeAttrs({ strokeWidth: 2.2 }) }),
    svgEl('path', {
      d: `M ${x + 5} ${y + 13} L ${x + 13} ${y + 5} M ${x + 17} ${y + 34} L ${x + 27} ${y + 24}`,
      stroke: pureWhite,
      'stroke-width': 2.2,
      'stroke-linecap': 'round',
      opacity: 0.85,
    }),
    svgEl('path', { d: `M ${cx} ${y} L ${cx} ${y + h} M ${x} ${cy} L ${x + w} ${cy}`, stroke: woodPlank, 'stroke-width': 2.4 }),
    svgEl('rect', { x: x - 4, y: y + h - 1, width: w + 8, height: 6, rx: 1.5, fill: envelopeCream, ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
  ]);
}

/**
 * Renders a crisp OverSimplified Georgian townhouse facade (`'britain_window_tax_facade'`)
 * anchored at bottom-center `(0, 0)`.
 * - `variant: 'open_windows'` (default): 6 sunny glowing multi-pane Georgian windows.
 * - `variant: 'bricked_up'`: solid red-brick mortar filling every window + `"NO WINDOWS HERE!"` placard.
 * Local bounds: `x: -94..94`, `y: -184..6`.
 */
export function renderBritainWindowTaxFacade(
  options: Partial<PropRenderOptions> = {}
): string {
  const isBricked = options.variant === 'bricked_up';
  const variant = isBricked ? 'bricked_up' : 'open_windows';
  const wallFill = options.color ?? (isBricked ? '#B97A57' : '#C98A5B');
  const roofFill = options.secondaryColor ?? '#334155';
  const signText = (options.text ?? 'NO WINDOWS HERE!').toUpperCase();

  const {
    inkOutline,
    envelopeCream,
    cabinetDark,
    woodDark,
    stampRed,
    statYellow,
    pureWhite,
    pureBlack,
  } = TOKENS.colors;

  const groundShadow = svgEl('ellipse', { cx: 0, cy: 2, rx: 88, ry: 6.5, fill: pureBlack, opacity: 0.24 });

  const roofAndChimneys = svgEl('g', { 'data-part': 'georgian-roof' }, [
    svgEl('rect', { x: -64, y: -182, width: 18, height: 28, rx: 2, fill: '#9A3412', ...inkStrokeAttrs({ strokeWidth: 2.2 }) }),
    svgEl('rect', { x: 46, y: -182, width: 18, height: 28, rx: 2, fill: '#9A3412', ...inkStrokeAttrs({ strokeWidth: 2.2 }) }),
    inkPath('M -86 -144 L -68 -166 L 68 -166 L 86 -144 Z', roofFill, { strokeWidth: 2.8 }),
    svgEl('rect', { x: -88, y: -148, width: 176, height: 10, rx: 2, fill: envelopeCream, ...inkStrokeAttrs({ strokeWidth: 2.4 }) }),
  ]);

  const facadeWall = svgEl('g', { 'data-part': 'georgian-wall' }, [
    svgEl('rect', { x: -82, y: -138, width: 164, height: 138, rx: 2, fill: wallFill, ...inkStrokeAttrs({ strokeWidth: 3 }) }),
    svgEl('rect', { x: -82, y: -90, width: 164, height: 6, fill: envelopeCream, ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
    inkPath('M -18 -40 A 18 14 0 0 1 18 -40 Z', isBricked ? cabinetDark : statYellow, { strokeWidth: 2 }),
    svgEl('rect', { x: -18, y: -40, width: 36, height: 40, fill: woodDark, ...inkStrokeAttrs({ strokeWidth: 2.4 }) }),
    svgEl('circle', { cx: 10, cy: -18, r: 2.8, fill: statYellow, stroke: inkOutline, 'stroke-width': 1.2 }),
    svgEl('rect', { x: -24, y: -5, width: 48, height: 6, rx: 1.5, fill: '#CBD5E1', ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
  ]);

  const windowCoords: Array<[number, number]> = [
    [-50, -114], [0, -114], [50, -114],
    [-50, -64], [0, -64], [50, -64],
  ];
  const windows = windowCoords.map(([wx, wy]) => renderWindowBay(wx, wy, isBricked));

  const brickSign = isBricked
    ? svgEl('g', { 'data-part': 'no-windows-sign', transform: 'translate(0, -86) rotate(-5)' }, [
        svgEl('rect', { x: -74, y: -15, width: 148, height: 30, rx: 4, fill: pureWhite, stroke: stampRed, 'stroke-width': 3 }),
        svgEl(
          'text',
          {
            x: 0,
            y: 6,
            'text-anchor': 'middle',
            'font-family': TOKENS.typography.fontFamilyDisplay,
            'font-size': 15.5,
            'font-weight': '900',
            'letter-spacing': '0.5',
            fill: stampRed,
          },
          escapeXml(signText)
        ),
      ])
    : '';

  const content = svgEl(
    'g',
    {
      'data-prop': 'britain_window_tax_facade',
      'data-variant': variant,
      filter: svgUrl(TOKENS.filters.ids.stickerShadow),
    },
    [groundShadow, roofAndChimneys, facadeWall, ...windows, brickSign]
  );

  const transform = svgTransform({
    x: options.x,
    y: options.y,
    scale: options.scale,
    rotate: options.rotate,
    flipX: options.flipX,
  });
  return transform || options.id || options.opacity !== undefined
    ? svgEl('g', { id: options.id, transform: transform || undefined, opacity: options.opacity }, content)
    : content;
}

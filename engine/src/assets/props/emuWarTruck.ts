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

function renderWheel(cx: number, cy: number, spinDeg: number): string {
  const { inkOutline, khakiBrown, cabinetGrey } = TOKENS.colors;
  return svgEl(
    'g',
    { 'data-part': 'truck-wheel', transform: `translate(${cx}, ${cy}) rotate(${spinDeg})` },
    [
      svgEl('circle', { cx: 0, cy: 0, r: 17, fill: '#27272A', ...inkStrokeAttrs({ strokeWidth: 2.6 }) }),
      svgEl('circle', { cx: 0, cy: 0, r: 9.5, fill: khakiBrown, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
      svgEl('line', { x1: -8, y1: 0, x2: 8, y2: 0, stroke: inkOutline, 'stroke-width': 2 }),
      svgEl('line', { x1: 0, y1: -8, x2: 0, y2: 8, stroke: inkOutline, 'stroke-width': 2 }),
      svgEl('circle', { cx: 0, cy: 0, r: 3.2, fill: cabinetGrey, ...inkStrokeAttrs({ strokeWidth: 1.5 }) }),
    ]
  );
}

/**
 * Renders a dusty 1930s Australian outback military truck with a bed-mounted Lewis machine gun
 * (`'emu_war_truck'`), anchored at bottom-center `(0, 0)`.
 * Variants: `'lewis_gun'` (firing muzzle flash + dusty wheels) | `'jammed'` (bent barrel, smoke puff & `'JAMMED!'` badge).
 * Local bounds: `x: -102..100`, `y: -120..8`.
 */
export function renderEmuWarTruck(options: Partial<PropRenderOptions> = {}): string {
  const variant = options.variant === 'jammed' ? 'jammed' : 'lewis_gun';
  const frameIndex =
    typeof options.frameIndex === 'number' && Number.isFinite(options.frameIndex)
      ? options.frameIndex
      : 0;
  const bodyColor = options.color ?? TOKENS.colors.khakiOlive;
  const woodColor = options.secondaryColor ?? TOKENS.colors.woodPlank;
  const {
    inkOutline,
    woodDark,
    cabinetDark,
    cabinetGrey,
    statYellow,
    stampRed,
    explosionYellow,
    explosionOrange,
    pureWhite,
  } = TOKENS.colors;

  const isJammed = variant === 'jammed';
  const bounceY = isJammed ? 0 : round2(Math.sin(frameIndex * 0.7) * 1.8);
  const wheelSpin = isJammed ? 12 : round2((frameIndex * 18) % 360);
  const showFlash = !isJammed && frameIndex % 6 < 3;

  const groundShadow = svgEl('ellipse', {
    cx: 0,
    cy: 2,
    rx: 88,
    ry: 7,
    fill: TOKENS.colors.pureBlack,
    opacity: 0.25,
  });

  // Trailing outback dust puffs when moving
  const dustPuffs = !isJammed
    ? svgEl('g', { 'data-part': 'truck-dust' }, [
        svgEl('circle', { cx: -86, cy: -10, r: 11, fill: '#E5C69B', opacity: 0.72 }),
        svgEl('circle', { cx: -96, cy: -16, r: 8, fill: '#F3DEC0', opacity: 0.65 }),
      ])
    : '';

  // Flatbed + cab + hood + fenders (facing +X right)
  const chassis = svgEl(
    'g',
    { 'data-part': 'truck-chassis', transform: `translate(0, ${bounceY})` },
    [
      // Undercarriage & bumper
      svgEl('rect', { x: -78, y: -26, width: 158, height: 10, rx: 3, fill: '#334155', ...inkStrokeAttrs({ strokeWidth: 2.3 }) }),
      svgEl('rect', { x: 76, y: -25, width: 12, height: 8, rx: 2, fill: cabinetGrey, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
      // Rear wooden truck bed
      svgEl('rect', { x: -76, y: -56, width: 88, height: 32, rx: 2, fill: woodColor, ...inkStrokeAttrs({ strokeWidth: 2.6 }) }),
      svgEl('line', { x1: -76, y1: -45, x2: 12, y2: -45, stroke: woodDark, 'stroke-width': 2.2 }),
      svgEl('line', { x1: -76, y1: -34, x2: 12, y2: -34, stroke: woodDark, 'stroke-width': 2.2 }),
      svgEl('line', { x1: -48, y1: -56, x2: -48, y2: -24, stroke: inkOutline, 'stroke-width': 2 }),
      svgEl('line', { x1: -18, y1: -56, x2: -18, y2: -24, stroke: inkOutline, 'stroke-width': 2 }),
      // 1930s rounded cab
      inkPath(
        'M 12 -24 L 12 -78 Q 12 -86 22 -86 L 44 -86 Q 52 -86 54 -76 L 58 -52 L 80 -48 Q 86 -46 86 -36 L 86 -24 Z',
        bodyColor,
        { strokeWidth: 2.8 }
      ),
      // Cab windshield window
      inkPath('M 20 -78 L 44 -78 L 48 -56 L 20 -56 Z', '#BAE6FD', { strokeWidth: 2.2 }),
      svgEl('line', { x1: 25, y1: -74, x2: 34, y2: -60, stroke: pureWhite, 'stroke-width': 2.4, opacity: 0.7 }),
      // Hood louver slats & radiator nose
      svgEl('line', { x1: 62, y1: -44, x2: 62, y2: -31, stroke: inkOutline, 'stroke-width': 1.8 }),
      svgEl('line', { x1: 68, y1: -43, x2: 68, y2: -31, stroke: inkOutline, 'stroke-width': 1.8 }),
      svgEl('line', { x1: 74, y1: -42, x2: 74, y2: -31, stroke: inkOutline, 'stroke-width': 1.8 }),
      // Round brass headlight
      svgEl('circle', { cx: 86, cy: -38, r: 5.5, fill: statYellow, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
      // Door handle & symmetrical military stencil emblem (safe under flipX)
      svgEl('rect', { x: 24, y: -44, width: 9, height: 3.5, rx: 1.5, fill: inkOutline }),
      svgEl('circle', { cx: -32, cy: -40, r: 9.5, fill: TOKENS.colors.khakiBrown, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
      inkPath(
        'M -32 -47 L -29.8 -42.2 L -24.6 -41.6 L -28.5 -38.1 L -27.4 -33 L -32 -35.6 L -36.6 -33 L -35.5 -38.1 L -39.4 -41.6 L -34.2 -42.2 Z',
        TOKENS.colors.envelopeCream,
        { strokeWidth: 1.4 }
      ),
    ]
  );

  // Bed-mounted Lewis Machine Gun (iconic fat cooling shroud + top pan magazine!)
  const lewisMount = svgEl(
    'g',
    { 'data-part': 'lewis-gun', transform: `translate(-28, ${round2(-56 + bounceY)})` },
    [
      // Tripod post
      svgEl('path', {
        d: 'M -12 0 L 0 -22 L 12 0',
        fill: 'none',
        stroke: inkOutline,
        'stroke-width': 4.2,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      }),
      // Wooden stock & receiver
      inkPath('M -28 -19 L -8 -23 L -8 -15 L -28 -11 Z', woodDark, { strokeWidth: 2.2 }),
      svgEl('rect', { x: -10, y: -25, width: 22, height: 11, rx: 2, fill: cabinetDark, ...inkStrokeAttrs({ strokeWidth: 2.3 }) }),
      // Iconic top circular Lewis pan magazine
      svgEl('ellipse', { cx: 2, cy: -28, rx: 11, ry: 4.5, fill: cabinetGrey, ...inkStrokeAttrs({ strokeWidth: 2.2 }) }),
      svgEl('ellipse', { cx: 2, cy: -29.5, rx: 5, ry: 2, fill: cabinetDark }),
      // Barrel: straight firing vs bent/drooping jammed comedy!
      isJammed
        ? svgEl('g', { 'data-part': 'jammed-barrel' }, [
            inkPath('M 12 -24 Q 26 -24 34 -16 Q 40 -9 46 -2 L 38 3 Q 33 -4 27 -10 Q 21 -15 12 -15 Z', '#475569', { strokeWidth: 2.4 }),
            // Cartoon smoke puff
            svgEl('circle', { cx: 10, cy: -40, r: 8, fill: '#CBD5E1', opacity: 0.85, ...inkStrokeAttrs({ strokeWidth: 1.6 }) }),
            svgEl('circle', { cx: 20, cy: -48, r: 10, fill: '#E2E8F0', opacity: 0.85, ...inkStrokeAttrs({ strokeWidth: 1.6 }) }),
            // Tilted comic "JAMMED!" tag
            svgEl('g', { transform: 'translate(22, -52) rotate(-9)' }, [
              svgEl('rect', {
                x: -44,
                y: -13,
                width: 88,
                height: 24,
                rx: 4,
                fill: statYellow,
                ...inkStrokeAttrs({ strokeWidth: 2.4 }),
              }),
              svgEl(
                'text',
                {
                  x: 0,
                  y: 4,
                  'text-anchor': 'middle',
                  'font-family': TOKENS.typography.fontFamilyDisplay,
                  'font-size': 15,
                  'font-weight': '900',
                  'letter-spacing': '0.6',
                  fill: stampRed,
                },
                escapeXml(options.text?.trim() || 'JAMMED!')
              ),
            ]),
          ])
        : svgEl('g', { 'data-part': 'firing-barrel' }, [
            svgEl('rect', { x: 12, y: -24, width: 34, height: 9, rx: 2, fill: '#475569', ...inkStrokeAttrs({ strokeWidth: 2.3 }) }),
            svgEl('rect', { x: 46, y: -22, width: 7, height: 5, rx: 1, fill: inkOutline }),
            showFlash
              ? svgEl('path', {
                  d: 'M 54 -19 L 68 -28 L 63 -21 L 78 -19 L 63 -16 L 68 -9 L 54 -17 Z',
                  fill: explosionYellow,
                  stroke: explosionOrange,
                  'stroke-width': 2,
                  'stroke-linejoin': 'round',
                })
              : '',
          ]),
    ]
  );

  const inner = svgEl(
    'g',
    {
      'data-prop': 'emu_war_truck',
      'data-variant': variant,
      filter: svgUrl(TOKENS.filters.ids.stickerShadow),
    },
    [groundShadow, dustPuffs, chassis, lewisMount, renderWheel(-52, -17, wheelSpin), renderWheel(56, -17, wheelSpin)]
  );

  const transform = svgTransform({
    x: options.x,
    y: options.y,
    scale: options.scale,
    rotate: options.rotate,
    flipX: options.flipX,
  });
  return transform || options.id || options.opacity !== undefined
    ? svgEl('g', { id: options.id, transform: transform || undefined, opacity: options.opacity }, inner)
    : inner;
}

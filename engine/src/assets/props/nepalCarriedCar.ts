import { TOKENS, svgUrl } from '../../theme/tokens';
import {
  inkPath,
  inkStrokeAttrs,
  round2,
  svgEl,
  svgTransform,
} from '../../engine/svgUtils';
import type { PropRenderOptions } from './types';

function renderVintageBody(bodyColor: string, trimColor: string, isRig: boolean): string {
  const { inkOutline, pureWhite, statYellow, cabinetGrey, cabinetDark, waxRed } = TOKENS.colors;
  const seatColor = waxRed;
  const glassColor = '#BAE6FD';

  return svgEl('g', { 'data-part': 'car-chassis' }, [
    // Exposed stripped axle brackets when wheels are removed ('bamboo_rig')
    ...(isRig
      ? [
          svgEl('rect', { x: -58, y: -22, width: 14, height: 6, rx: 2, fill: cabinetDark, ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
          svgEl('rect', { x: 40, y: -22, width: 14, height: 6, rx: 2, fill: cabinetDark, ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
        ]
      : []),
    // Main open-top vintage touring chassis (Rolls-Royce / Daimler silhouette)
    inkPath(
      'M -74 -26 L -74 -50 Q -74 -56, -66 -56 L -34 -56 L -22 -44 L 18 -44 L 24 -54 L 64 -52 Q 74 -52, 76 -42 L 78 -24 L 68 -20 L -68 -20 Z',
      bodyColor,
      { strokeWidth: 2.8 }
    ),
    // Lower shaded body molding stripe
    svgEl('path', {
      d: 'M -70 -31 L 74 -31 L 74 -23 L -70 -23 Z',
      fill: '#000000',
      opacity: 0.16,
    }),
    // Gold pinstripe accent along hood & door
    svgEl('line', {
      x1: -68,
      y1: -38,
      x2: 70,
      y2: -38,
      stroke: trimColor,
      'stroke-width': 2.6,
      'stroke-linecap': 'round',
    }),
    // Door seam + chrome handle
    svgEl('path', {
      d: 'M -24 -44 L -24 -22 M 12 -44 L 12 -22',
      fill: 'none',
      stroke: inkOutline,
      'stroke-width': 1.9,
    }),
    svgEl('line', { x1: -18, y1: -36, x2: -10, y2: -36, stroke: pureWhite, 'stroke-width': 2.4, 'stroke-linecap': 'round' }),
    // Engine hood louvers
    svgEl('path', {
      d: 'M 34 -46 L 34 -34 M 42 -46 L 42 -34 M 50 -46 L 50 -34 M 58 -46 L 58 -34',
      fill: 'none',
      stroke: inkOutline,
      'stroke-width': 1.7,
      'stroke-linecap': 'round',
    }),
    // Tall gleaming brass radiator grille at front (+X)
    svgEl('rect', {
      x: 68,
      y: -53,
      width: 11,
      height: 31,
      rx: 2,
      fill: statYellow,
      ...inkStrokeAttrs({ strokeWidth: 2.3 }),
    }),
    svgEl('path', {
      d: 'M 71 -49 L 71 -26 M 75 -49 L 75 -26',
      stroke: inkOutline,
      'stroke-width': 1.3,
    }),
    // Hood ornament (tiny winged mascot)
    inkPath('M 73 -53 L 72 -62 L 77 -58 L 75 -53 Z', statYellow, { strokeWidth: 1.6 }),
    // Brass headlamp + lens
    svgEl('ellipse', { cx: 81, cy: -42, rx: 5, ry: 6.5, fill: statYellow, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
    svgEl('ellipse', { cx: 83, cy: -42, rx: 2.2, ry: 4.5, fill: pureWhite }),
    // Windshield frame + tilted glass
    svgEl('polygon', {
      points: '18,-44 26,-70 33,-69 25,-44',
      fill: glassColor,
      opacity: 0.85,
      ...inkStrokeAttrs({ strokeWidth: 2.2 }),
    }),
    // Steering wheel
    svgEl('line', { x1: 18, y1: -44, x2: 10, y2: -54, stroke: inkOutline, 'stroke-width': 2.4, 'stroke-linecap': 'round' }),
    svgEl('ellipse', { cx: 9, cy: -55, rx: 5.5, ry: 2.2, transform: 'rotate(-36 9 -55)', fill: 'none', stroke: inkOutline, 'stroke-width': 2.2 }),
    // Royal leather seats (stripped frame in bamboo_rig vs plush crimson leather in luxury_cruiser)
    ...(isRig
      ? [
          svgEl('rect', { x: -58, y: -59, width: 16, height: 7, rx: 2, fill: cabinetGrey, ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
        ]
      : [
          inkPath('M -64 -56 Q -58 -68, -44 -68 L -38 -56 Z', seatColor, { strokeWidth: 2.2 }),
          inkPath('M -12 -44 Q -8 -61, 4 -61 L 8 -44 Z', seatColor, { strokeWidth: 2.2 }),
          // Brass bulb horn beside driver
          inkPath('M 20 -52 L 32 -56 L 34 -51 L 20 -49 Z', statYellow, { strokeWidth: 1.6 }),
          // Rear folded convertible canopy
          inkPath('M -76 -50 Q -82 -62, -68 -64 L -56 -56 Z', '#2B2420', { strokeWidth: 2.2 }),
        ]),
  ]);
}

function renderVintageWheel(cx: number, cy: number): string {
  const { pureWhite, statYellow, envelopeCream } = TOKENS.colors;
  return svgEl('g', { 'data-part': 'vintage-wheel', transform: `translate(${cx}, ${cy})` }, [
    svgEl('circle', { cx: 0, cy: 0, r: 19, fill: '#1F2937', ...inkStrokeAttrs({ strokeWidth: 2.6 }) }),
    svgEl('circle', { cx: 0, cy: 0, r: 12.5, fill: envelopeCream, ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
    svgEl('circle', { cx: 0, cy: 0, r: 8.5, fill: '#475569', ...inkStrokeAttrs({ strokeWidth: 1.5 }) }),
    svgEl('path', { d: 'M -8 0 L 8 0 M 0 -8 L 0 8 M -5.5 -5.5 L 5.5 5.5 M -5.5 5.5 L 5.5 -5.5', stroke: pureWhite, 'stroke-width': 1.4 }),
    svgEl('circle', { cx: 0, cy: 0, r: 3.6, fill: statYellow, ...inkStrokeAttrs({ strokeWidth: 1.4 }) }),
  ]);
}

function renderBambooRigging(): string {
  const { inkOutline, woodPlank, landTan } = TOKENS.colors;
  const bambooFill = '#D4B26A';
  const ropeColor = '#A16207';
  const nodeXs = [-96, -64, -32, 0, 32, 64, 96];

  return svgEl('g', { 'data-part': 'bamboo-rig' }, [
    // Rear upper cross-pole
    svgEl('rect', { x: -112, y: -25, width: 224, height: 8, rx: 4, fill: landTan, ...inkStrokeAttrs({ strokeWidth: 2.2 }) }),
    // Primary foreground bamboo carrying pole
    svgEl('rect', { x: -116, y: -17, width: 232, height: 10, rx: 5, fill: bambooFill, ...inkStrokeAttrs({ strokeWidth: 2.5 }) }),
    // Bamboo segment node rings
    ...nodeXs.map((nx) =>
      svgEl('line', { x1: nx, y1: -17, x2: nx, y2: -7, stroke: woodPlank, 'stroke-width': 2.2 })
    ),
    // Crisscross hemp rope lashings binding chassis to bamboo poles
    ...[-52, -16, 20, 56].map((rx) =>
      svgEl('g', { 'data-part': 'rope-lashing' }, [
        svgEl('path', {
          d: `M ${rx - 5} -34 L ${rx + 5} -7 M ${rx + 5} -34 L ${rx - 5} -7`,
          fill: 'none',
          stroke: inkOutline,
          'stroke-width': 4.4,
          'stroke-linecap': 'round',
        }),
        svgEl('path', {
          d: `M ${rx - 5} -34 L ${rx + 5} -7 M ${rx + 5} -34 L ${rx - 5} -7`,
          fill: 'none',
          stroke: ropeColor,
          'stroke-width': 2.2,
          'stroke-linecap': 'round',
        }),
      ])
    ),
  ]);
}

/**
 * Renders a 1920s–1940s European luxury touring car (`'nepal_carried_car'`) anchored at `(0, 0)`.
 * - `variant: 'bamboo_rig'` (default): wheel-less chassis lashed onto long bamboo carrying poles.
 * - `variant: 'luxury_cruiser'`: gleaming reassembled vintage car with whitewall tires & brass horn.
 * Local bounds: `x: -118..118`, `y: -76..6`.
 */
export function renderNepalCarriedCar(options: Partial<PropRenderOptions> = {}): string {
  const variant = options.variant === 'luxury_cruiser' ? 'luxury_cruiser' : 'bamboo_rig';
  const isRig = variant === 'bamboo_rig';
  const bodyColor = options.color ?? '#8C1D2C';
  const trimColor = options.secondaryColor ?? TOKENS.colors.statYellow;
  const frameIndex = typeof options.frameIndex === 'number' && Number.isFinite(options.frameIndex) ? options.frameIndex : 0;
  const bobY = isRig ? round2(Math.sin(frameIndex * 0.42) * 1.4) : 0;

  const groundShadow = svgEl('ellipse', {
    cx: 0,
    cy: 2,
    rx: isRig ? 96 : 82,
    ry: 6.5,
    fill: TOKENS.colors.pureBlack,
    opacity: 0.22,
  });

  const cruiserExtras = !isRig
    ? svgEl('g', { 'data-part': 'cruiser-fenders-and-wheels' }, [
        // Sweeping dark fenders + running board
        inkPath('M -82 -21 Q -70 -43, -44 -42 Q -34 -39, -30 -20 L 28 -20 Q 32 -40, 48 -42 Q 72 -42, 82 -21 L 78 -17 L -78 -17 Z', '#2B2420', { strokeWidth: 2.3 }),
        renderVintageWheel(-54, -19),
        renderVintageWheel(52, -19),
      ])
    : '';

  const content = svgEl(
    'g',
    {
      'data-prop': 'nepal_carried_car',
      'data-variant': variant,
      filter: svgUrl(TOKENS.filters.ids.stickerShadow),
    },
    [
      groundShadow,
      svgEl('g', { transform: bobY ? `translate(0, ${bobY})` : undefined }, [
        renderVintageBody(bodyColor, trimColor, isRig),
        isRig ? renderBambooRigging() : cruiserExtras,
      ]),
    ]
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

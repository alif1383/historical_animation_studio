import { TOKENS, svgUrl } from '../../theme/tokens';
import { inkPath, inkStrokeAttrs, round2, svgEl, svgTransform } from '../../engine/svgUtils';
import type { PropRenderOptions } from './types';

function renderSparkle(cx: number, cy: number, r: number): string {
  const ir = round2(r * 0.28);
  const d = [
    `M ${cx} ${round2(cy - r)} L ${round2(cx + ir)} ${round2(cy - ir)}`,
    `L ${round2(cx + r)} ${cy} L ${round2(cx + ir)} ${round2(cy + ir)}`,
    `L ${cx} ${round2(cy + r)} L ${round2(cx - ir)} ${round2(cy + ir)}`,
    `L ${round2(cx - r)} ${cy} L ${round2(cx - ir)} ${round2(cy - ir)} Z`,
  ].join(' ');
  return inkPath(d, '#FDE047', { strokeWidth: 1.1 });
}

function renderMingCloud(cx: number, cy: number, flip = false): string {
  const s = flip ? -1 : 1;
  const puff = inkPath(
    `M ${cx - 14 * s} ${cy + 3} C ${cx - 18 * s} ${cy + 3} ${cx - 19 * s} ${cy - 4} ${cx - 12 * s} ${cy - 4} C ${cx - 10 * s} ${cy - 10} ${cx + 2 * s} ${cy - 10} ${cx + 4 * s} ${cy - 3} C ${cx + 12 * s} ${cy - 4} ${cx + 17 * s} ${cy + 1} ${cx + 12 * s} ${cy + 5} L ${cx - 12 * s} ${cy + 5} Z`,
    '#FEF08A',
    { strokeWidth: 1.6 }
  );
  const curl = svgEl('path', {
    d: `M ${cx - 8 * s} ${cy + 1} C ${cx - 3 * s} ${cy - 3} ${cx + 4 * s} ${cy - 2} ${cx + 3 * s} ${cy + 2} C ${cx + 2 * s} ${cy + 4} ${cx - 2 * s} ${cy + 3} ${cx - 1 * s} ${cy + 1}`,
    fill: 'none',
    stroke: '#CA8A04',
    'stroke-width': 1.5,
    'stroke-linecap': 'round',
  });
  return svgEl('g', { 'data-part': 'ming-cloud' }, [puff, curl]);
}

function renderHoof(x1: number, x2: number, yTop: number, yBot: number): string {
  return inkPath(`M ${x1} ${yTop} L ${x2} ${yTop} L ${round2(x2 + 0.8)} ${yBot} L ${round2(x1 - 0.8)} ${yBot} Z`, '#3B2618', { strokeWidth: 2 });
}

function renderEye(cx: number, cy: number, r: number, px: number, pr: number): string {
  return svgEl('g', {}, [
    svgEl('circle', { cx, cy, r, fill: TOKENS.colors.pureWhite, ...inkStrokeAttrs({ strokeWidth: 1.6 }) }),
    svgEl('circle', { cx: px, cy, r: pr, fill: TOKENS.colors.pureBlack }),
    svgEl('circle', { cx: round2(px + 0.5), cy: round2(cy - 0.7), r: round2(pr * 0.35), fill: TOKENS.colors.pureWhite }),
  ]);
}

const SPOT_PATHS = [
  'M -20 -58 L -12 -62 L -10 -54 L -18 -51 Z',
  'M -6 -64 L 4 -65 L 6 -57 L -4 -56 Z',
  'M 9 -59 L 17 -57 L 15 -49 L 7 -51 Z',
  'M -13 -48 L -4 -50 L -3 -42 L -12 -42 Z',
  'M 2 -47 L 11 -46 L 10 -40 L 1 -41 Z',
  'M 16 -78 L 22 -80 L 21 -71 L 15 -70 Z',
  'M 19 -96 L 26 -98 L 25 -88 L 18 -88 Z',
  'M 22 -114 L 28 -116 L 27 -107 L 21 -107 Z',
  'M 25 -130 L 30 -132 L 29 -124 L 24 -124 Z',
];

function renderGiraffeBase(coatColor: string, spotColor: string): string[] {
  const shadow = svgEl('ellipse', { cx: 0, cy: 2, rx: 33, ry: 4, fill: TOKENS.colors.pureBlack, opacity: 0.24 });
  const farLegs = svgEl('g', { 'data-part': 'far-legs' }, [
    inkPath('M -24 -42 L -29 -5 L -23 -5 L -16 -42 Z', '#D49B35', { strokeWidth: 2.2 }),
    renderHoof(-29.2, -22.8, -6, -0.5),
    inkPath('M 11 -42 L 15 -5 L 21 -5 L 18 -42 Z', '#D49B35', { strokeWidth: 2.2 }),
    renderHoof(14.8, 21.2, -6, -0.5),
  ]);
  const tail = svgEl('g', { 'data-part': 'tail' }, [
    svgEl('path', { d: 'M -27 -54 C -37 -50 -41 -41 -43 -31', fill: 'none', stroke: TOKENS.colors.inkOutline, 'stroke-width': 4.8, 'stroke-linecap': 'round' }),
    svgEl('path', { d: 'M -27 -54 C -37 -50 -41 -41 -43 -31', fill: 'none', stroke: coatColor, 'stroke-width': 2.2, 'stroke-linecap': 'round' }),
    inkPath('M -43 -32 C -47 -28 -46 -22 -42 -22 C -39 -23 -39 -28 -43 -32 Z', '#3B2618', { strokeWidth: 1.8 }),
  ]);
  const body = inkPath(
    'M -28 -53 C -30 -65 -17 -72 1 -70 C 17 -68 25 -59 23 -47 C 21 -38 8 -36 -7 -37 C -21 -38 -27 -44 -28 -53 Z',
    coatColor,
    { strokeWidth: 2.5 }
  );
  const bodyShade = svgEl('path', { d: 'M -22 -41 C -12 -36 10 -36 20 -44 C 14 -39 -6 -38 -22 -41 Z', fill: TOKENS.colors.inkOutline, opacity: 0.14 });
  const neck = inkPath('M 11 -63 C 15 -91 20 -117 25 -141 L 34 -139 C 31 -115 26 -87 22 -55 C 18 -56 13 -59 11 -63 Z', coatColor, { strokeWidth: 2.5 });
  const maneDashes = svgEl('path', {
    d: 'M 11 -68 L 8 -70 M 13 -79 L 10 -81 M 15 -90 L 12 -92 M 17 -101 L 14 -103 M 19 -112 L 16 -114 M 21 -123 L 18 -125 M 23 -134 L 20 -136',
    fill: 'none', stroke: '#3B2618', 'stroke-width': 2.6, 'stroke-linecap': 'round',
  });
  const spots = svgEl('g', { 'data-part': 'spots', fill: spotColor, stroke: TOKENS.colors.inkOutline, 'stroke-width': 1 }, SPOT_PATHS.map((d) => svgEl('path', { d })));
  const nearLegs = svgEl('g', { 'data-part': 'near-legs' }, [
    inkPath('M -20 -44 L -23 -4 L -16 -4 L -11 -42 Z', coatColor, { strokeWidth: 2.4 }),
    renderHoof(-23.2, -15.8, -6, 0),
    inkPath('M 13 -44 L 18 -4 L 25 -4 L 21 -44 Z', coatColor, { strokeWidth: 2.4 }),
    renderHoof(17.8, 25.2, -6, 0),
  ]);
  const head = svgEl('g', { 'data-part': 'head' }, [
    inkPath('M 25 -148 C 18 -153 16 -146 23 -143 Z', '#D49B35', { strokeWidth: 2 }),
    svgEl('path', { d: 'M 27 -150 L 25 -161 M 33 -151 L 34 -162', fill: 'none', stroke: TOKENS.colors.inkOutline, 'stroke-width': 4, 'stroke-linecap': 'round' }),
    svgEl('path', { d: 'M 27 -150 L 25 -161 M 33 -151 L 34 -162', fill: 'none', stroke: coatColor, 'stroke-width': 2, 'stroke-linecap': 'round' }),
    svgEl('circle', { cx: 25, cy: -162, r: 3.1, fill: '#3B2618', ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
    svgEl('circle', { cx: 34, cy: -163, r: 3.1, fill: '#3B2618', ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
    inkPath('M 22 -144 C 22 -152 33 -154 39 -148 C 44 -145 50 -142 50 -136 C 50 -131 44 -129 37 -131 C 31 -132 23 -135 22 -144 Z', coatColor, { strokeWidth: 2.4 }),
    svgEl('path', { d: 'M 41 -142 C 46 -141 49 -138 49 -136 C 49 -132 44 -131 40 -132 C 39 -136 40 -140 41 -142 Z', fill: '#F6DCA4', opacity: 0.9 }),
    svgEl('circle', { cx: 45.5, cy: -138, r: 1.2, fill: '#3B2618' }),
    svgEl('path', { d: 'M 41 -134 Q 44.5 -131.8 47.5 -134.2', fill: 'none', stroke: TOKENS.colors.inkOutline, 'stroke-width': 1.7, 'stroke-linecap': 'round' }),
    inkPath('M 23 -145 C 14 -148 13 -140 22 -139 Z', coatColor, { strokeWidth: 2 }),
    renderEye(38, -144, 3.8, 39.1, 1.9),
    renderEye(31, -143, 4.4, 32.2, 2.2),
  ]);
  return [shadow, farLegs, tail, body, bodyShade, neck, maneDashes, spots, nearLegs, head];
}

/**
 * Renders a MapLore/OverSimplified East African giraffe or upgraded mythical Qilin (`'qilin_giraffe_prop'`),
 * anchored at bottom-center `(0, 0)` ground contact. Supports `variant: 'giraffe' | 'mythical_qilin'`.
 */
export function renderQilinGiraffeProp(options: Partial<PropRenderOptions> = {}): string {
  const variant = options.variant === 'mythical_qilin' ? 'mythical_qilin' : 'giraffe';
  const coatColor = options.color ?? '#EAB34B';
  const spotColor = options.secondaryColor ?? '#7C3F1D';
  const baseParts = renderGiraffeBase(coatColor, spotColor);
  const layers: string[] = [];

  if (variant === 'mythical_qilin') {
    const halo = svgEl('g', { 'data-part': 'qilin-halo' }, [
      svgEl('circle', { cx: 31, cy: -147, r: 18.5, fill: '#FEF08A', 'fill-opacity': 0.24, stroke: '#FACC15', 'stroke-width': 4.5, opacity: 0.85 }),
      svgEl('circle', { cx: 31, cy: -147, r: 15, fill: 'none', stroke: '#FEF08A', 'stroke-width': 1.8 }),
    ]);
    const crest = inkPath('M 27 -152 L 30 -160 L 33 -152 L 30 -150 Z', '#FACC15', { strokeWidth: 1.4 });
    const sparkles = svgEl('g', { 'data-part': 'qilin-sparkles' }, [
      renderSparkle(11, -158, 4.8),
      renderSparkle(49, -157, 4.2),
      renderSparkle(46, -121, 3.8),
      renderSparkle(10, -104, 4.4),
      renderSparkle(38, -82, 3.4),
    ]);
    const clouds = svgEl('g', { 'data-part': 'qilin-clouds' }, [
      renderMingCloud(-29, -4, false),
      renderMingCloud(28, -3, true),
    ]);
    layers.push(halo, ...baseParts, crest, sparkles, clouds);
  } else {
    layers.push(...baseParts);
  }

  const inner = svgEl('g', { 'data-prop': 'qilin_giraffe_prop', 'data-variant': variant, filter: svgUrl(TOKENS.filters.ids.stickerShadow) }, layers);
  const transform = svgTransform({ x: options.x, y: options.y, scale: options.scale, rotate: options.rotate, flipX: options.flipX });
  return transform || options.id || options.opacity !== undefined
    ? svgEl('g', { id: options.id, transform: transform || undefined, opacity: options.opacity }, inner)
    : inner;
}
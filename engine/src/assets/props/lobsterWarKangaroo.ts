import { TOKENS, svgUrl } from '../../theme/tokens';
import { inkPath, inkStrokeAttrs, round2, svgEl, svgTransform } from '../../engine/svgUtils';
import type { PropRenderOptions } from './types';

function renderWing(side: 'left' | 'right', flapDeg: number): string {
  const isLeft = side === 'left';
  const pivotX = isLeft ? -8 : 12;
  const pivotY = isLeft ? -78 : -82;
  const angle = isLeft ? round2(-flapDeg) : round2(flapDeg);
  const scaleX = isLeft ? 1 : -0.92;

  const wingShape = inkPath(
    'M 0 0 C -18 -26 -48 -46 -74 -50 C -68 -36 -59 -30 -50 -25 C -58 -20 -61 -12 -46 -9 C -50 -3 -44 5 -28 6 C -16 7 -6 5 0 0 Z',
    TOKENS.colors.pureWhite,
    { strokeWidth: 2.5 }
  );
  const wingShade = svgEl('path', {
    d: 'M -6 -2 C -21 -14 -45 -24 -64 -29 C -55 -20 -48 -15 -39 -12 C -45 -7 -41 1 -26 3 C -15 4 -8 2 -6 -2 Z',
    fill: '#CBD5E1',
    opacity: 0.72,
  });
  const featherLines = svgEl('path', {
    d: 'M -18 -11 Q -38 -25 -58 -36 M -14 -4 Q -32 -12 -49 -17 M -11 1 Q -25 0 -37 -2',
    fill: 'none',
    stroke: TOKENS.colors.inkOutline,
    'stroke-width': 1.6,
    'stroke-linecap': 'round',
    opacity: 0.65,
  });
  const motionArcs = svgEl('path', {
    d: 'M -58 -55 Q -70 -59 -78 -51 M -63 -49 Q -73 -51 -79 -44',
    fill: 'none',
    stroke: TOKENS.colors.inkOutline,
    'stroke-width': 2.1,
    'stroke-linecap': 'round',
    opacity: 0.85,
  });

  return svgEl(
    'g',
    { 'data-part': isLeft ? 'wing-near' : 'wing-far', transform: `translate(${pivotX}, ${pivotY}) rotate(${angle}) scale(${scaleX}, 1)` },
    [wingShape, wingShade, featherLines, motionArcs]
  );
}

/**
 * Renders an OverSimplified ochre-tan kangaroo (`'lobster_war_kangaroo'`) anchored at `(0, 0)`.
 * Supports `variant: 'winged' | 'normal'`, `color`, `secondaryColor`, and `frameIndex` for wing flap.
 * Local bounds: `x: -88..86`, `y: -138..9`.
 */
export function renderLobsterWarKangaroo(options: Partial<PropRenderOptions> = {}): string {
  const variant = options.variant === 'normal' ? 'normal' : 'winged';
  const frameIndex = typeof options.frameIndex === 'number' && Number.isFinite(options.frameIndex) ? options.frameIndex : 0;
  const furColor = options.color ?? '#D98A4E';
  const bellyColor = options.secondaryColor ?? '#F5D6A8';
  const furShade = '#B46A34';
  const flapDeg = round2(Math.sin(frameIndex * 0.45) * 7);

  const groundShadow = svgEl('ellipse', { cx: 0, cy: 2, rx: 46, ry: 7, fill: TOKENS.colors.pureBlack, opacity: 0.24 });

  const tail = svgEl('g', { 'data-part': 'tail' }, [
    inkPath('M -14 -24 C -40 -16 -64 -24 -75 -43 C -69 -48 -54 -36 -38 -32 C -26 -30 -18 -36 -11 -40 Z', furColor, { strokeWidth: 2.6 }),
    svgEl('path', { d: 'M -15 -22 C -38 -17 -58 -24 -70 -39 C -56 -28 -37 -24 -15 -28 Z', fill: furShade, opacity: 0.45 }),
  ]);

  const legsAndFeet = svgEl('g', { 'data-part': 'hind-legs' }, [
    inkPath('M 6 -22 L 15 -4 L 36 -2 C 39 1 37 5 30 5 L 8 4 L 2 -14 Z', furShade, { strokeWidth: 2.4 }),
    inkPath('M -18 -46 C -26 -34 -24 -14 -12 -4 L -6 4 L 24 4 C 28 1 25 -4 18 -4 L 5 -6 C 10 -20 8 -40 -2 -48 Z', furColor, { strokeWidth: 2.6 }),
  ]);

  const torsoAndPouch = svgEl('g', { 'data-part': 'torso' }, [
    inkPath('M -18 -92 C -25 -70 -24 -36 -16 -12 C -4 -4 14 -6 22 -14 C 25 -36 20 -70 12 -92 Z', furColor, { strokeWidth: 2.7 }),
    svgEl('path', { d: 'M -2 -82 C 9 -76 17 -56 17 -30 C 15 -14 5 -10 -4 -14 C -8 -36 -8 -66 -2 -82 Z', fill: bellyColor }),
    svgEl('path', { d: 'M -2 -44 Q 8 -37 16 -45', fill: 'none', stroke: TOKENS.colors.inkOutline, 'stroke-width': 2.2, 'stroke-linecap': 'round' }),
    svgEl('path', { d: 'M 0 -40 Q 8 -34 14 -40', fill: 'none', stroke: furShade, 'stroke-width': 1.5, 'stroke-dasharray': '3 3', 'stroke-linecap': 'round' }),
  ]);

  const paws = svgEl('g', { 'data-part': 'tucked-paws' }, [
    inkPath('M 14 -72 C 25 -71 32 -65 30 -57 C 27 -54 22 -57 20 -63 L 12 -65 Z', furShade, { strokeWidth: 2.2 }),
    inkPath('M 8 -70 C 20 -68 27 -62 24 -54 C 20 -52 16 -55 14 -61 L 6 -63 Z', furColor, { strokeWidth: 2.3 }),
  ]);

  const headAndEars = svgEl('g', { 'data-part': 'head' }, [
    inkPath('M -6 -112 C -10 -126 -8 -136 -1 -136 C 4 -136 5 -124 3 -114 Z', furColor, { strokeWidth: 2.3 }),
    inkPath('M 3 -114 C 5 -128 11 -137 16 -135 C 20 -133 17 -120 12 -112 Z', furColor, { strokeWidth: 2.3 }),
    svgEl('path', { d: 'M 6 -115 C 8 -124 12 -130 14 -129 C 16 -127 14 -119 10 -114 Z', fill: bellyColor }),
    inkPath('M -11 -90 C -13 -104 -9 -115 2 -116 C 14 -117 24 -110 34 -105 C 38 -102 37 -95 29 -93 C 20 -91 12 -92 9 -88 Z', furColor, { strokeWidth: 2.6 }),
    svgEl('ellipse', { cx: 33, cy: -102, rx: 3.5, ry: 2.6, fill: TOKENS.colors.inkOutline }),
    svgEl('path', { d: 'M 15 -97 Q 22 -94 28 -97', fill: 'none', stroke: TOKENS.colors.inkOutline, 'stroke-width': 2.1, 'stroke-linecap': 'round' }),
    svgEl('circle', { cx: 5, cy: -108, r: 6, fill: TOKENS.colors.pureWhite, ...inkStrokeAttrs({ strokeWidth: 2.1 }) }),
    svgEl('circle', { cx: 16.5, cy: -107, r: 5.4, fill: TOKENS.colors.pureWhite, ...inkStrokeAttrs({ strokeWidth: 2.1 }) }),
    svgEl('circle', { cx: 6.5, cy: -107, r: 2.3, fill: TOKENS.colors.inkOutline }),
    svgEl('circle', { cx: 15.8, cy: -108.5, r: 2.1, fill: TOKENS.colors.inkOutline }),
    svgEl('path', { d: 'M 0 -116 Q 5 -119 9 -115 M 13 -115 Q 18 -118 22 -114', fill: 'none', stroke: TOKENS.colors.inkOutline, 'stroke-width': 1.9, 'stroke-linecap': 'round' }),
  ]);

  const farWing = variant === 'winged' ? renderWing('right', flapDeg) : null;
  const nearWing = variant === 'winged' ? renderWing('left', flapDeg) : null;

  const inner = svgEl(
    'g',
    { 'data-prop': 'lobster_war_kangaroo', 'data-variant': variant, filter: svgUrl(TOKENS.filters.ids.stickerShadow) },
    [groundShadow, farWing, tail, legsAndFeet, torsoAndPouch, paws, headAndEars, nearWing]
  );

  const transform = svgTransform({ x: options.x, y: options.y, scale: options.scale, rotate: options.rotate, flipX: options.flipX });
  return transform || options.id || options.opacity !== undefined
    ? svgEl('g', { id: options.id, transform: transform || undefined, opacity: options.opacity }, inner)
    : inner;
}

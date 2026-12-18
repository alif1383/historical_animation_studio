import { TOKENS, svgUrl } from '../../theme/tokens';
import { inkPath, inkStrokeAttrs, round2, svgEl, svgTransform } from '../../engine/svgUtils';
import type { PropRenderOptions } from './types';

function renderBeretAndBaguette(): { beret: string; baguette: string } {
  const beret = svgEl('g', { 'data-part': 'french-beret', transform: 'translate(13, -64) rotate(-14)' }, [
    inkPath('M -18 3 C -20 -9 -9 -14 2 -14 C 13 -14 21 -8 18 3 C 9 6 -9 6 -18 3 Z', TOKENS.colors.franceBlue, { strokeWidth: 2.3 }),
    svgEl('path', { d: 'M -14 1 C -6 4 7 4 14 1', fill: 'none', stroke: '#1E3A8A', 'stroke-width': 2.2, 'stroke-linecap': 'round' }),
    inkPath('M -1 -14 L 1 -19 L 4 -14 Z', '#1E3A8A', { strokeWidth: 1.8 }),
  ]);

  const baguette = svgEl('g', { 'data-part': 'baguette', transform: 'translate(22, -16) rotate(-18)' }, [
    inkPath('M -22 -5 C -24 -9 20 -9 22 -5 C 24 -1 24 4 20 6 C 12 8 -14 8 -20 6 C -24 4 -24 -1 -22 -5 Z', '#D99B52', { strokeWidth: 2.2 }),
    svgEl('path', { d: 'M -13 -4 L -8 3 M -2 -5 L 3 3 M 9 -4 L 14 3', fill: 'none', stroke: '#F5D08A', 'stroke-width': 2.1, 'stroke-linecap': 'round' }),
  ]);

  return { beret, baguette };
}

function renderWalkingLegs(frameIndex: number, darkShell: string, shellColor: string): string {
  const anchors = [-18, -8, 2, 12];
  const backLegs: string[] = [];
  const frontLegs: string[] = [];

  anchors.forEach((ax, i) => {
    const phase = frameIndex * 0.45 + i * 1.45;
    const stepA = round2(Math.sin(phase) * 3.2);
    const stepB = round2(Math.sin(phase + Math.PI) * 3.2);
    backLegs.push(
      inkPath(`M ${ax - 2} -18 L ${round2(ax - 7)} -8 L ${round2(ax - 10 + stepB)} 2`, darkShell, { strokeWidth: 2.2 })
    );
    frontLegs.push(
      inkPath(`M ${ax} -15 L ${round2(ax - 4)} -5 L ${round2(ax - 6 + stepA)} 5`, shellColor, { strokeWidth: 2.4 })
    );
  });

  return svgEl('g', { 'data-part': 'walking-legs' }, [...backLegs, ...frontLegs]);
}

function renderClawsAndAntennae(frameIndex: number, shellColor: string, darkShell: string): { antennae: string; claws: string } {
  const pinch = round2(Math.sin(frameIndex * 0.35) * 4);
  const antennae = svgEl('g', { 'data-part': 'antennae' }, [
    svgEl('path', {
      d: 'M 25 -52 C 16 -74 -10 -86 -26 -82 M 31 -49 C 44 -70 58 -76 64 -68',
      fill: 'none',
      stroke: TOKENS.colors.inkOutline,
      'stroke-width': 3.2,
      'stroke-linecap': 'round',
    }),
    svgEl('path', {
      d: 'M 25 -52 C 16 -74 -10 -86 -26 -82 M 31 -49 C 44 -70 58 -76 64 -68',
      fill: 'none',
      stroke: '#F87171',
      'stroke-width': 1.5,
      'stroke-linecap': 'round',
    }),
  ]);

  const claws = svgEl('g', { 'data-part': 'snapping-claws' }, [
    inkPath('M 24 -34 L 39 -42 L 48 -50', darkShell, { strokeWidth: 3.4 }),
    inkPath('M 45 -48 C 51 -59 61 -58 58 -49 C 56 -46 50 -46 47 -46 Z', darkShell, { strokeWidth: 2.1 }),
    inkPath('M 22 -24 L 38 -31 L 49 -40', shellColor, { strokeWidth: 3.8 }),
    inkPath('M 46 -39 C 54 -52 65 -49 62 -39 C 58 -36 51 -36 48 -37 Z', '#EF4444', { strokeWidth: 2.3 }),
    inkPath(`M 48 -36 C 55 -35 63 -30 ${round2(60 - pinch * 0.3)} ${round2(-24 - pinch * 0.5)} C 54 -25 49 -30 47 -34 Z`, shellColor, { strokeWidth: 2.1 }),
  ]);

  return { antennae, claws };
}

/**
 * Renders a comical OverSimplified crimson spiny lobster (`'lobster_war_lobster'`) anchored at `(0, 0)`.
 * Supports `variant: 'crawling' | 'beret'`, `color`, and `frameIndex` for subtle leg & claw wiggle.
 * Local bounds: `x: -66..66`, `y: -88..8`.
 */
export function renderLobsterWarLobster(options: Partial<PropRenderOptions> = {}): string {
  const variant = options.variant === 'beret' ? 'beret' : 'crawling';
  const frameIndex = typeof options.frameIndex === 'number' && Number.isFinite(options.frameIndex) ? options.frameIndex : 0;
  const shellColor = options.color ?? '#DC2626';
  const brightShell = '#EF4444';
  const darkShell = '#991B1B';

  const groundShadow = svgEl('ellipse', { cx: -2, cy: 2, rx: 46, ry: 6, fill: TOKENS.colors.pureBlack, opacity: 0.24 });

  const tailFan = svgEl('g', { 'data-part': 'tail-fan' }, [
    inkPath('M -46 -26 C -59 -34 -66 -26 -62 -17 C -56 -16 -49 -19 -45 -22 Z', darkShell, { strokeWidth: 2.2 }),
    inkPath('M -46 -22 C -62 -20 -65 -9 -56 -7 C -50 -9 -46 -14 -44 -19 Z', shellColor, { strokeWidth: 2.2 }),
    inkPath('M -44 -19 C -56 -10 -53 -1 -44 -3 C -40 -7 -40 -14 -41 -18 Z', darkShell, { strokeWidth: 2.1 }),
  ]);

  const tailSegments = svgEl('g', { 'data-part': 'tail-segments' }, [
    inkPath('M -47 -29 C -47 -37 -36 -39 -33 -30 C -32 -21 -38 -15 -45 -18 Z', shellColor, { strokeWidth: 2.4 }),
    inkPath('M -38 -34 C -38 -43 -25 -44 -22 -33 C -21 -22 -28 -15 -36 -18 Z', brightShell, { strokeWidth: 2.4 }),
    inkPath('M -28 -38 C -27 -47 -13 -48 -11 -35 C -10 -22 -18 -14 -26 -17 Z', shellColor, { strokeWidth: 2.5 }),
    svgEl('path', { d: 'M -41 -23 Q -36 -18 -30 -20 M -31 -22 Q -25 -17 -19 -19', fill: 'none', stroke: darkShell, 'stroke-width': 2.2, 'stroke-linecap': 'round' }),
  ]);

  const carapace = svgEl('g', { 'data-part': 'carapace' }, [
    inkPath('M -17 -44 C -4 -53 20 -52 32 -40 C 37 -32 34 -18 22 -15 C 6 -12 -12 -14 -19 -24 C -22 -31 -21 -40 -17 -44 Z', brightShell, { strokeWidth: 2.7 }),
    svgEl('path', { d: 'M -15 -24 C -4 -17 14 -16 27 -21 C 29 -17 23 -14 14 -14 C -2 -14 -13 -17 -17 -22 Z', fill: darkShell, opacity: 0.72 }),
    svgEl('path', { d: 'M -8 -41 C 2 -46 15 -45 23 -39 C 14 -41 2 -41 -7 -37 Z', fill: '#FCA5A5', opacity: 0.8 }),
    inkPath('M -5 -47 L -2 -53 L 2 -47 M 6 -48 L 10 -54 L 14 -47 M 17 -46 L 22 -51 L 24 -44', shellColor, { strokeWidth: 2 }),
  ]);

  const eyesAndFace = svgEl('g', { 'data-part': 'face' }, [
    svgEl('path', { d: 'M 21 -45 L 22 -55 M 29 -42 L 33 -52', stroke: TOKENS.colors.inkOutline, 'stroke-width': 3.2, 'stroke-linecap': 'round' }),
    svgEl('circle', { cx: 22, cy: -58, r: 6.5, fill: TOKENS.colors.pureWhite, ...inkStrokeAttrs({ strokeWidth: 2.2 }) }),
    svgEl('circle', { cx: 34, cy: -55, r: 6, fill: TOKENS.colors.pureWhite, ...inkStrokeAttrs({ strokeWidth: 2.2 }) }),
    svgEl('circle', { cx: 23.8, cy: -57.5, r: 2.5, fill: TOKENS.colors.inkOutline }),
    svgEl('circle', { cx: 32.5, cy: -54.5, r: 2.4, fill: TOKENS.colors.inkOutline }),
    svgEl('path', { d: 'M 26 -30 Q 31 -26 35 -31', fill: 'none', stroke: TOKENS.colors.inkOutline, 'stroke-width': 2.2, 'stroke-linecap': 'round' }),
  ]);

  const legs = renderWalkingLegs(frameIndex, darkShell, shellColor);
  const { antennae, claws } = renderClawsAndAntennae(frameIndex, shellColor, darkShell);
  const frenchGear = variant === 'beret' ? renderBeretAndBaguette() : null;

  const inner = svgEl(
    'g',
    { 'data-prop': 'lobster_war_lobster', 'data-variant': variant, filter: svgUrl(TOKENS.filters.ids.stickerShadow) },
    [groundShadow, tailFan, tailSegments, legs, antennae, carapace, claws, eyesAndFace, frenchGear?.baguette, frenchGear?.beret]
  );

  const transform = svgTransform({ x: options.x, y: options.y, scale: options.scale, rotate: options.rotate, flipX: options.flipX });
  return transform || options.id || options.opacity !== undefined
    ? svgEl('g', { id: options.id, transform: transform || undefined, opacity: options.opacity }, inner)
    : inner;
}

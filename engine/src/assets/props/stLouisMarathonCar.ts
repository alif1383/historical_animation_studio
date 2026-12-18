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

function renderSpokeWheel(cx: number, cy: number): string {
  const { inkOutline, statYellow, woodPlank, envelopeCream } = TOKENS.colors;
  return svgEl('g', { 'data-part': 'brass-wheel', transform: `translate(${cx}, ${cy})` }, [
    svgEl('circle', { cx: 0, cy: 0, r: 18, fill: '#1F2937', ...inkStrokeAttrs({ strokeWidth: 2.6 }) }),
    svgEl('circle', { cx: 0, cy: 0, r: 12.5, fill: envelopeCream, ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
    svgEl('circle', { cx: 0, cy: 0, r: 9.5, fill: woodPlank, ...inkStrokeAttrs({ strokeWidth: 1.5 }) }),
    svgEl('path', {
      d: 'M -9 0 L 9 0 M 0 -9 L 0 9 M -6.4 -6.4 L 6.4 6.4 M -6.4 6.4 L 6.4 -6.4',
      stroke: inkOutline,
      'stroke-width': 1.5,
    }),
    svgEl('circle', { cx: 0, cy: 0, r: 3.6, fill: statYellow, ...inkStrokeAttrs({ strokeWidth: 1.5 }) }),
  ]);
}

function renderDustPlumes(): string {
  const { inkOutline, landTan } = TOKENS.colors;
  return svgEl('g', { 'data-part': 'dust-plumes' }, [
    svgEl('circle', { cx: -86, cy: -22, r: 18, fill: landTan, opacity: 0.92, ...inkStrokeAttrs({ strokeWidth: 2.2 }) }),
    svgEl('circle', { cx: -102, cy: -34, r: 22, fill: '#D2B48C', opacity: 0.88, ...inkStrokeAttrs({ strokeWidth: 2.2 }) }),
    svgEl('circle', { cx: -116, cy: -18, r: 15, fill: '#A88962', opacity: 0.9, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
    svgEl('circle', { cx: -76, cy: -39, r: 13, fill: '#C8AD84', opacity: 0.85, ...inkStrokeAttrs({ strokeWidth: 1.9 }) }),
    // Exhaust puff streaks
    svgEl('path', {
      d: 'M -64 -18 Q -74 -22, -80 -16 M -62 -28 Q -74 -34, -84 -30',
      fill: 'none',
      stroke: inkOutline,
      'stroke-width': 2.2,
      'stroke-linecap': 'round',
    }),
  ]);
}

/**
 * Renders a quirky 1904 brass-era touring motorcar (`'st_louis_marathon_car'`)
 * anchored at bottom-center `(0, 0)`.
 * - `variant: 'hitchhike'` (default): open-top 1904 touring car with `"10 MILES FREE!"` placard.
 * - `variant: 'dust_cloud'`: official trailing motorcar kicking up massive brown Missouri dust clouds.
 * Local bounds: `x: -134..92`, `y: -88..6`.
 */
export function renderStLouisMarathonCar(
  options: Partial<PropRenderOptions> = {}
): string {
  const isDust = options.variant === 'dust_cloud';
  const variant = isDust ? 'dust_cloud' : 'hitchhike';
  const {
    inkOutline,
    pureBlack,
    pureWhite,
    statYellow,
    waxRed,
    envelopeCream,
    landTan,
  } = TOKENS.colors;

  const bodyFill = options.color ?? (isDust ? '#334155' : waxRed);
  const trimColor = options.secondaryColor ?? statYellow;
  const placardText = (options.text ?? '10 MILES FREE!').toUpperCase();

  const shadow = svgEl('ellipse', {
    cx: 2,
    cy: 2,
    rx: 76,
    ry: 7,
    fill: pureBlack,
    opacity: 0.24,
  });

  const dustLayer = isDust
    ? renderDustPlumes()
    : svgEl('g', { 'data-part': 'speed-puffs' }, [
        svgEl('circle', { cx: -84, cy: -18, r: 10, fill: landTan, opacity: 0.78, ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
        svgEl('circle', { cx: -97, cy: -24, r: 7.5, fill: '#D2B48C', opacity: 0.72, ...inkStrokeAttrs({ strokeWidth: 1.6 }) }),
      ]);

  const chassis = svgEl('g', { 'data-part': 'touring-chassis' }, [
    // Running board & fender arches
    inkPath(
      'M -68 -16 Q -44 -34, -22 -16 L 26 -16 Q 48 -34, 72 -16 L 72 -11 L -68 -11 Z',
      '#1E293B',
      { strokeWidth: 2.2 }
    ),
    // Open-top 1904 tonneau body
    inkPath(
      'M -66 -22 L -68 -52 Q -68 -58, -58 -58 L -28 -58 L -18 -42 L 22 -42 L 28 -52 L 66 -50 Q 74 -50, 76 -40 L 76 -22 Z',
      bodyFill,
      { strokeWidth: 2.8 }
    ),
    // Lower shading band
    svgEl('path', {
      d: 'M -64 -30 L 74 -30 L 74 -22 L -64 -22 Z',
      fill: pureBlack,
      opacity: 0.16,
    }),
    // Brass pinstripe & engine louvers
    svgEl('line', {
      x1: -62,
      y1: -37,
      x2: 70,
      y2: -37,
      stroke: trimColor,
      'stroke-width': 2.5,
      'stroke-linecap': 'round',
    }),
    svgEl('path', {
      d: 'M 36 -45 L 36 -33 M 44 -45 L 44 -33 M 52 -45 L 52 -33 M 60 -45 L 60 -33',
      fill: 'none',
      stroke: inkOutline,
      'stroke-width': 1.7,
      'stroke-linecap': 'round',
    }),
    // Brass radiator grille & headlamp (+X front)
    svgEl('rect', {
      x: 68,
      y: -51,
      width: 11,
      height: 29,
      rx: 2,
      fill: statYellow,
      ...inkStrokeAttrs({ strokeWidth: 2.2 }),
    }),
    svgEl('ellipse', {
      cx: 82,
      cy: -41,
      rx: 5.5,
      ry: 7,
      fill: statYellow,
      ...inkStrokeAttrs({ strokeWidth: 2 }),
    }),
    svgEl('ellipse', { cx: 84, cy: -41, rx: 2.2, ry: 4.5, fill: pureWhite }),
    // Upright brass windshield & steering wheel
    svgEl('polygon', {
      points: '20,-42 26,-70 32,-69 26,-42',
      fill: '#BAE6FD',
      opacity: 0.85,
      ...inkStrokeAttrs({ strokeWidth: 2.2 }),
    }),
    svgEl('line', { x1: 20, y1: -42, x2: 11, y2: -54, stroke: inkOutline, 'stroke-width': 2.4, 'stroke-linecap': 'round' }),
    svgEl('ellipse', {
      cx: 10,
      cy: -55,
      rx: 5.5,
      ry: 2.2,
      transform: 'rotate(-36 10 -55)',
      fill: 'none',
      stroke: inkOutline,
      'stroke-width': 2.2,
    }),
    // Tufted leather seats + brass bulb horn
    inkPath('M -60 -58 Q -54 -69, -40 -69 L -34 -58 Z', '#5C3A21', { strokeWidth: 2.2 }),
    inkPath('M -10 -42 Q -6 -59, 6 -59 L 10 -42 Z', '#5C3A21', { strokeWidth: 2.2 }),
    inkPath('M 22 -52 L 35 -56 L 36 -51 L 22 -49 Z', statYellow, { strokeWidth: 1.6 }),
  ]);

  const placard = !isDust
    ? svgEl('g', { 'data-part': 'bumper-placard', transform: 'translate(-20, -76) rotate(-5)' }, [
        svgEl('rect', {
          x: -54,
          y: -12,
          width: 108,
          height: 22,
          rx: 5,
          fill: envelopeCream,
          ...inkStrokeAttrs({ strokeWidth: 2.4 }),
        }),
        svgEl(
          'text',
          {
            x: 0,
            y: 3.5,
            'text-anchor': 'middle',
            'font-family': TOKENS.typography.fontFamilyDisplay,
            'font-size': 12.5,
            'font-weight': '900',
            'letter-spacing': '0.4',
            fill: waxRed,
          },
          escapeXml(placardText)
        ),
      ])
    : '';

  const inner = svgEl(
    'g',
    {
      'data-prop': 'st_louis_marathon_car',
      'data-variant': variant,
      filter: svgUrl(TOKENS.filters.ids.stickerShadow),
    },
    [shadow, dustLayer, chassis, renderSpokeWheel(-44, -18), renderSpokeWheel(48, -18), placard]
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

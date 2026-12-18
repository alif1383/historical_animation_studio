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

function renderGallopCourier(
  coatColor: string,
  royalColor: string,
  frameIndex: number,
  fps: number
): string {
  const t = frameIndex / Math.max(1, fps);
  const stride = Math.sin(t * 20);
  const bob = round2(Math.abs(Math.cos(t * 20)) * -3.5);
  const frontAngle = round2(stride * 22);
  const backAngle = round2(-stride * 22);
  const gold = TOKENS.colors.statYellow;
  const darkMane = TOKENS.colors.hairDark;

  const dust = svgEl('g', { 'data-part': 'gallop-dust', opacity: 0.72 }, [
    svgEl('circle', { cx: -52, cy: -6, r: 7, fill: '#E5DEC9', stroke: '#A8997B', 'stroke-width': 1.5 }),
    svgEl('circle', { cx: -62, cy: -11, r: 5, fill: '#F4ECD8', stroke: '#A8997B', 'stroke-width': 1.3 }),
    svgEl('line', { x1: -66, y1: -44, x2: -46, y2: -44, stroke: TOKENS.colors.pureWhite, 'stroke-width': 2.4, 'stroke-linecap': 'round' }),
    svgEl('line', { x1: -62, y1: -32, x2: -44, y2: -32, stroke: gold, 'stroke-width': 2.2, 'stroke-linecap': 'round' }),
  ]);

  const shadow = svgEl('ellipse', {
    cx: 0,
    cy: 2,
    rx: 42,
    ry: 5,
    fill: TOKENS.colors.pureBlack,
    opacity: 0.24,
  });

  const farLegs = svgEl('g', { 'data-part': 'horse-far-legs' }, [
    svgEl('g', { transform: `translate(-24, -30) rotate(${round2(-backAngle * 0.85)})` }, [
      inkPath('M -4 0 L -8 27 L -2 27 L 3 0 Z', '#7C3B1C', { strokeWidth: 2 }),
      svgEl('rect', { x: -8.5, y: 24, width: 7, height: 4.5, rx: 1, fill: TOKENS.colors.inkOutline }),
    ]),
    svgEl('g', { transform: `translate(22, -30) rotate(${round2(-frontAngle * 0.85)})` }, [
      inkPath('M -3 0 L 4 26 L 10 25 L 4 0 Z', '#7C3B1C', { strokeWidth: 2 }),
      svgEl('rect', { x: 4, y: 23, width: 7, height: 4.5, rx: 1, fill: TOKENS.colors.inkOutline }),
    ]),
  ]);

  const tail = inkPath(
    'M -33 -46 C -48 -50, -56 -40, -61 -31 C -52 -33, -44 -36, -34 -39 Z',
    darkMane,
    { strokeWidth: 2.1 }
  );

  const horseBody = svgEl('g', { 'data-part': 'horse-body' }, [
    inkPath(
      'M -35 -43 C -36 -56, -16 -60, 8 -58 C 25 -57, 34 -49, 32 -37 C 30 -27, 12 -25, -10 -26 C -26 -27, -34 -33, -35 -43 Z',
      coatColor,
      { strokeWidth: 2.5 }
    ),
    // Royal Achaemenid saddlecloth & gold trim
    inkPath('M -18 -58 L 10 -58 L 12 -36 L -16 -36 Z', royalColor, { strokeWidth: 2.1 }),
    svgEl('rect', { x: -15, y: -41, width: 25, height: 4, fill: gold }),
    svgEl('circle', { cx: -3, cy: -48, r: 4.5, fill: gold, ...inkStrokeAttrs({ strokeWidth: 1.4 }) }),
    // Dispatch satchel + scroll + crimson wax seal
    inkPath('M -27 -54 L -15 -54 L -14 -37 L -28 -37 Z', '#B45309', { strokeWidth: 2 }),
    inkPath('M -26 -54 L -16 -54 L -17 -61 L -25 -61 Z', TOKENS.colors.envelopeCream, { strokeWidth: 1.7 }),
    svgEl('circle', { cx: -21, cy: -45, r: 3.2, fill: TOKENS.colors.waxRed, stroke: TOKENS.colors.inkOutline, 'stroke-width': 1.2 }),
  ]);

  const nearLegs = svgEl('g', { 'data-part': 'horse-near-legs' }, [
    svgEl('g', { transform: `translate(-20, -29) rotate(${backAngle})` }, [
      inkPath('M -4 0 L -9 27 L -2 27 L 4 0 Z', coatColor, { strokeWidth: 2.2 }),
      svgEl('rect', { x: -9.5, y: 24, width: 7.5, height: 4.5, rx: 1, fill: TOKENS.colors.inkOutline }),
    ]),
    svgEl('g', { transform: `translate(26, -29) rotate(${frontAngle})` }, [
      inkPath('M -3 0 L 6 26 L 13 24 L 4 0 Z', coatColor, { strokeWidth: 2.2 }),
      svgEl('rect', { x: 6, y: 22, width: 7.5, height: 4.5, rx: 1, fill: TOKENS.colors.inkOutline }),
    ]),
  ]);

  const horseHead = svgEl('g', { 'data-part': 'horse-head' }, [
    inkPath('M 20 -51 C 26 -68, 34 -78, 41 -82 L 48 -76 C 42 -66, 36 -54, 31 -40 Z', coatColor, { strokeWidth: 2.4 }),
    inkPath('M 22 -55 C 24 -68, 30 -77, 38 -82 L 32 -82 C 24 -75, 19 -66, 17 -55 Z', darkMane, { strokeWidth: 1.8 }),
    inkPath('M 39 -83 L 43 -91 L 46 -81 Z', coatColor, { strokeWidth: 1.9 }),
    inkPath(
      'M 38 -80 C 44 -84, 54 -77, 61 -68 C 63 -65, 59 -60, 53 -61 C 46 -62, 39 -67, 38 -80 Z',
      coatColor,
      { strokeWidth: 2.3 }
    ),
    svgEl('line', { x1: 54, y1: -66, x2: 14, y2: -72, stroke: gold, 'stroke-width': 2.1, 'stroke-linecap': 'round' }),
    svgEl('circle', { cx: 47, cy: -74, r: 3.3, fill: TOKENS.colors.pureWhite, ...inkStrokeAttrs({ strokeWidth: 1.5 }) }),
    svgEl('circle', { cx: 48.2, cy: -74, r: 1.6, fill: TOKENS.colors.pureBlack }),
  ]);

  const rider = svgEl('g', { 'data-part': 'persian-rider' }, [
    inkPath('M -12 -58 L 7 -58 L 13 -80 L -6 -81 Z', '#881D52', { strokeWidth: 2.3 }),
    svgEl('line', { x1: -10, y1: -62, x2: 8, y2: -62, stroke: gold, 'stroke-width': 3 }),
    svgEl('path', { d: 'M 7 -74 Q 18 -72, 26 -70', fill: 'none', stroke: TOKENS.colors.inkOutline, 'stroke-width': 3.2, 'stroke-linecap': 'round' }),
    svgEl('circle', { cx: 7, cy: -90, r: 10.5, fill: TOKENS.colors.skinPeach, ...inkStrokeAttrs({ strokeWidth: 2.2 }) }),
    // Iconic Persian felt cap (tiara / bashlyk)
    inkPath('M -4 -91 C -5 -103, 5 -106, 15 -101 C 18 -99, 18 -93, 15 -92 L -4 -91 Z', royalColor, { strokeWidth: 2 }),
    svgEl('line', { x1: -3, y1: -92, x2: 16, y2: -92, stroke: gold, 'stroke-width': 2.5 }),
    svgEl('circle', { cx: 12, cy: -89.5, r: 1.5, fill: TOKENS.colors.inkOutline }),
  ]);

  return svgEl('g', { transform: `translate(0, ${bob})` }, [
    dust,
    shadow,
    farLegs,
    tail,
    horseBody,
    nearLegs,
    horseHead,
    rider,
  ]);
}

function renderRelayPost(label: string, royalColor: string): string {
  const gold = TOKENS.colors.statYellow;
  const shadow = svgEl('ellipse', { cx: 0, cy: 2, rx: 46, ry: 5.5, fill: TOKENS.colors.pureBlack, opacity: 0.24 });
  const plinth = svgEl('g', { 'data-part': 'stone-pillar' }, [
    inkPath('M -28 0 L 28 0 L 24 -10 L -24 -10 Z', '#A8997B', { strokeWidth: 2.3 }),
    inkPath('M -15 -10 L 15 -10 L 12 -96 L -12 -96 Z', '#D6C7A9', { strokeWidth: 2.4 }),
    svgEl('rect', { x: -18, y: -101, width: 36, height: 8, rx: 2, fill: '#E5DEC9', ...inkStrokeAttrs({ strokeWidth: 2 }) }),
    // Golden Achaemenid winged sun finial
    inkPath('M -22 -106 L -6 -109 L 6 -109 L 22 -106 L 14 -101 L -14 -101 Z', gold, { strokeWidth: 1.9 }),
    svgEl('circle', { cx: 0, cy: -108, r: 6.5, fill: gold, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
  ]);

  const signboard = svgEl('g', { 'data-part': 'relay-signboard' }, [
    svgEl('rect', { x: -58, y: -86, width: 116, height: 32, rx: 5, fill: royalColor, ...inkStrokeAttrs({ strokeWidth: 2.6 }) }),
    svgEl('rect', { x: -53, y: -81, width: 106, height: 22, rx: 3, fill: 'none', stroke: gold, 'stroke-width': 1.8 }),
    svgEl(
      'text',
      {
        x: 0,
        y: -64,
        'text-anchor': 'middle',
        'font-family': TOKENS.typography.fontFamilyDisplay,
        'font-size': 16.5,
        'font-weight': '900',
        'letter-spacing': '0.6',
        fill: TOKENS.colors.pureWhite,
        stroke: TOKENS.colors.inkOutline,
        'stroke-width': 2.6,
        'paint-order': 'stroke fill',
      },
      escapeXml(label.toUpperCase())
    ),
  ]);

  const satchel = svgEl('g', { 'data-part': 'hanging-satchel' }, [
    svgEl('line', { x1: -14, y1: -50, x2: -32, y2: -50, stroke: TOKENS.colors.woodDark, 'stroke-width': 4, 'stroke-linecap': 'round' }),
    inkPath('M -40 -48 L -23 -48 L -21 -26 L -42 -26 Z', '#B45309', { strokeWidth: 2.1 }),
    svgEl('circle', { cx: -31.5, cy: -36, r: 3.8, fill: TOKENS.colors.waxRed, stroke: TOKENS.colors.inkOutline, 'stroke-width': 1.3 }),
    // Terracotta horse-water amphora at base right
    inkPath('M 20 -26 C 14 -18, 15 -4, 24 0 L 34 0 C 43 -4, 44 -18, 38 -26 Z', '#C45C33', { strokeWidth: 2.1 }),
    svgEl('rect', { x: 23, y: -31, width: 12, height: 5.5, rx: 1.5, fill: '#9B3F1E', ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
  ]);

  return svgEl('g', {}, [shadow, plinth, signboard, satchel]);
}

/**
 * Renders a stylized OverSimplified Persian Royal Road courier horse (`'gallop'`)
 * or ancient 111-station milestone post (`'relay_post'`), anchored at bottom-center `(0, 0)`.
 */
export function renderPersianRoyalRoadCourier(
  options: Partial<PropRenderOptions> = {}
): string {
  const variant = options.variant === 'relay_post' ? 'relay_post' : 'gallop';
  const coatColor = options.color ?? '#9A4E28';
  const royalColor = options.secondaryColor ?? '#6D287A';
  const label = options.text ?? '111 STATIONS';
  const frameIndex = options.frameIndex ?? 0;
  const fps = options.fps ?? TOKENS.timing.fps;

  const content =
    variant === 'relay_post'
      ? renderRelayPost(label, royalColor)
      : renderGallopCourier(coatColor, royalColor, frameIndex, fps);

  const inner = svgEl(
    'g',
    {
      'data-prop': 'persian_royal_road_courier',
      'data-variant': variant,
      filter: svgUrl(TOKENS.filters.ids.stickerShadow),
    },
    content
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

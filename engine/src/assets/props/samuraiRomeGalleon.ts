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

const SAMURAI_CRIMSON = '#B91C1C';
const CRESCENT_GOLD = '#FACC15';

function renderGalleonHull(hullColor: string, trimColor: string): string {
  const { woodDark, inkOutline, envelopeCream, pureWhite } = TOKENS.colors;
  return svgEl('g', { 'data-part': 'galleon-hull' }, [
    // Carved bowsprit + golden Date Masamune crescent figurehead (+X)
    svgEl('line', {
      x1: 52, y1: -28, x2: 84, y2: -44,
      stroke: woodDark, 'stroke-width': 4.6, 'stroke-linecap': 'round',
    }),
    svgEl('line', {
      x1: 52, y1: -28, x2: 84, y2: -44,
      stroke: inkOutline, 'stroke-width': 1.4, 'stroke-linecap': 'round',
    }),
    inkPath(
      'M 54 -34 Q 65 -42, 69 -30 Q 61 -34, 57 -28 Z',
      CRESCENT_GOLD,
      { strokeWidth: 1.6 }
    ),
    // High 17th-century Spanish-Japanese galleon sterncastle & hull
    inkPath(
      'M -66 -42 L -34 -36 L -28 -28 L 56 -28 Q 67 -18, 52 -4 L -48 -4 Q -66 -15, -66 -42 Z',
      hullColor,
      { strokeWidth: 2.8 }
    ),
    // Lower dark keel shading & crimson/gold gunwale bands
    svgEl('path', {
      d: 'M -57 -13 L 54 -13 L 49 -5 L -47 -5 Z',
      fill: woodDark,
      opacity: 0.82,
    }),
    svgEl('path', {
      d: 'M -64 -26 L 56 -26',
      fill: 'none', stroke: SAMURAI_CRIMSON, 'stroke-width': 4.2, 'stroke-linecap': 'round',
    }),
    svgEl('path', {
      d: 'M -63 -21 L 56 -21',
      fill: 'none', stroke: trimColor, 'stroke-width': 2.2, 'stroke-linecap': 'round',
    }),
    // Stern lantern windows + hull gunports + nameplate
    svgEl('rect', { x: -58, y: -36, width: 7, height: 7, rx: 1, fill: CRESCENT_GOLD, ...inkStrokeAttrs({ strokeWidth: 1.4 }) }),
    svgEl('rect', { x: -47, y: -34, width: 7, height: 7, rx: 1, fill: CRESCENT_GOLD, ...inkStrokeAttrs({ strokeWidth: 1.4 }) }),
    svgEl('circle', { cx: -22, cy: -16, r: 2.6, fill: inkOutline }),
    svgEl('circle', { cx: 36, cy: -16, r: 2.6, fill: inkOutline }),
    svgEl('rect', { x: -13, y: -20, width: 42, height: 11, rx: 2, fill: envelopeCream, ...inkStrokeAttrs({ strokeWidth: 1.3 }) }),
    svgEl('text', {
      x: 8, y: -11.8, 'text-anchor': 'middle',
      'font-family': TOKENS.typography.fontFamilyDisplay,
      'font-size': 7.5, 'font-weight': '900', 'letter-spacing': '0.3', fill: inkOutline,
    }, escapeXml('SAN JUAN')),
    // Aft Japanese crimson sun-disc flag on angled stern staff
    svgEl('line', { x1: -64, y1: -41, x2: -76, y2: -59, stroke: woodDark, 'stroke-width': 2.5, 'stroke-linecap': 'round' }),
    svgEl('g', { transform: 'translate(-76, -59)' }, [
      svgEl('rect', { x: -15, y: 0, width: 17, height: 11, rx: 1, fill: pureWhite, ...inkStrokeAttrs({ strokeWidth: 1.4 }) }),
      svgEl('circle', { cx: -6.5, cy: 5.5, r: 3.4, fill: SAMURAI_CRIMSON }),
    ]),
  ]);
}

function renderGalleonRigging(sailColor: string, docked: boolean): string {
  const { woodDark, inkOutline } = TOKENS.colors;
  const masts: string[] = [
    svgEl('path', {
      d: 'M -58 -40 L -16 -104 L 24 -94 L 82 -43',
      fill: 'none', stroke: inkOutline, 'stroke-width': 1.4, opacity: 0.65,
    }),
    // Mainmast (-16), Foremast (+24), Mizzen (-48)
    svgEl('rect', { x: -50, y: -74, width: 4, height: 38, rx: 1.5, fill: woodDark, ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
    svgEl('rect', { x: -19, y: -108, width: 5.5, height: 81, rx: 2, fill: woodDark, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
    svgEl('rect', { x: 21, y: -96, width: 5, height: 69, rx: 2, fill: woodDark, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
    // Golden crescent masthead pennant
    inkPath('M -15 -108 L 12 -114 L -15 -100 Z', SAMURAI_CRIMSON, { strokeWidth: 1.8 }),
    svgEl('path', {
      d: 'M -10 -108 Q -4 -110, -2 -105 Q -6 -106, -10 -108 Z',
      fill: CRESCENT_GOLD,
    }),
  ];

  if (docked) {
    // Furled yardarm sails + lowered wooden gangplank
    masts.push(
      svgEl('rect', { x: -38, y: -72, width: 44, height: 9, rx: 4, fill: sailColor, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
      svgEl('rect', { x: -32, y: -93, width: 32, height: 7.5, rx: 3.5, fill: sailColor, ...inkStrokeAttrs({ strokeWidth: 1.9 }) }),
      svgEl('rect', { x: 4, y: -68, width: 38, height: 8.5, rx: 4, fill: sailColor, ...inkStrokeAttrs({ strokeWidth: 2 }) }),
      svgEl('rect', { x: 10, y: -86, width: 26, height: 7, rx: 3.5, fill: sailColor, ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
      inkPath('M 28 -18 L 78 -4 L 74 2 L 24 -12 Z', TOKENS.colors.woodPlank, { strokeWidth: 2.2 })
    );
  } else {
    // Billowing crimson-accented square sails across Pacific wind
    masts.push(
      inkPath('M -40 -68 Q -14 -64, 8 -68 Q 14 -50, 7 -34 Q -15 -36, -38 -34 Q -45 -50, -40 -68 Z', sailColor, { strokeWidth: 2.3 }),
      svgEl('circle', { cx: -15, cy: -51, r: 9.5, fill: SAMURAI_CRIMSON, opacity: 0.92 }),
      inkPath('M -34 -94 Q -15 -91, 2 -94 Q 7 -81, 1 -70 Q -16 -72, -33 -70 Q -38 -81, -34 -94 Z', sailColor, { strokeWidth: 2.1 }),
      svgEl('path', { d: 'M -33 -82 H 3', stroke: SAMURAI_CRIMSON, 'stroke-width': 3.2 }),
      inkPath('M 6 -63 Q 25 -60, 42 -63 Q 47 -48, 41 -35 Q 24 -37, 7 -35 Q 2 -48, 6 -63 Z', sailColor, { strokeWidth: 2.2 }),
      svgEl('path', { d: 'M 7 -49 H 42', stroke: SAMURAI_CRIMSON, 'stroke-width': 3.4 }),
      inkPath('M 10 -86 Q 24 -84, 37 -86 Q 40 -74, 36 -65 Q 24 -67, 11 -65 Q 8 -74, 10 -86 Z', sailColor, { strokeWidth: 2 }),
      inkPath('M 44 -70 Q 66 -56, 78 -42 Q 58 -42, 46 -47 Q 42 -58, 44 -70 Z', sailColor, { strokeWidth: 2 })
    );
  }
  return svgEl('g', { 'data-part': 'galleon-rigging' }, masts);
}

/**
 * Renders Date Masamune's 1613 Western-style Japanese galleon *San Juan Bautista*
 * (`'samurai_rome_galleon'`), anchored at bottom-center waterline `(0, 0)` facing `+X`.
 * Supports `variant: 'pacific_sail' | 'docked'`. Local bounds: `x: -91..86`, `y: -118..10`.
 */
export function renderSamuraiRomeGalleon(
  options: Partial<PropRenderOptions> = {}
): string {
  const docked = options.variant === 'docked';
  const variant = docked ? 'docked' : 'pacific_sail';
  const hullColor = options.color ?? TOKENS.colors.woodPlank;
  const sailColor = options.secondaryColor ?? TOKENS.colors.envelopeCream;

  const frameIndex = typeof options.frameIndex === 'number' && Number.isFinite(options.frameIndex) ? options.frameIndex : 0;
  const bobY = docked ? round2(Math.sin(frameIndex * 0.16) * 0.7) : round2(Math.sin(frameIndex * 0.28) * 2.2);
  const rockDeg = docked ? 0 : round2(Math.sin(frameIndex * 0.21) * 1.9);

  const waves = svgEl('g', { 'data-part': 'waterline-wake' }, [
    svgEl('path', {
      d: docked
        ? 'M -68 2 Q -36 -1, 0 2 Q 36 -1, 70 2'
        : 'M -72 2 Q -54 -5, -36 2 Q -18 -5, 0 2 Q 18 -5, 36 2 Q 54 -5, 74 2',
      fill: 'none', stroke: TOKENS.colors.pureWhite, 'stroke-width': 3.2, 'stroke-linecap': 'round', opacity: 0.9,
    }),
    svgEl('path', {
      d: 'M -56 7 Q -28 3, 0 7 Q 28 3, 62 7',
      fill: 'none', stroke: '#BAE6FD', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.78,
    }),
  ]);

  const shipBody = svgEl(
    'g',
    { transform: `translate(0, ${bobY}) rotate(${rockDeg})` },
    [renderGalleonRigging(sailColor, docked), renderGalleonHull(hullColor, CRESCENT_GOLD)]
  );

  const inner = svgEl(
    'g',
    {
      'data-prop': 'samurai_rome_galleon',
      'data-variant': variant,
      filter: svgUrl(TOKENS.filters.ids.stickerShadow),
    },
    [shipBody, waves]
  );

  const transform = svgTransform({
    x: options.x, y: options.y, scale: options.scale, rotate: options.rotate, flipX: options.flipX,
  });
  return transform || options.id || options.opacity !== undefined
    ? svgEl('g', { id: options.id, transform: transform || undefined, opacity: options.opacity }, inner)
    : inner;
}

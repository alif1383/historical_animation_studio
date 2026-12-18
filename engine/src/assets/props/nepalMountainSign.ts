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

function renderHimalayanPeakCrest(): string {
  const { pureWhite, cabinetDark, cabinetGrey } = TOKENS.colors;
  return svgEl('g', { 'data-part': 'himalayan-crest', transform: 'translate(0, -112)' }, [
    // Left & right secondary snow peaks
    inkPath('M -44 10 L -22 -16 L 0 10 Z', cabinetGrey, { strokeWidth: 2.2 }),
    inkPath('M 0 10 L 24 -14 L 44 10 Z', cabinetGrey, { strokeWidth: 2.2 }),
    // Tall central Himalayan peak
    inkPath('M -28 10 L 0 -28 L 28 10 Z', cabinetDark, { strokeWidth: 2.4 }),
    // Crisp snow caps
    inkPath('M -11 -13 L 0 -28 L 11 -13 L 4 -16 L 0 -11 L -5 -16 Z', pureWhite, { strokeWidth: 1.8 }),
    inkPath('M -30 -7 L -22 -16 L -14 -7 L -22 -9 Z', pureWhite, { strokeWidth: 1.5 }),
    inkPath('M 17 -6 L 24 -14 L 31 -6 L 24 -8 Z', pureWhite, { strokeWidth: 1.5 }),
  ]);
}

function renderNoCarBadge(cx: number, cy: number): string {
  const { pureWhite, stampRed, inkOutline } = TOKENS.colors;
  return svgEl('g', { 'data-part': 'no-car-badge', transform: `translate(${cx}, ${cy})` }, [
    svgEl('circle', { cx: 0, cy: 0, r: 15, fill: pureWhite, stroke: stampRed, 'stroke-width': 3.5 }),
    // Mini car silhouette
    svgEl('path', {
      d: 'M -8 3 L -8 -2 L -4 -6 L 4 -6 L 8 -2 L 8 3 Z',
      fill: inkOutline,
    }),
    svgEl('circle', { cx: -5, cy: 4, r: 2.2, fill: inkOutline }),
    svgEl('circle', { cx: 5, cy: 4, r: 2.2, fill: inkOutline }),
    // Diagonal prohibition slash
    svgEl('line', { x1: -10, y1: -10, x2: 10, y2: 10, stroke: stampRed, 'stroke-width': 3.6, 'stroke-linecap': 'round' }),
  ]);
}

/**
 * Renders a Himalayan trailhead or highway wooden signpost (`'nepal_mountain_sign'`) anchored at `(0, 0)`.
 * - `variant: 'no_road'` (default): weathered warning board `"ROAD ENDS HERE"` / `"NO CARS!"` with snow-capped crest & no-car emblem.
 * - `variant: 'highway_open'`: milestone board `"TRIBHUVAN HWY"` / `"1956 · OPEN!"` with green highway banner & road stripes.
 * Local bounds: `x: -82..82`, `y: -144..4`.
 */
export function renderNepalMountainSign(options: Partial<PropRenderOptions> = {}): string {
  const isHighway = options.variant === 'highway_open';
  const variant = isHighway ? 'highway_open' : 'no_road';
  const {
    inkOutline,
    woodDark,
    woodPlank,
    envelopeCream,
    stampRed,
    statYellow,
    pureWhite,
    italyGreen,
  } = TOKENS.colors;

  const customLines = (options.text ?? '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

  const line1 = (customLines[0] ?? (isHighway ? 'TRIBHUVAN HWY' : 'ROAD ENDS HERE')).toUpperCase();
  const line2 = (customLines[1] ?? (isHighway ? '1956 · OPEN!' : 'NO CARS!')).toUpperCase();

  const boardFill = options.color ?? (isHighway ? '#1E5631' : woodPlank);
  const borderAccent = options.secondaryColor ?? (isHighway ? statYellow : stampRed);

  const groundShadow = svgEl('ellipse', {
    cx: 0,
    cy: 2,
    rx: 28,
    ry: 5,
    fill: TOKENS.colors.pureBlack,
    opacity: 0.24,
  });

  const post = svgEl('g', { 'data-part': 'sign-post' }, [
    svgEl('rect', {
      x: -7,
      y: -112,
      width: 14,
      height: 112,
      rx: 2.5,
      fill: woodDark,
      ...inkStrokeAttrs({ strokeWidth: 2.5 }),
    }),
    // Stone base mound
    inkPath('M -22 0 Q -14 -12, -2 -10 Q 12 -13, 22 0 Z', '#64748B', { strokeWidth: 2.1 }),
  ]);

  const board = svgEl('g', { 'data-part': 'sign-board' }, [
    svgEl('rect', {
      x: -78,
      y: -106,
      width: 156,
      height: 62,
      rx: 6,
      fill: boardFill,
      ...inkStrokeAttrs({ strokeWidth: 3 }),
    }),
    svgEl('rect', {
      x: -72,
      y: -100,
      width: 144,
      height: 50,
      rx: 3.5,
      fill: 'none',
      stroke: borderAccent,
      'stroke-width': 2.6,
    }),
    svgEl(
      'text',
      {
        x: isHighway ? 0 : -12,
        y: -80,
        'text-anchor': 'middle',
        'font-family': TOKENS.typography.fontFamilyDisplay,
        'font-size': 16.5,
        'font-weight': '900',
        'letter-spacing': '0.6',
        fill: isHighway ? pureWhite : envelopeCream,
        stroke: inkOutline,
        'stroke-width': 2.6,
        'paint-order': 'stroke fill',
      },
      escapeXml(line1)
    ),
    svgEl(
      'text',
      {
        x: isHighway ? 0 : -12,
        y: -58,
        'text-anchor': 'middle',
        'font-family': TOKENS.typography.fontFamilyDisplay,
        'font-size': 19,
        'font-weight': '900',
        'letter-spacing': '0.9',
        fill: isHighway ? statYellow : '#FCA5A5',
        stroke: inkOutline,
        'stroke-width': 3,
        'paint-order': 'stroke fill',
      },
      escapeXml(line2)
    ),
    // Corner bolts
    ...[[-66, -94], [66, -94], [-66, -56], [66, -56]].map(([bx, by]) =>
      svgEl('circle', { cx: bx, cy: by, r: 2.2, fill: isHighway ? italyGreen : woodDark, stroke: inkOutline, 'stroke-width': 1.1 })
    ),
  ]);

  const emblem = isHighway
    ? svgEl('g', { 'data-part': 'highway-chevron', transform: 'translate(0, -34)' }, [
        inkPath('M -32 0 L -22 -10 L 22 -10 L 32 0 Z', '#334155', { strokeWidth: 2 }),
        svgEl('line', { x1: -10, y1: -5, x2: 10, y2: -5, stroke: statYellow, 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }),
      ])
    : renderNoCarBadge(56, -74);

  const inner = svgEl(
    'g',
    {
      'data-prop': 'nepal_mountain_sign',
      'data-variant': variant,
      filter: svgUrl(TOKENS.filters.ids.stickerShadow),
    },
    [groundShadow, post, renderHimalayanPeakCrest(), board, emblem]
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

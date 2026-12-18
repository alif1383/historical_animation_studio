import { TOKENS, svgUrl } from '../../theme/tokens';
import { escapeXml, inkPath, inkStrokeAttrs, svgEl, svgTransform } from '../../engine/svgUtils';
import type { PropRenderOptions } from './types';

function renderSteamWisps(): string {
  const wisp = (d: string, width: number) =>
    svgEl('path', { d, fill: 'none', stroke: TOKENS.colors.pureWhite, 'stroke-width': width, 'stroke-linecap': 'round', opacity: 0.85 });
  return svgEl('g', { 'data-part': 'steam' }, [
    wisp('M -14 -59 Q -20 -68 -13 -75 Q -8 -80 -13 -85', 3.2),
    wisp('M -1 -61 Q 5 -70 -2 -78 Q -6 -83 0 -86', 3.6),
    wisp('M 13 -58 Q 18 -66 12 -73 Q 8 -78 12 -83', 3),
  ]);
}

function renderStencilLabel(display: string, y: number): string {
  if (!display) return '';
  const fontSize = display.length <= 5 ? 12 : display.length <= 8 ? 10 : 8.5;
  return svgEl('text', {
    x: 0,
    y,
    'text-anchor': 'middle',
    textLength: display.length > 7 ? 42 : undefined,
    lengthAdjust: display.length > 7 ? 'spacingAndGlyphs' : undefined,
    'font-family': TOKENS.typography.fontFamilyDisplay,
    'font-size': fontSize,
    'font-weight': '900',
    'letter-spacing': '0.6',
    fill: TOKENS.colors.inkOutline,
  }, escapeXml(display));
}

function renderIntactPot(copper: string, wood: string, display: string): string {
  const shadow = svgEl('ellipse', { cx: 0, cy: 2, rx: 38, ry: 6, fill: TOKENS.colors.pureBlack, opacity: 0.24 });
  const feet = svgEl('g', { 'data-part': 'brazier-feet' }, [
    inkPath('M -23 -8 L -29 2 L -21 2 L -16 -5 Z', '#334155', { strokeWidth: 2.2 }),
    inkPath('M 23 -8 L 29 2 L 21 2 L 16 -5 Z', '#334155', { strokeWidth: 2.2 }),
    inkPath('M -4 -4 L -5 3 L 5 3 L 4 -4 Z', '#334155', { strokeWidth: 2.2 }),
    svgEl('ellipse', { cx: 0, cy: -5, rx: 19, ry: 3.5, fill: '#475569', ...inkStrokeAttrs({ strokeWidth: 2 }) }),
  ]);
  const handles = svgEl('g', { 'data-part': 'handles' }, [
    inkPath('M -30 -40 C -43 -41 -43 -21 -30 -21 L -29 -26 C -36 -26 -36 -35 -29 -35 Z', '#D97706', { strokeWidth: 2.2 }),
    inkPath('M 30 -40 C 43 -41 43 -21 30 -21 L 29 -26 C 36 -26 36 -35 29 -35 Z', '#D97706', { strokeWidth: 2.2 }),
  ]);
  const body = inkPath('M -29 -45 C -36 -29 -33 -8 -16 -3 L 16 -3 C 33 -8 36 -29 29 -45 Z', copper, { strokeWidth: 2.8 });
  const shade = svgEl('path', {
    d: 'M 8 -43 C 23 -33 27 -16 18 -4 L 10 -4 C 18 -14 17 -31 6 -43 Z',
    fill: TOKENS.colors.inkOutline,
    opacity: 0.18,
  });
  const glint = svgEl('path', {
    d: 'M -23 -36 C -27 -27 -26 -16 -19 -10 C -22 -18 -22 -28 -18 -36 Z',
    fill: TOKENS.colors.pureWhite,
    opacity: 0.34,
  });
  const rimBand = svgEl('rect', { x: -32, y: -49, width: 64, height: 8.5, rx: 4, fill: copper, ...inkStrokeAttrs({ strokeWidth: 2.4 }) });
  const rivets = [-24, -12, 0, 12, 24].map((rx) =>
    svgEl('circle', { cx: rx, cy: -44.8, r: 1.7, fill: '#FDE68A', ...inkStrokeAttrs({ strokeWidth: 1.1 }) })
  );
  const mouthRim = svgEl('ellipse', { cx: 0, cy: -48.5, rx: 31, ry: 7.5, fill: '#9A4B22', ...inkStrokeAttrs({ strokeWidth: 2.4 }) });
  const broth = svgEl('ellipse', { cx: 0, cy: -47.8, rx: 25.5, ry: 5.5, fill: '#F4B942', ...inkStrokeAttrs({ strokeWidth: 1.8 }) });
  const veggies = svgEl('g', { 'data-part': 'broth-bits' }, [
    svgEl('circle', { cx: -10, cy: -47.2, r: 2.5, fill: '#F97316', ...inkStrokeAttrs({ strokeWidth: 1 }) }),
    svgEl('circle', { cx: 10, cy: -46.8, r: 2.3, fill: '#F97316', ...inkStrokeAttrs({ strokeWidth: 1 }) }),
    svgEl('circle', { cx: -2, cy: -49.2, r: 1.8, fill: '#16A34A', ...inkStrokeAttrs({ strokeWidth: 0.9 }) }),
    svgEl('circle', { cx: 16, cy: -48.2, r: 1.7, fill: '#16A34A', ...inkStrokeAttrs({ strokeWidth: 0.9 }) }),
    svgEl('circle', { cx: -17, cy: -48.4, r: 1.6, fill: '#FEF3C7', opacity: 0.9 }),
  ]);
  const ladle = inkPath('M 5 -47 L 29 -71 L 33 -67 L 10 -44 Z', wood, { strokeWidth: 2 });

  return svgEl('g', { 'data-prop': 'kettle_war_soup_pot', 'data-variant': 'intact', filter: svgUrl(TOKENS.filters.ids.stickerShadow) }, [
    shadow, feet, handles, body, shade, glint, rimBand, ...rivets, mouthRim, broth, veggies, ladle, renderStencilLabel(display, -21), renderSteamWisps(),
  ]);
}

function renderSmashedPot(copper: string, wood: string, display: string): string {
  const shadow = svgEl('ellipse', { cx: 0, cy: 2, rx: 43, ry: 6.5, fill: TOKENS.colors.pureBlack, opacity: 0.24 });
  const puddle = inkPath(
    'M -39 0 C -43 -4 -33 -8 -20 -6 L 22 -6 C 36 -8 44 -3 40 2 C 33 6 12 7 -4 6 C -22 7 -36 4 -39 0 Z',
    '#F4B942',
    { strokeWidth: 2.2 }
  );
  const puddleSheen = svgEl('path', {
    d: 'M -28 0 C -18 2 -6 2 6 1 C 18 1 28 0 32 -2 C 20 -3 -12 -3 -28 0 Z',
    fill: '#FEF08A',
    opacity: 0.6,
  });
  const splashArcs = svgEl('g', { 'data-part': 'soup-splash' }, [
    inkPath('M -24 -28 C -36 -38 -42 -50 -35 -56 C -31 -49 -27 -40 -19 -33 Z', '#F4B942', { strokeWidth: 1.9 }),
    inkPath('M 23 -30 C 35 -40 42 -53 34 -59 C 30 -51 26 -42 18 -34 Z', '#F4B942', { strokeWidth: 1.9 }),
    svgEl('circle', { cx: -38, cy: -62, r: 2.6, fill: '#F4B942', ...inkStrokeAttrs({ strokeWidth: 1.4 }) }),
    svgEl('circle', { cx: 38, cy: -64, r: 2.8, fill: '#F4B942', ...inkStrokeAttrs({ strokeWidth: 1.4 }) }),
    svgEl('circle', { cx: -27, cy: -69, r: 2, fill: '#F97316', ...inkStrokeAttrs({ strokeWidth: 1.2 }) }),
    svgEl('circle', { cx: 14, cy: -67, r: 2.2, fill: '#F97316', ...inkStrokeAttrs({ strokeWidth: 1.2 }) }),
  ]);
  const bentFeet = svgEl('g', { 'data-part': 'bent-feet' }, [
    inkPath('M -23 -8 L -31 1 L -23 2 L -17 -5 Z', '#334155', { strokeWidth: 2.1 }),
    inkPath('M 23 -8 L 31 1 L 23 2 L 17 -5 Z', '#334155', { strokeWidth: 2.1 }),
  ]);
  const bentHandles = svgEl('g', { 'data-part': 'bent-handles' }, [
    inkPath('M -31 -34 C -42 -32 -43 -15 -30 -16 L -28 -21 C -35 -21 -36 -28 -30 -29 Z', '#D97706', { strokeWidth: 2.1 }),
    inkPath('M 29 -41 C 41 -47 43 -28 31 -26 L 29 -31 C 36 -32 35 -40 28 -36 Z', '#D97706', { strokeWidth: 2.1 }),
  ]);
  const body = inkPath(
    'M -31 -42 L -20 -46 L -12 -31 L -2 -39 L 9 -29 L 19 -44 L 31 -40 C 35 -23 30 -7 16 -2 L -16 -2 C -31 -7 -36 -25 -31 -42 Z',
    copper,
    { strokeWidth: 2.8 }
  );
  const bodyShade = svgEl('path', {
    d: 'M 19 -42 L 30 -39 C 33 -23 28 -8 15 -3 L 7 -3 C 16 -12 19 -27 19 -42 Z',
    fill: TOKENS.colors.inkOutline,
    opacity: 0.18,
  });
  const cracks = svgEl('path', {
    d: 'M -12 -31 L -18 -18 L -11 -10 M 9 -29 L 15 -16 L 10 -8 M 0 -24 L -3 -12',
    fill: 'none',
    stroke: TOKENS.colors.inkOutline,
    'stroke-width': 2.2,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  });
  const cannonball = svgEl('g', { 'data-part': 'cannonball' }, [
    svgEl('circle', { cx: 0, cy: -37, r: 14.5, fill: '#334155', ...inkStrokeAttrs({ strokeWidth: 2.8 }) }),
    svgEl('path', { d: 'M 4 -50 A 14 14 0 0 1 11 -27 A 13 13 0 0 1 -10 -26 A 14 14 0 0 0 4 -50 Z', fill: TOKENS.colors.slateDeep, opacity: 0.5 }),
    svgEl('ellipse', { cx: -5.5, cy: -43, rx: 4, ry: 2.4, transform: 'rotate(-28 -5.5 -43)', fill: TOKENS.colors.pureWhite, opacity: 0.45 }),
  ]);
  const flyingRivets = [[-20, -56], [17, -58], [0, -64]].map(([rx, ry]) =>
    svgEl('circle', { cx: rx, cy: ry, r: 2.1, fill: '#FDE68A', ...inkStrokeAttrs({ strokeWidth: 1.3 }) })
  );
  const flyingLadle = svgEl('g', { 'data-part': 'flying-ladle' }, [
    inkPath('M 19 -56 L 34 -76 L 38 -73 L 23 -53 Z', wood, { strokeWidth: 1.9 }),
    svgEl('ellipse', { cx: 36, cy: -76, rx: 5.5, ry: 3.5, transform: 'rotate(38 36 -76)', fill: wood, ...inkStrokeAttrs({ strokeWidth: 1.9 }) }),
  ]);

  return svgEl('g', { 'data-prop': 'kettle_war_soup_pot', 'data-variant': 'smashed', filter: svgUrl(TOKENS.filters.ids.stickerShadow) }, [
    shadow, puddle, puddleSheen, splashArcs, bentFeet, bentHandles, body, bodyShade, cracks, renderStencilLabel(display, -13), cannonball, ...flyingRivets, flyingLadle,
  ]);
}

/**
 * Renders the 1784 Kettle War copper soup cauldron (`'kettle_war_soup_pot'`) anchored at `(0, 0)` bottom-center.
 * Supports `variant: 'intact' | 'smashed'`, `color`, `secondaryColor`, and optional stencil `text`.
 */
export function renderKettleWarSoupPot(options: Partial<PropRenderOptions> = {}): string {
  const variant = options.variant === 'smashed' ? 'smashed' : 'intact';
  const copper = options.color ?? '#C86D3B';
  const wood = options.secondaryColor ?? TOKENS.colors.woodPlank;
  const display = (options.text ?? '').trim().toUpperCase();
  const inner = variant === 'smashed' ? renderSmashedPot(copper, wood, display) : renderIntactPot(copper, wood, display);

  const transform = svgTransform({ x: options.x, y: options.y, scale: options.scale, rotate: options.rotate, flipX: options.flipX });
  return transform || options.id || options.opacity !== undefined
    ? svgEl('g', { id: options.id, transform: transform || undefined, opacity: options.opacity }, inner)
    : inner;
}
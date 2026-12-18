import { TOKENS, svgUrl } from '../../theme/tokens';
import { escapeXml, inkPath, inkStrokeAttrs, round2, svgEl, svgTransform } from '../../engine/svgUtils';
import type { PropRenderOptions } from './types';

function renderSpilledSalt(offsetX: number): string {
  const mound = inkPath(
    `M ${offsetX - 10} 2 C ${offsetX - 8} -8 ${offsetX - 2} -13 ${offsetX + 3} -13 C ${offsetX + 8} -13 ${offsetX + 12} -5 ${offsetX + 15} 2 C ${offsetX + 9} 4 ${offsetX - 4} 4 ${offsetX - 10} 2 Z`,
    TOKENS.colors.pureWhite,
    { strokeWidth: 2 }
  );
  const shade = svgEl('path', {
    d: `M ${offsetX + 1} -11 C ${offsetX + 7} -10 ${offsetX + 10} -4 ${offsetX + 13} 1 C ${offsetX + 6} 3 ${offsetX - 1} 2 ${offsetX - 5} 1 C ${offsetX + 1} -1 ${offsetX + 4} -6 ${offsetX + 1} -11 Z`,
    fill: '#CBD5E1',
    opacity: 0.65,
  });
  const sparkle = (cx: number, cy: number, r: number) =>
    svgEl('path', {
      d: `M ${cx} ${cy - r} L ${round2(cx + r * 0.28)} ${round2(cy - r * 0.28)} L ${cx + r} ${cy} L ${round2(cx + r * 0.28)} ${round2(cy + r * 0.28)} L ${cx} ${cy + r} L ${round2(cx - r * 0.28)} ${round2(cy + r * 0.28)} L ${cx - r} ${cy} L ${round2(cx - r * 0.28)} ${round2(cy - r * 0.28)} Z`,
      fill: TOKENS.colors.flightPathYellow,
      stroke: TOKENS.colors.inkOutline,
      'stroke-width': 0.9,
    });
  return svgEl('g', { 'data-part': 'spilled-salt' }, [mound, shade, sparkle(offsetX + 3, -15, 4), sparkle(offsetX + 11, -5, 3)]);
}

function renderStencilText(display: string, y: number, maxW: number, color: string): string {
  const fontSize = display.length <= 5 ? 16 : display.length <= 8 ? 13 : 11;
  return svgEl('text', {
    x: 0,
    y,
    'text-anchor': 'middle',
    textLength: display.length > 7 ? round2(maxW) : undefined,
    lengthAdjust: display.length > 7 ? 'spacingAndGlyphs' : undefined,
    'font-family': TOKENS.typography.fontFamilyDisplay,
    'font-size': fontSize,
    'font-weight': '900',
    'letter-spacing': '0.7',
    fill: color,
  }, escapeXml(display));
}

function renderSackVariant(burlapColor: string, stampColor: string, display: string): string {
  const groundShadow = svgEl('ellipse', { cx: 0, cy: 2, rx: 37, ry: 6, fill: TOKENS.colors.pureBlack, opacity: 0.24 });
  const topEars = inkPath(
    'M -12 -61 C -19 -73 -18 -84 -9 -82 C -4 -80 -2 -73 0 -69 C 2 -74 5 -83 11 -84 C 18 -83 19 -72 12 -61 Z',
    burlapColor,
    { strokeWidth: 2.5 }
  );
  const earFolds = svgEl('path', {
    d: 'M -8 -78 Q -5 -70 -4 -62 M 9 -79 Q 6 -70 4 -62',
    fill: 'none',
    stroke: TOKENS.colors.inkOutline,
    'stroke-width': 1.6,
    'stroke-linecap': 'round',
    opacity: 0.55,
  });
  const body = inkPath(
    'M -11 -61 C -26 -52 -35 -28 -33 -8 C -31 2 -14 4 0 4 C 14 4 30 2 32 -8 C 34 -28 25 -52 11 -61 Z',
    burlapColor,
    { strokeWidth: 2.8 }
  );
  const bodyShade = svgEl('path', {
    d: 'M 8 -58 C 20 -48 27 -27 25 -9 C 24 0 11 2 -4 2 C 8 -2 16 -14 16 -32 C 16 -45 12 -53 8 -58 Z',
    fill: TOKENS.colors.inkOutline,
    opacity: 0.14,
  });
  const bodyHighlight = svgEl('path', {
    d: 'M -24 -28 C -25 -40 -19 -49 -12 -54 C -16 -45 -18 -34 -17 -22 Z',
    fill: TOKENS.colors.pureWhite,
    opacity: 0.35,
  });
  const stitches = svgEl('path', {
    d: 'M -27 -24 L -23 -23 M -28 -16 L -24 -15 M 23 -24 L 27 -23 M 24 -16 L 28 -15',
    fill: 'none',
    stroke: TOKENS.colors.woodDark,
    'stroke-width': 1.8,
    'stroke-linecap': 'round',
  });
  const twine = svgEl('g', { 'data-part': 'twine' }, [
    svgEl('rect', { x: -13, y: -63, width: 26, height: 5.5, rx: 2.5, fill: '#7C5332', ...inkStrokeAttrs({ strokeWidth: 2 }) }),
    svgEl('path', {
      d: 'M 10 -58 Q 16 -52 13 -45 M 11 -59 Q 19 -56 20 -50',
      fill: 'none',
      stroke: '#7C5332',
      'stroke-width': 2.2,
      'stroke-linecap': 'round',
    }),
  ]);
  const taxTag = svgEl('circle', { cx: -14, cy: -44, r: 5.5, fill: stampColor, ...inkStrokeAttrs({ strokeWidth: 1.5 }) });
  const label = renderStencilText(display, -22, 46, display.includes('TAX') ? stampColor : TOKENS.colors.inkOutline);

  return svgEl('g', { 'data-prop': 'salt_sack', 'data-variant': 'sack', filter: svgUrl(TOKENS.filters.ids.stickerShadow) }, [
    groundShadow, topEars, earFolds, body, bodyShade, bodyHighlight, stitches, twine, taxTag, label, renderSpilledSalt(22),
  ]);
}

function renderTaxCrateVariant(woodColor: string, stampColor: string, display: string): string {
  const groundShadow = svgEl('ellipse', { cx: 0, cy: 2, rx: 44, ry: 6, fill: TOKENS.colors.pureBlack, opacity: 0.24 });
  const crateBody = svgEl('rect', { x: -39, y: -68, width: 78, height: 69, rx: 3, fill: woodColor, ...inkStrokeAttrs({ strokeWidth: 2.8 }) });
  const plankLines = svgEl('path', { d: 'M -33 -46 L 33 -46 M -33 -24 L 33 -24', stroke: TOKENS.colors.woodDark, 'stroke-width': 2 });
  const frameBorder = svgEl('rect', { x: -33, y: -62, width: 66, height: 57, fill: 'none', stroke: TOKENS.colors.woodDark, 'stroke-width': 3.5 });
  const topLip = svgEl('rect', { x: -41, y: -71, width: 82, height: 8, rx: 2, fill: woodColor, ...inkStrokeAttrs({ strokeWidth: 2 }) });
  const taxBand = svgEl('rect', { x: -39, y: -60, width: 78, height: 8, fill: stampColor, ...inkStrokeAttrs({ strokeWidth: 1.8 }) });
  const placard = svgEl('rect', { x: -28, y: -43, width: 56, height: 28, rx: 2, fill: TOKENS.colors.envelopeCream, ...inkStrokeAttrs({ strokeWidth: 2 }) });
  const label = renderStencilText(display, -24, 48, stampColor);
  const seal = svgEl('circle', { cx: 27, cy: -56, r: 6.5, fill: TOKENS.colors.waxRed, ...inkStrokeAttrs({ strokeWidth: 1.8 }) });

  return svgEl('g', { 'data-prop': 'salt_sack', 'data-variant': 'tax_crate', filter: svgUrl(TOKENS.filters.ids.stickerShadow) }, [
    groundShadow, crateBody, plankLines, frameBorder, topLip, taxBand, placard, label, seal, renderSpilledSalt(29),
  ]);
}

/**
 * Renders a salt sack or customs tax crate (`'salt_sack'`) anchored at `(0, 0)` bottom-center ground contact.
 * Supports `variant: 'sack' | 'tax_crate'`, `color`, `secondaryColor`, and stencil `text`.
 */
export function renderSaltSack(options: Partial<PropRenderOptions> = {}): string {
  const variant = options.variant === 'tax_crate' ? 'tax_crate' : 'sack';
  const mainColor = options.color ?? (variant === 'tax_crate' ? TOKENS.colors.woodPlank : '#D8C39E');
  const stampColor = options.secondaryColor ?? TOKENS.colors.stampRed;
  const display = (options.text ?? 'SALT').trim().toUpperCase() || 'SALT';
  const inner = variant === 'tax_crate'
    ? renderTaxCrateVariant(mainColor, stampColor, display)
    : renderSackVariant(mainColor, stampColor, display);

  const transform = svgTransform({ x: options.x, y: options.y, scale: options.scale, rotate: options.rotate, flipX: options.flipX });
  return transform || options.id || options.opacity !== undefined
    ? svgEl('g', { id: options.id, transform: transform || undefined, opacity: options.opacity }, inner)
    : inner;
}

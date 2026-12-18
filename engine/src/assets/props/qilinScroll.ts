import { TOKENS, svgUrl } from '../../theme/tokens';
import { escapeXml, inkPath, inkStrokeAttrs, round2, svgEl, svgTransform } from '../../engine/svgUtils';
import type { PropRenderOptions } from './types';

function renderSealChop(x: number, y: number, size: number): string {
  const s = size;
  return svgEl('g', { 'data-part': 'imperial-seal' }, [
    svgEl('rect', { x, y, width: s, height: s, rx: 1.5, fill: '#B91C1C', stroke: TOKENS.colors.inkOutline, 'stroke-width': 1.2 }),
    svgEl('path', {
      d: `M ${round2(x + s * 0.25)} ${round2(y + s * 0.25)} H ${round2(x + s * 0.75)} M ${round2(x + s * 0.5)} ${round2(y + s * 0.25)} V ${round2(y + s * 0.78)} M ${round2(x + s * 0.28)} ${round2(y + s * 0.52)} H ${round2(x + s * 0.72)} M ${round2(x + s * 0.24)} ${round2(y + s * 0.76)} H ${round2(x + s * 0.76)}`,
      fill: 'none',
      stroke: '#F6EDD9',
      'stroke-width': 1.1,
      'stroke-linecap': 'round',
    }),
  ]);
}

function renderRoller(y: number, height: number, halfW: number): string {
  const rx = height > 7 ? 3 : 2;
  const knobH = height + 2;
  const knobY = y - 1;
  return svgEl('g', { 'data-part': 'scroll-roller' }, [
    svgEl('rect', { x: -halfW, y, width: halfW * 2, height, rx, fill: TOKENS.colors.woodDark, ...inkStrokeAttrs({ strokeWidth: 2.2 }) }),
    svgEl('rect', { x: -(halfW - 2), y: round2(y + 1.5), width: (halfW - 2) * 2, height: round2(height * 0.28), fill: TOKENS.colors.woodPlank, opacity: 0.7 }),
    svgEl('rect', { x: -(halfW - 1), y, width: 4, height, fill: '#CA8A04', ...inkStrokeAttrs({ strokeWidth: 1.4 }) }),
    svgEl('rect', { x: halfW - 5, y, width: 4, height, fill: '#CA8A04', ...inkStrokeAttrs({ strokeWidth: 1.4 }) }),
    svgEl('rect', { x: -(halfW + 6.5), y: knobY, width: 6.5, height: knobH, rx: 2, fill: '#15803D', ...inkStrokeAttrs({ strokeWidth: 2 }) }),
    svgEl('rect', { x: halfW, y: knobY, width: 6.5, height: knobH, rx: 2, fill: '#15803D', ...inkStrokeAttrs({ strokeWidth: 2 }) }),
  ]);
}

function renderScrollFrame(brocadeColor: string, silkColor: string): string[] {
  const cord = svgEl('g', { 'data-part': 'hanging-cord' }, [
    svgEl('path', { d: 'M -22 -88 L 0 -98.5 L 22 -88', fill: 'none', stroke: brocadeColor, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }),
    svgEl('circle', { cx: 0, cy: -98.5, r: 2.3, fill: '#CA8A04', ...inkStrokeAttrs({ strokeWidth: 1.3 }) }),
  ]);
  const sheet = svgEl('rect', { x: -64, y: -84, width: 128, height: 169, rx: 1, fill: silkColor, ...inkStrokeAttrs({ strokeWidth: 2.4 }) });
  const topBrocade = svgEl('rect', { x: -64, y: -84, width: 128, height: 17, fill: brocadeColor, ...inkStrokeAttrs({ strokeWidth: 2 }) });
  const botBrocade = svgEl('rect', { x: -64, y: 69, width: 128, height: 16, fill: brocadeColor, ...inkStrokeAttrs({ strokeWidth: 2 }) });
  const brocadeTrim = svgEl('path', {
    d: 'M -58 -75.5 H 58 M -58 77 H 58',
    fill: 'none',
    stroke: '#CA8A04',
    'stroke-width': 1.2,
    'stroke-dasharray': '4 4',
    opacity: 0.75,
  });
  const goldOuter = svgEl('rect', { x: -58, y: -61, width: 116, height: 124, fill: 'none', stroke: '#CA8A04', 'stroke-width': 1.8 });
  const goldInner = svgEl('rect', { x: -55, y: -58, width: 110, height: 118, fill: 'none', stroke: '#CA8A04', 'stroke-width': 0.9 });
  return [cord, sheet, topBrocade, botBrocade, brocadeTrim, goldOuter, goldInner, renderRoller(-89, 6, 69), renderRoller(84, 10, 70)];
}

const CHECKLIST_ITEMS = ['TALL NECK', 'HOOVES + HORNS', 'GENTLE HEART', 'SAGE RULER'];

function renderChecklistBody(brocadeColor: string): string[] {
  const header = svgEl('text', {
    x: 0, y: -41, 'text-anchor': 'middle',
    'font-family': TOKENS.typography.fontFamilyDisplay,
    'font-size': 13.5, 'font-weight': '900', 'letter-spacing': '0.5', fill: brocadeColor,
  }, escapeXml('QILIN CHECKLIST'));
  const divider = svgEl('path', { d: 'M -46 -35 H 46', stroke: '#CA8A04', 'stroke-width': 1.4 });
  const rows = CHECKLIST_ITEMS.map((label, idx) => {
    const y = -17 + idx * 19;
    const check = svgEl('path', {
      d: `M -48 ${y - 4} L -44.5 ${y} L -39 ${y - 8}`,
      fill: 'none', stroke: '#16A34A', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    });
    const text = svgEl('text', {
      x: -34, y, 'text-anchor': 'start',
      'font-family': TOKENS.typography.fontFamilyDisplay,
      'font-size': 13, 'font-weight': '900', fill: TOKENS.colors.inkOutline,
    }, escapeXml(label));
    return svgEl('g', { 'data-part': 'checklist-row' }, [check, text]);
  });
  return [header, divider, ...rows, renderSealChop(38, 42, 13)];
}

function renderPaintingBody(brocadeColor: string, caption: string): string[] {
  const calligraphy = svgEl('path', {
    d: 'M -49 -50 V -39 M -49 -35 V -25 M -44 -48 V -38 M -44 -34 V -28',
    fill: 'none', stroke: brocadeColor, 'stroke-width': 2.4, 'stroke-linecap': 'round',
  });
  const panel = svgEl('rect', { x: -37, y: -51, width: 84, height: 87, rx: 1.5, fill: '#FBF5E6', stroke: '#CA8A04', 'stroke-width': 1.8 });
  const halo = svgEl('circle', { cx: 14, cy: -31, r: 10.5, fill: '#FEF08A', 'fill-opacity': 0.45, stroke: '#FACC15', 'stroke-width': 2.2 });
  const clouds = svgEl('path', {
    d: 'M -24 27 C -27 27 -27 21 -21 21 C -19 17 -11 17 -9 22 C -4 21 -1 25 -5 28 Z M 13 28 C 9 28 9 22 15 22 C 17 18 25 18 27 23 C 31 22 33 26 29 29 Z',
    fill: '#FEF08A', stroke: '#CA8A04', 'stroke-width': 1.2, 'stroke-linejoin': 'round',
  });
  const miniGiraffe = svgEl('g', { 'data-part': 'mini-qilin' }, [
    inkPath('M -15 4 L -17 24 L -13 24 L -10 4 Z M 6 4 L 8 24 L 12 24 L 11 4 Z', '#D49B35', { strokeWidth: 1.5 }),
    svgEl('path', { d: 'M -17 -3 C -24 -1 -26 6 -27 12', fill: 'none', stroke: TOKENS.colors.inkOutline, 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
    inkPath('M -18 -2 C -19 -10 -10 -14 0 -13 C 10 -12 14 -6 12 1 C 10 6 1 7 -7 6 C -15 6 -17 3 -18 -2 Z', '#EAB34B', { strokeWidth: 1.8 }),
    inkPath('M 5 -9 C 8 -19 10 -26 12 -33 L 17 -32 C 15 -24 13 -16 11 -5 Z', '#EAB34B', { strokeWidth: 1.7 }),
    svgEl('path', { d: 'M 12 -35 L 11 -40 M 16 -36 L 17 -41', stroke: TOKENS.colors.inkOutline, 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
    inkPath('M 10 -34 C 11 -38 18 -39 22 -34 C 25 -32 27 -29 24 -27 C 20 -26 11 -28 10 -34 Z', '#EAB34B', { strokeWidth: 1.7 }),
    svgEl('circle', { cx: 17, cy: -33, r: 1.3, fill: TOKENS.colors.pureBlack }),
    svgEl('path', { d: 'M -12 -6 L -6 -8 L -5 -3 L -11 -2 Z M 0 -8 L 6 -7 L 5 -2 L -1 -3 Z M 8 -17 L 12 -18 L 11 -13 L 7 -13 Z', fill: '#7C3F1D' }),
  ]);
  const capStrip = svgEl('rect', { x: -50, y: 41, width: 100, height: 15, rx: 2, fill: '#EFE1C4', stroke: '#CA8A04', 'stroke-width': 1.2 });
  const capText = svgEl('text', {
    x: 0, y: 52, 'text-anchor': 'middle',
    textLength: caption.length > 17 ? 92 : undefined,
    lengthAdjust: caption.length > 17 ? 'spacingAndGlyphs' : undefined,
    'font-family': TOKENS.typography.fontFamilyDisplay,
    'font-size': 10.5, 'font-weight': '900', 'letter-spacing': '0.4', fill: TOKENS.colors.inkOutline,
  }, escapeXml(caption));
  return [calligraphy, panel, halo, clouds, miniGiraffe, renderSealChop(32, 20, 12), capStrip, capText];
}

/**
 * Renders an unfurled Ming imperial silk hanging scroll (`'qilin_scroll'`) centered at `(0, 0)`.
 * Supports `variant: 'checklist' | 'painting'` and `text` caption override for `'painting'`.
 */
export function renderQilinScroll(options: Partial<PropRenderOptions> = {}): string {
  const variant = options.variant === 'painting' ? 'painting' : 'checklist';
  const brocadeColor = options.color ?? '#9B1C1C';
  const silkColor = options.secondaryColor ?? '#F6EDD9';
  const caption = (options.text ?? '1414 QILIN · SHEN DU').trim() || '1414 QILIN · SHEN DU';

  const frame = renderScrollFrame(brocadeColor, silkColor);
  const content = variant === 'painting' ? renderPaintingBody(brocadeColor, caption) : renderChecklistBody(brocadeColor);

  const inner = svgEl('g', { 'data-prop': 'qilin_scroll', 'data-variant': variant, filter: svgUrl(TOKENS.filters.ids.stickerShadow) }, [...frame, ...content]);
  const transform = svgTransform({ x: options.x, y: options.y, scale: options.scale, rotate: options.rotate, flipX: options.flipX });
  return transform || options.id || options.opacity !== undefined
    ? svgEl('g', { id: options.id, transform: transform || undefined, opacity: options.opacity }, inner)
    : inner;
}
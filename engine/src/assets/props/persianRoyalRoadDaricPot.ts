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

function renderSparkle(cx: number, cy: number, r: number): string {
  const ir = round2(r * 0.28);
  const d = [
    `M ${cx} ${round2(cy - r)} L ${round2(cx + ir)} ${round2(cy - ir)}`,
    `L ${round2(cx + r)} ${cy} L ${round2(cx + ir)} ${round2(cy + ir)}`,
    `L ${cx} ${round2(cy + r)} L ${round2(cx - ir)} ${round2(cy + ir)}`,
    `L ${round2(cx - r)} ${cy} L ${round2(cx - ir)} ${round2(cy - ir)} Z`,
  ].join(' ');
  return inkPath(d, '#FEF08A', { strokeWidth: 1.2 });
}

function renderDaricCoin(cx: number, cy: number, rx: number, ry: number): string {
  return svgEl('g', {}, [
    svgEl('ellipse', {
      cx,
      cy,
      rx,
      ry,
      fill: TOKENS.colors.statYellow,
      ...inkStrokeAttrs({ strokeWidth: 1.7 }),
    }),
    svgEl('ellipse', {
      cx,
      cy,
      rx: round2(rx * 0.68),
      ry: round2(ry * 0.65),
      fill: 'none',
      stroke: '#D97706',
      'stroke-width': 1.2,
    }),
  ]);
}

function renderGoldHoard(potColor: string, goldColor: string): string {
  const shadow = svgEl('ellipse', { cx: 0, cy: 2, rx: 48, ry: 6, fill: TOKENS.colors.pureBlack, opacity: 0.24 });
  const dirtMound = inkPath(
    'M -48 2 C -42 -12, -22 -14, 0 -13 C 24 -14, 42 -10, 48 2 Z',
    '#8C6D46',
    { strokeWidth: 2.2 }
  );

  // Classic Anatolian clay olpe jug overflowing with Persian gold darics
  const potHandle = svgEl('path', {
    d: 'M -22 -64 C -42 -66, -44 -34, -25 -26',
    fill: 'none',
    stroke: TOKENS.colors.inkOutline,
    'stroke-width': 7.5,
    'stroke-linecap': 'round',
  });
  const potHandleFill = svgEl('path', {
    d: 'M -22 -64 C -42 -66, -44 -34, -25 -26',
    fill: 'none',
    stroke: potColor,
    'stroke-width': 3.5,
    'stroke-linecap': 'round',
  });

  const potBody = svgEl('g', { 'data-part': 'terracotta-olpe' }, [
    potHandle,
    potHandleFill,
    inkPath(
      'M -19 -68 C -17 -58, -32 -44, -30 -22 C -28 -8, -16 -2, 0 -2 C 16 -2, 28 -8, 30 -22 C 32 -44, 17 -58, 19 -68 Z',
      potColor,
      { strokeWidth: 2.6 }
    ),
    // Decorative dark ancient pottery band + highlight
    svgEl('path', {
      d: 'M -28 -36 Q 0 -30, 28 -36 L 27 -27 Q 0 -21, -27 -27 Z',
      fill: '#2B2420',
      opacity: 0.85,
    }),
    svgEl('path', {
      d: 'M -25 -32 Q 0 -27, 25 -32',
      fill: 'none',
      stroke: goldColor,
      'stroke-width': 1.8,
      'stroke-dasharray': '4 4',
    }),
    inkPath('M -24 -74 L 24 -74 L 20 -65 L -20 -65 Z', '#9B3F1E', { strokeWidth: 2.3 }),
  ]);

  // Heap of gleaming gold daric coins spilling out of mouth & onto dirt
  const coinsTop = svgEl('g', { 'data-part': 'daric-coins' }, [
    renderDaricCoin(-12, -78, 8.5, 5.5),
    renderDaricCoin(11, -79, 8.5, 5.5),
    renderDaricCoin(0, -84, 9.5, 6),
    renderDaricCoin(-7, -90, 8, 5.2),
    renderDaricCoin(9, -89, 8, 5.2),
    // Spilled base coins
    renderDaricCoin(-30, -3, 8, 4.5),
    renderDaricCoin(-18, 0, 8.5, 4.8),
    renderDaricCoin(28, -2, 8.5, 4.8),
    // Hero front gold daric showcasing the iconic kneeling Persian royal archer
    svgEl('g', { 'data-part': 'hero-daric', transform: 'translate(24, -18)' }, [
      svgEl('circle', { cx: 0, cy: 0, r: 15, fill: goldColor, ...inkStrokeAttrs({ strokeWidth: 2.4 }) }),
      svgEl('circle', { cx: 0, cy: 0, r: 11.2, fill: '#F59E0B', stroke: '#92400E', 'stroke-width': 1.3 }),
      // Mini kneeling Persian king archer silhouette (crown + bow)
      svgEl('path', {
        d: 'M -3 -7 L 1 -7 L 1 -3 L 4 0 L 2 6 L -3 6 L -4 1 Z M 4 -5 Q 9 0, 4 5',
        fill: '#78350F',
        stroke: '#78350F',
        'stroke-width': 1.5,
        'stroke-linecap': 'round',
      }),
    ]),
  ]);

  // Archaeologist trowel tucked at right side
  const trowel = svgEl('g', { 'data-part': 'trowel', transform: 'translate(41, -18) rotate(24)' }, [
    inkPath('M -3 -18 L 3 -18 L 2 -2 L -2 -2 Z', TOKENS.colors.woodPlank, { strokeWidth: 1.8 }),
    inkPath('M -7 -2 L 7 -2 L 0 18 Z', '#CBD5E1', { strokeWidth: 2 }),
  ]);

  const sparkles = svgEl('g', { 'data-part': 'gold-sparkles' }, [
    renderSparkle(-18, -96, 5.5),
    renderSparkle(18, -98, 6.2),
    renderSparkle(40, -34, 4.8),
    renderSparkle(-36, -14, 4.2),
  ]);

  return svgEl('g', {}, [shadow, dirtMound, potBody, coinsTop, trowel, sparkles]);
}

function renderStoneBlock(label: string, goldColor: string): string {
  const shadow = svgEl('ellipse', { cx: 0, cy: 2, rx: 52, ry: 6, fill: TOKENS.colors.pureBlack, opacity: 0.24 });

  // Isometric carved limestone block from Darius I's Susa quarry (Abiradush, April 2025)
  const block = svgEl('g', { 'data-part': 'limestone-block' }, [
    // Top face
    inkPath('M -46 -58 L 22 -58 L 44 -74 L -24 -74 Z', '#ECE6D4', { strokeWidth: 2.5 }),
    // Right depth face
    inkPath('M 22 -58 L 44 -74 L 44 -16 L 22 0 Z', '#B2A483', { strokeWidth: 2.5 }),
    // Front face
    inkPath('M -46 -58 L 22 -58 L 22 0 L -46 0 Z', '#D6CBB0', { strokeWidth: 2.6 }),
    // Quarry chisel tool marks
    svgEl('path', {
      d: 'M -38 -48 L -28 -48 M -38 -42 L -31 -42 M 28 -52 L 38 -58 M 28 -36 L 38 -42',
      stroke: '#8C7D60',
      'stroke-width': 1.8,
      'stroke-linecap': 'round',
    }),
    // Gilded Achaemenid royal rosette relief emblem on block face
    svgEl('rect', { x: -34, y: -46, width: 44, height: 34, rx: 3, fill: '#C5B694', ...inkStrokeAttrs({ strokeWidth: 1.8 }) }),
    svgEl('circle', { cx: -12, cy: -34, r: 8.5, fill: goldColor, ...inkStrokeAttrs({ strokeWidth: 1.7 }) }),
    svgEl('circle', { cx: -12, cy: -34, r: 3.6, fill: '#92400E' }),
    svgEl(
      'text',
      {
        x: -12,
        y: -16,
        'text-anchor': 'middle',
        'font-family': TOKENS.typography.fontFamilyDisplay,
        'font-size': 10.5,
        'font-weight': '900',
        fill: TOKENS.colors.inkOutline,
      },
      escapeXml(label.toUpperCase())
    ),
  ]);

  // Ancient mason mallet leaning on right
  const mallet = svgEl('g', { 'data-part': 'mason-mallet', transform: 'translate(42, -16) rotate(18)' }, [
    inkPath('M -3 -26 L 3 -26 L 3 16 L -3 16 Z', TOKENS.colors.woodPlank, { strokeWidth: 1.9 }),
    inkPath('M -12 -34 L 12 -34 L 11 -20 L -11 -20 Z', TOKENS.colors.woodDark, { strokeWidth: 2.1 }),
  ]);

  const sparkles = svgEl('g', { 'data-part': 'quarry-sparkles' }, [
    renderSparkle(-34, -82, 5.5),
    renderSparkle(26, -84, 6),
    renderSparkle(-48, -28, 4.2),
  ]);

  return svgEl('g', {}, [shadow, block, mallet, sparkles]);
}

/**
 * Renders the 2024 Notion Persian gold daric coin amphora (`'gold_hoard'`) or
 * 2025 Susa Darius I limestone quarry block (`'stone_block'`), anchored at bottom-center `(0, 0)`.
 */
export function renderPersianRoyalRoadDaricPot(
  options: Partial<PropRenderOptions> = {}
): string {
  const variant = options.variant === 'stone_block' ? 'stone_block' : 'gold_hoard';
  const potColor = options.color ?? '#C45C33';
  const goldColor = options.secondaryColor ?? TOKENS.colors.statYellow;
  const label = options.text ?? 'SUSA 2025';

  const content =
    variant === 'stone_block'
      ? renderStoneBlock(label, goldColor)
      : renderGoldHoard(potColor, goldColor);

  const inner = svgEl(
    'g',
    {
      'data-prop': 'persian_royal_road_daric_pot',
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

import { TOKENS } from '../../theme/tokens';
import {
  escapeXml,
  inkStrokeAttrs,
  round2,
  svgEl,
} from '../../engine/svgUtils';
import { renderWallFlagpole } from '../flags';
import type { BackdropRenderOptions } from './types';

/**
 * Renders a wood-paneled treaty hall (`'diplomatic_hall'`) with framed wall map,
 * national flag on wall flagpole, optional location plaque, and foreground treaty table.
 */
export function renderDiplomaticHall(
  options: Partial<BackdropRenderOptions> = {}
): string {
  const width = options.width ?? TOKENS.canvas.width;
  const height = options.height ?? TOKENS.canvas.height;
  const panelDark = options.primaryColor ?? TOKENS.colors.woodDark;
  const panelWarm = options.secondaryColor ?? '#7A4E2D';
  const flagCode = options.wallFlagCode ?? 'USA';

  const {
    inkOutline,
    oceanTeal,
    landTan,
    statYellow,
    envelopeCream,
    waxRed,
  } = TOKENS.colors;

  const cx = round2(width / 2);
  const tableY = round2(height * 0.72); // ~691

  // 1. Wood-paneled walls
  const panels: string[] = [
    svgEl('rect', {
      x: 0,
      y: 0,
      width,
      height: tableY,
      fill: panelWarm,
    }),
    // Lower dark wainscoting
    svgEl('rect', {
      x: 0,
      y: round2(height * 0.52),
      width,
      height: tableY - round2(height * 0.52),
      fill: panelDark,
      ...inkStrokeAttrs({ strokeWidth: 2.2 }),
    }),
  ];

  // Vertical wood moldings
  for (let px = 36; px < width - 30; px += 92) {
    panels.push(
      svgEl('rect', {
        x: px,
        y: 120,
        width: 72,
        height: round2(height * 0.36),
        rx: 2,
        fill: 'none',
        stroke: inkOutline,
        'stroke-width': 2,
        opacity: 0.32,
      })
    );
  }

  // 2. Gold-framed wall map silhouette
  const mapW = 240;
  const mapH = 152;
  const mapX = round2(cx - mapW / 2);
  const mapY = 196;
  const framedMap = svgEl('g', { 'data-part': 'framed-map' }, [
    svgEl('rect', {
      x: mapX - 8,
      y: mapY - 8,
      width: mapW + 16,
      height: mapH + 16,
      rx: 4,
      fill: statYellow,
      ...inkStrokeAttrs({ strokeWidth: 2.6 }),
    }),
    svgEl('rect', {
      x: mapX,
      y: mapY,
      width: mapW,
      height: mapH,
      fill: oceanTeal,
      ...inkStrokeAttrs({ strokeWidth: 2 }),
    }),
    // Stylized continents
    svgEl('path', {
      d: `M ${mapX + 20} ${mapY + 26} Q ${mapX + 55} ${mapY + 18}, ${
        mapX + 72
      } ${mapY + 54} Q ${mapX + 50} ${mapY + 86}, ${mapX + 68} ${
        mapY + 128
      } L ${mapX + 44} ${mapY + 132} Q ${mapX + 28} ${mapY + 90}, ${
        mapX + 20
      } ${mapY + 26} Z`,
      fill: landTan,
      stroke: inkOutline,
      'stroke-width': 1.4,
    }),
    svgEl('path', {
      d: `M ${mapX + 114} ${mapY + 24} Q ${mapX + 168} ${mapY + 14}, ${
        mapX + 218
      } ${mapY + 34} L ${mapX + 212} ${mapY + 84} Q ${mapX + 172} ${
        mapY + 118
      }, ${mapX + 138} ${mapY + 114} Q ${mapX + 124} ${mapY + 72}, ${
        mapX + 114
      } ${mapY + 24} Z`,
      fill: landTan,
      stroke: inkOutline,
      'stroke-width': 1.4,
    }),
  ]);

  // 3. Optional wall plaque + wall flagpole
  const plaque = options.wallLabel
    ? svgEl('g', { 'data-part': 'hall-plaque' }, [
        svgEl('rect', {
          x: round2(cx - 80),
          y: 146,
          width: 160,
          height: 30,
          rx: 4,
          fill: statYellow,
          ...inkStrokeAttrs({ strokeWidth: 2.2 }),
        }),
        svgEl(
          'text',
          {
            x: cx,
            y: 167,
            'text-anchor': 'middle',
            'font-family': TOKENS.typography.fontFamilyDisplay,
            'font-size': 16,
            'font-weight': '900',
            fill: inkOutline,
          },
          escapeXml(options.wallLabel.toUpperCase())
        ),
      ])
    : '';

  const wallFlag = renderWallFlagpole(flagCode, {
    x: 56,
    y: 392,
    poleLength: 118,
    flagWidth: 56,
    flagHeight: 37,
    angle: 26,
  });

  // 4. Foreground treaty table + parchment & inkwell
  const table = svgEl('g', { 'data-part': 'treaty-table' }, [
    svgEl('rect', {
      x: 0,
      y: tableY,
      width,
      height: height - tableY,
      fill: panelDark,
      ...inkStrokeAttrs({ strokeWidth: 3 }),
    }),
    svgEl('rect', {
      x: 0,
      y: tableY,
      width,
      height: 18,
      fill: '#9C6644',
      ...inkStrokeAttrs({ strokeWidth: 2.4 }),
    }),
    // Treaty parchment on table
    svgEl('polygon', {
      points: `${round2(cx - 58)},${tableY + 26} ${round2(
        cx + 42
      )},${tableY + 22} ${round2(cx + 56)},${tableY + 62} ${round2(
        cx - 48
      )},${tableY + 68}`,
      fill: envelopeCream,
      ...inkStrokeAttrs({ strokeWidth: 1.8 }),
    }),
    svgEl('circle', {
      cx: round2(cx + 22),
      cy: tableY + 52,
      r: 5,
      fill: waxRed,
      stroke: inkOutline,
      'stroke-width': 1.2,
    }),
  ]);

  return svgEl('g', { 'data-backdrop': 'diplomatic_hall' }, [
    ...panels,
    framedMap,
    plaque,
    wallFlag,
    table,
  ]);
}

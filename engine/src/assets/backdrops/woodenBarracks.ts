import { TOKENS } from '../../theme/tokens';
import {
  escapeXml,
  inkPath,
  inkStrokeAttrs,
  round2,
  svgEl,
} from '../../engine/svgUtils';
import type { BackdropRenderOptions } from './types';

/**
 * Renders the 540x960 A-frame wooden barracks night interior (`'wooden_barracks'`):
 * - A-frame timber rafters & warm wood plank walls
 * - Dark-blue night window with stars & crescent moon (`showMoon !== false`)
 * - Perspective wooden floor grid
 */
export function renderWoodenBarracks(
  options: Partial<BackdropRenderOptions> = {}
): string {
  const width = options.width ?? TOKENS.canvas.width;
  const height = options.height ?? TOKENS.canvas.height;
  const wallColor = options.primaryColor ?? TOKENS.colors.woodPlank;
  const beamColor = options.secondaryColor ?? TOKENS.colors.woodDark;
  const showMoon = options.showMoon !== false;

  const {
    inkOutline,
    nightWindowBlue,
    moonCream,
    pureWhite,
    slateDark,
  } = TOKENS.colors;

  const floorY = round2(height * 0.69); // ~662px
  const cx = round2(width / 2);

  // 1. Base wooden back wall & darker upper gable shadow
  const backWall: string[] = [
    svgEl('rect', {
      x: 0,
      y: 0,
      width,
      height: floorY,
      fill: wallColor,
    }),
    // Upper A-frame ceiling shadow triangles
    svgEl('polygon', {
      points: `0,0 ${cx},0 0,${round2(height * 0.34)}`,
      fill: slateDark,
      opacity: 0.48,
    }),
    svgEl('polygon', {
      points: `${width},0 ${cx},0 ${width},${round2(height * 0.34)}`,
      fill: slateDark,
      opacity: 0.48,
    }),
  ];

  // Horizontal wooden plank seam lines across back wall
  for (let py = 48; py < floorY; py += 46) {
    backWall.push(
      svgEl('line', {
        x1: 0,
        y1: py,
        x2: width,
        y2: py,
        stroke: inkOutline,
        'stroke-width': 1.5,
        opacity: 0.36,
      })
    );
    // Alternating vertical plank joint ticks
    const jointX = ((py / 46) % 2 === 0 ? 180 : 340);
    backWall.push(
      svgEl('line', {
        x1: jointX,
        y1: py - 46,
        x2: jointX,
        y2: py,
        stroke: inkOutline,
        'stroke-width': 1.2,
        opacity: 0.28,
      })
    );
  }

  // 2. Small dark-blue night window with moon & stars
  const winW = 104;
  const winH = 124;
  const winX = round2(cx - winW / 2);
  const winY = 178;

  const windowChildren: string[] = [
    svgEl('rect', {
      x: winX,
      y: winY,
      width: winW,
      height: winH,
      rx: 3,
      fill: nightWindowBlue,
      ...inkStrokeAttrs({ strokeWidth: 3 }),
    }),
    // Stars
    svgEl('circle', { cx: winX + 24, cy: winY + 26, r: 1.8, fill: pureWhite, opacity: 0.85 }),
    svgEl('circle', { cx: winX + 82, cy: winY + 22, r: 1.4, fill: pureWhite, opacity: 0.75 }),
    svgEl('circle', { cx: winX + 74, cy: winY + 76, r: 1.6, fill: pureWhite, opacity: 0.7 }),
    svgEl('circle', { cx: winX + 28, cy: winY + 94, r: 1.4, fill: pureWhite, opacity: 0.65 }),
  ];

  if (showMoon) {
    windowChildren.push(
      svgEl('circle', {
        cx: winX + 68,
        cy: winY + 42,
        r: 15,
        fill: moonCream,
      }),
      svgEl('circle', {
        cx: winX + 74,
        cy: winY + 38,
        r: 12.5,
        fill: nightWindowBlue,
      })
    );
  }

  // Window wooden muntins & sill
  windowChildren.push(
    svgEl('line', {
      x1: winX + winW / 2,
      y1: winY,
      x2: winX + winW / 2,
      y2: winY + winH,
      stroke: beamColor,
      'stroke-width': 4,
    }),
    svgEl('line', {
      x1: winX,
      y1: winY + winH / 2,
      x2: winX + winW,
      y2: winY + winH / 2,
      stroke: beamColor,
      'stroke-width': 4,
    }),
    svgEl('rect', {
      x: winX - 8,
      y: winY + winH - 2,
      width: winW + 16,
      height: 11,
      rx: 2,
      fill: beamColor,
      ...inkStrokeAttrs({ strokeWidth: 2.4 }),
    })
  );

  // 3. A-frame diagonal timber rafters & vertical posts
  const rafters = svgEl('g', { 'data-part': 'a-frame-rafters' }, [
    // Left angled beam
    inkPath(
      `M -10 ${round2(height * 0.36)} L ${cx} -12 L ${cx + 16} 10 L 14 ${round2(
        height * 0.39
      )} Z`,
      beamColor,
      { strokeWidth: 3 }
    ),
    // Right angled beam
    inkPath(
      `M ${width + 10} ${round2(height * 0.36)} L ${cx} -12 L ${
        cx - 16
      } 10 L ${width - 14} ${round2(height * 0.39)} Z`,
      beamColor,
      { strokeWidth: 3 }
    ),
    // Horizontal collar tie beam
    svgEl('rect', {
      x: 56,
      y: 136,
      width: width - 112,
      height: 18,
      fill: beamColor,
      ...inkStrokeAttrs({ strokeWidth: 2.6 }),
    }),
    // Left & right side wall posts
    svgEl('rect', {
      x: 0,
      y: round2(height * 0.34),
      width: 24,
      height: round2(floorY - height * 0.34),
      fill: beamColor,
      ...inkStrokeAttrs({ strokeWidth: 2.6 }),
    }),
    svgEl('rect', {
      x: width - 24,
      y: round2(height * 0.34),
      width: 24,
      height: round2(floorY - height * 0.34),
      fill: beamColor,
      ...inkStrokeAttrs({ strokeWidth: 2.6 }),
    }),
  ]);

  // 4. Perspective wooden floor grid + baseboard
  const floorParts: string[] = [
    svgEl('rect', {
      x: 0,
      y: floorY,
      width,
      height: height - floorY,
      fill: '#6E482C',
    }),
    svgEl('rect', {
      x: 0,
      y: floorY - 12,
      width,
      height: 14,
      fill: beamColor,
      ...inkStrokeAttrs({ strokeWidth: 2.5 }),
    }),
  ];

  // Horizontal plank steps
  const floorBands = [0.16, 0.36, 0.6, 0.85];
  for (const frac of floorBands) {
    const ly = round2(floorY + (height - floorY) * frac);
    floorParts.push(
      svgEl('line', {
        x1: 0,
        y1: ly,
        x2: width,
        y2: ly,
        stroke: inkOutline,
        'stroke-width': 1.6,
        opacity: 0.45,
      })
    );
  }
  // Converging perspective floorboard lines
  for (let i = -3; i <= 3; i++) {
    const topX = round2(cx + i * 68);
    const botX = round2(cx + i * 136);
    floorParts.push(
      svgEl('line', {
        x1: topX,
        y1: floorY,
        x2: botX,
        y2: height,
        stroke: inkOutline,
        'stroke-width': 1.6,
        opacity: 0.45,
      })
    );
  }

  // Optional barracks label sign above collar beam
  const labelSign = options.wallLabel
    ? svgEl('g', { 'data-part': 'wall-label' }, [
        svgEl('rect', {
          x: round2(cx - 72),
          y: 96,
          width: 144,
          height: 28,
          rx: 4,
          fill: TOKENS.colors.envelopeCream,
          ...inkStrokeAttrs({ strokeWidth: 2 }),
        }),
        svgEl(
          'text',
          {
            x: cx,
            y: 116,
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

  return svgEl(
    'g',
    { 'data-backdrop': 'wooden_barracks' },
    [
      ...backWall,
      svgEl('g', { 'data-part': 'night-window' }, windowChildren),
      rafters,
      svgEl('g', { 'data-part': 'floor-grid' }, floorParts),
      labelSign,
    ]
  );
}

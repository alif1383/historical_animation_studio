import { TOKENS } from '../../theme/tokens';
import {
  escapeXml,
  inkStrokeAttrs,
  round2,
  svgEl,
  svgTransform,
} from '../../engine/svgUtils';
import { renderWallFlagpole } from '../flags';
import { renderWaxEnvelope } from '../props/waxEnvelope';
import type { BackdropRenderOptions } from './types';

function renderFilingCabinet(x: number, y: number): string {
  const { cabinetGrey, cabinetDark, inkOutline, statYellow } = TOKENS.colors;
  const drawers: string[] = [];
  for (let i = 0; i < 4; i++) {
    const dy = round2(12 + i * 52);
    drawers.push(
      svgEl('rect', {
        x: 8,
        y: dy,
        width: 72,
        height: 44,
        rx: 2,
        fill: cabinetGrey,
        ...inkStrokeAttrs({ strokeWidth: 2 }),
      }),
      svgEl('rect', {
        x: 32,
        y: dy + 10,
        width: 24,
        height: 9,
        rx: 1.5,
        fill: TOKENS.colors.envelopeCream,
        stroke: inkOutline,
        'stroke-width': 1.2,
      }),
      svgEl('rect', {
        x: 34,
        y: dy + 25,
        width: 20,
        height: 5,
        rx: 2,
        fill: statYellow,
        stroke: inkOutline,
        'stroke-width': 1.2,
      })
    );
  }

  return svgEl(
    'g',
    {
      'data-part': 'filing-cabinet',
      transform: svgTransform({ x, y }),
    },
    [
      svgEl('rect', {
        x: 0,
        y: 0,
        width: 88,
        height: 224,
        rx: 3,
        fill: cabinetDark,
        ...inkStrokeAttrs({ strokeWidth: 2.8 }),
      }),
      ...drawers,
    ]
  );
}

/**
 * Renders the 540x960 War Room / Intelligence Office backdrop (`'war_room_office'`):
 * - Sage-green wall with wainscoting panels
 * - Wooden floorboards
 * - Twin grey filing cabinets
 * - Green Morse-code chalkboard with optional `wallLabel` (e.g. 'LONDON')
 * - Hanging wax-sealed envelopes (`showEnvelopes !== false`)
 * - National flag on angled wall pole (`wallFlagCode ?? 'GBR'`)
 */
export function renderWarRoomOffice(
  options: Partial<BackdropRenderOptions> = {}
): string {
  const width = options.width ?? TOKENS.canvas.width;
  const height = options.height ?? TOKENS.canvas.height;
  const wallColor = options.primaryColor ?? TOKENS.colors.warRoomSage;
  const wainscotColor = options.secondaryColor ?? TOKENS.colors.warRoomWainscot;
  const flagCode = options.wallFlagCode ?? 'GBR';
  const showEnvelopes = options.showEnvelopes !== false;
  const wallLabel = options.wallLabel ?? 'LONDON';

  const {
    inkOutline,
    woodPlank,
    woodDark,
    chalkboardGreen,
    pureWhite,
  } = TOKENS.colors;

  const wainscotY = round2(height * 0.54); // ~518
  const floorY = round2(height * 0.69); // ~662
  const cx = round2(width / 2);

  // 1. Sage upper wall + Wainscoting panels
  const wallParts: string[] = [
    svgEl('rect', {
      x: 0,
      y: 0,
      width,
      height: wainscotY,
      fill: wallColor,
    }),
    svgEl('rect', {
      x: 0,
      y: wainscotY,
      width,
      height: floorY - wainscotY,
      fill: wainscotColor,
    }),
    // Chair rail molding
    svgEl('rect', {
      x: 0,
      y: wainscotY - 8,
      width,
      height: 12,
      fill: woodDark,
      ...inkStrokeAttrs({ strokeWidth: 2.2 }),
    }),
  ];

  // Recessed wainscoting rectangles
  for (let px = 22; px < width - 70; px += 102) {
    wallParts.push(
      svgEl('rect', {
        x: px,
        y: wainscotY + 18,
        width: 84,
        height: floorY - wainscotY - 36,
        rx: 2,
        fill: 'none',
        stroke: inkOutline,
        'stroke-width': 2,
        opacity: 0.35,
      })
    );
  }

  // 2. Wooden floorboards
  const floorParts: string[] = [
    svgEl('rect', {
      x: 0,
      y: floorY,
      width,
      height: height - floorY,
      fill: woodPlank,
    }),
    svgEl('rect', {
      x: 0,
      y: floorY - 8,
      width,
      height: 10,
      fill: woodDark,
      ...inkStrokeAttrs({ strokeWidth: 2.2 }),
    }),
  ];
  for (let i = -3; i <= 3; i++) {
    floorParts.push(
      svgEl('line', {
        x1: round2(cx + i * 64),
        y1: floorY,
        x2: round2(cx + i * 130),
        y2: height,
        stroke: inkOutline,
        'stroke-width': 1.5,
        opacity: 0.4,
      })
    );
  }
  for (const frac of [0.2, 0.45, 0.72]) {
    const ly = round2(floorY + (height - floorY) * frac);
    floorParts.push(
      svgEl('line', {
        x1: 0,
        y1: ly,
        x2: width,
        y2: ly,
        stroke: inkOutline,
        'stroke-width': 1.4,
        opacity: 0.35,
      })
    );
  }

  // 3. Green Morse-code chalkboard
  const boardW = 248;
  const boardH = 148;
  const boardX = round2(cx - boardW / 2);
  const boardY = 236;
  const chalkboard = svgEl('g', { 'data-part': 'morse-chalkboard' }, [
    svgEl('rect', {
      x: boardX,
      y: boardY,
      width: boardW,
      height: boardH,
      rx: 3,
      fill: chalkboardGreen,
      stroke: woodDark,
      'stroke-width': 8,
    }),
    svgEl('rect', {
      x: boardX - 4,
      y: boardY - 4,
      width: boardW + 8,
      height: boardH + 8,
      rx: 4,
      fill: 'none',
      ...inkStrokeAttrs({ strokeWidth: 2.5 }),
    }),
    // Location header on chalkboard
    svgEl(
      'text',
      {
        x: cx,
        y: boardY + 30,
        'text-anchor': 'middle',
        'font-family': TOKENS.typography.fontFamilyMono,
        'font-size': 17,
        'font-weight': '700',
        fill: pureWhite,
        opacity: 0.92,
      },
      escapeXml(wallLabel.toUpperCase())
    ),
    svgEl('line', {
      x1: boardX + 28,
      y1: boardY + 38,
      x2: boardX + boardW - 28,
      y2: boardY + 38,
      stroke: pureWhite,
      'stroke-width': 1.5,
      opacity: 0.55,
    }),
    // Chalk Morse code lines (centered & sized to stay well inside boardW = 248)
    svgEl(
      'text',
      {
        x: cx,
        y: boardY + 66,
        'text-anchor': 'middle',
        'font-family': TOKENS.typography.fontFamilyMono,
        'font-size': 12,
        'font-weight': '700',
        fill: pureWhite,
        opacity: 0.88,
      },
      '..-. .-. --- -- / -...'
    ),
    svgEl(
      'text',
      {
        x: cx,
        y: boardY + 94,
        'text-anchor': 'middle',
        'font-family': TOKENS.typography.fontFamilyMono,
        'font-size': 12,
        'font-weight': '700',
        fill: TOKENS.colors.statYellow,
        opacity: 0.92,
      },
      '--.. .. -- -- . .-.'
    ),
    svgEl(
      'text',
      {
        x: cx,
        y: boardY + 122,
        'text-anchor': 'middle',
        'font-family': TOKENS.typography.fontFamilyMono,
        'font-size': 11.5,
        'font-weight': '700',
        fill: pureWhite,
        opacity: 0.8,
      },
      '.---- ----. .---- --...'
    ),
  ]);

  // 4. Hanging wax-sealed envelopes along upper wall wire
  const envelopesGroup = showEnvelopes
    ? svgEl('g', { 'data-part': 'hanging-envelopes' }, [
        svgEl('path', {
          d: `M 44 148 Q ${cx} 174 ${width - 44} 148`,
          fill: 'none',
          stroke: inkOutline,
          'stroke-width': 2.2,
        }),
        renderWaxEnvelope({ x: 112, y: 170, scale: 0.56, rotate: -7 }),
        renderWaxEnvelope({ x: 215, y: 178, scale: 0.56, rotate: 4 }),
        renderWaxEnvelope({ x: 325, y: 178, scale: 0.56, rotate: -4 }),
        renderWaxEnvelope({ x: 428, y: 170, scale: 0.56, rotate: 8 }),
      ])
    : '';

  // 5. Twin grey filing cabinets
  const cabinets = svgEl('g', { 'data-part': 'filing-cabinets' }, [
    renderFilingCabinet(18, floorY - 216),
    renderFilingCabinet(width - 106, floorY - 216),
  ]);

  // 6. National flag on wall flagpole
  const wallFlag = renderWallFlagpole(flagCode, {
    x: 54,
    y: 416,
    poleLength: 116,
    flagWidth: 56,
    flagHeight: 37,
    angle: 28,
  });

  return svgEl(
    'g',
    { 'data-backdrop': 'war_room_office' },
    [...wallParts, ...floorParts, chalkboard, envelopesGroup, cabinets, wallFlag]
  );
}

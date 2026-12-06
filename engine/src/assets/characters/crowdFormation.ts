import { TOKENS } from '../../theme/tokens';
import { round2, svgEl, svgTransform } from '../../engine/svgUtils';
import type { HelmetStyle } from '../../engine/schema';
import type { CharacterRenderOptions } from './types';

function renderMiniFormationSoldier(
  x: number,
  y: number,
  scale: number,
  uniformColor: string,
  helmetStyle: HelmetStyle
): string {
  const { inkOutline, skinPeach } = TOKENS.colors;

  const helmetEl =
    helmetStyle === 'none'
      ? ''
      : helmetStyle === 'brodie'
      ? svgEl('path', {
          d: 'M -13 -48 Q 0 -54, 13 -48 Q 0 -45, -13 -48 Z M -8 -49 C -8 -57, 8 -57, 8 -49 Z',
          fill: uniformColor,
          stroke: inkOutline,
          'stroke-width': 1.8,
        })
      : helmetStyle === 'stahlhelm'
      ? svgEl('path', {
          d: 'M -11 -44 L -8 -54 C -7 -58, 7 -58, 8 -54 L 11 -44 Z',
          fill: TOKENS.colors.cabinetDark,
          stroke: inkOutline,
          'stroke-width': 1.8,
        })
      : svgEl('path', {
          d: 'M -10 -47 C -10 -57, 10 -57, 10 -47 Z',
          fill: uniformColor,
          stroke: inkOutline,
          'stroke-width': 1.8,
        });

  return svgEl(
    'g',
    { transform: svgTransform({ x, y, scale }) },
    [
      // Ground shadow
      svgEl('ellipse', {
        cx: 0,
        cy: 1,
        rx: 10,
        ry: 3,
        fill: '#000000',
        opacity: 0.22,
      }),
      // Legs
      svgEl('rect', {
        x: -6,
        y: -14,
        width: 4.5,
        height: 14,
        fill: uniformColor,
        stroke: inkOutline,
        'stroke-width': 1.6,
      }),
      svgEl('rect', {
        x: 1.5,
        y: -14,
        width: 4.5,
        height: 14,
        fill: uniformColor,
        stroke: inkOutline,
        'stroke-width': 1.6,
      }),
      // Rectangular shaded torso
      svgEl('rect', {
        x: -9,
        y: -36,
        width: 18,
        height: 23,
        rx: 2.5,
        fill: uniformColor,
        stroke: inkOutline,
        'stroke-width': 1.9,
      }),
      svgEl('rect', {
        x: 4,
        y: -36,
        width: 5,
        height: 23,
        rx: 1.5,
        fill: '#000000',
        opacity: 0.14,
      }),
      // Head
      svgEl('circle', {
        cx: 0,
        cy: -44,
        r: 8.5,
        fill: skinPeach,
        stroke: inkOutline,
        'stroke-width': 1.9,
      }),
      svgEl('circle', { cx: -3, cy: -45, r: 1.2, fill: inkOutline }),
      svgEl('circle', { cx: 3, cy: -45, r: 1.2, fill: inkOutline }),
      helmetEl,
    ]
  );
}

/**
 * Renders a perspective military formation (`'crowd_formation'`) for troop-count infographics
 * (e.g., comparing 28,000 vs 40,000 soldiers), with an optional tiny scale-comparison soldier
 * offset cleanly with its own ground shadow.
 */
export function renderCrowdFormation(options: CharacterRenderOptions): string {
  const {
    uniformColor = TOKENS.colors.polishKhaki,
    helmetStyle = 'polish_wz31',
    comparisonSoldier = false,
    squadCount = 20,
  } = options;

  const rows = squadCount >= 24 ? 4 : 3;
  const cols = squadCount >= 24 ? 6 : 5;
  const figures: string[] = [];

  // Render back-to-front so front rows cleanly overlap rear rows
  for (let row = rows - 1; row >= 0; row--) {
    const depthT = row / Math.max(1, rows - 1); // 0 = front, 1 = back
    const rowScale = round2(0.95 - depthT * 0.38);
    const rowY = round2(-depthT * 92);
    const colSpacing = round2(44 * (1 - depthT * 0.25));
    const staggerX = row % 2 === 1 ? round2(colSpacing * 0.35) : 0;

    for (let col = 0; col < cols; col++) {
      const colOffset = (col - (cols - 1) / 2) * colSpacing + staggerX;
      figures.push(
        renderMiniFormationSoldier(
          round2(colOffset),
          rowY,
          rowScale,
          uniformColor,
          helmetStyle
        )
      );
    }
  }

  // Tiny scale-comparison soldier offset to the right with distinct ground shadow
  if (comparisonSoldier) {
    figures.push(
      svgEl(
        'g',
        { 'data-part': 'comparison-soldier' },
        [
          renderMiniFormationSoldier(
            152,
            18,
            0.52,
            uniformColor,
            helmetStyle
          ),
        ]
      )
    );
  }

  return svgEl(
    'g',
    {
      'data-character': 'crowd_formation',
      'data-comparison-soldier': comparisonSoldier ? 'true' : 'false',
    },
    figures
  );
}

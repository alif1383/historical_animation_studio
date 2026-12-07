import { TOKENS } from '../../theme/tokens';
import {
  escapeXml,
  inkPath,
  inkStrokeAttrs,
  round2,
  svgEl,
} from '../../engine/svgUtils';
import { renderFlag } from '../flags';
import type { BackdropRenderOptions } from './types';

function renderFlatCloud(cx: number, cy: number, scale = 1): string {
  const { pureWhite } = TOKENS.colors;
  const s = scale;
  const x = (dx: number) => round2(cx + dx * s);
  const y = (dy: number) => round2(cy + dy * s);
  const d = [
    `M ${x(-42)} ${y(10)}`,
    `L ${x(42)} ${y(10)}`,
    `C ${x(52)} ${y(10)}, ${x(54)} ${y(-4)}, ${x(40)} ${y(-6)}`,
    `C ${x(38)} ${y(-22)}, ${x(16)} ${y(-26)}, ${x(6)} ${y(-16)}`,
    `C ${x(-2)} ${y(-30)}, ${x(-28)} ${y(-24)}, ${x(-30)} ${y(-8)}`,
    `C ${x(-46)} ${y(-6)}, ${x(-48)} ${y(10)}, ${x(-42)} ${y(10)} Z`,
  ].join(' ');
  return svgEl('path', {
    d,
    fill: pureWhite,
    opacity: 0.88,
    stroke: '#CBD5E1',
    'stroke-width': 1.5,
  });
}

function renderArtilleryPlume(cx: number, cy: number, scale = 1): string {
  const s = scale;
  return svgEl('g', { 'data-part': 'artillery-plume' }, [
    svgEl('ellipse', {
      cx: round2(cx),
      cy: round2(cy + 14 * s),
      rx: round2(12 * s),
      ry: round2(16 * s),
      fill: '#64748B',
      opacity: 0.42,
    }),
    svgEl('ellipse', {
      cx: round2(cx + 6 * s),
      cy: round2(cy - 4 * s),
      rx: round2(18 * s),
      ry: round2(15 * s),
      fill: '#94A3B8',
      opacity: 0.48,
    }),
    svgEl('ellipse', {
      cx: round2(cx + 14 * s),
      cy: round2(cy - 22 * s),
      rx: round2(22 * s),
      ry: round2(14 * s),
      fill: '#CBD5E1',
      opacity: 0.4,
    }),
  ]);
}

/**
 * Renders the 540x960 outdoor `'battlefield'` backdrop in crisp MapLore / OverSimplified flat vector style:
 * - Sky: daylight (`#8AB6D6`, default) with flat clouds, or moody dusk/night (`#1D2B44`) with crescent moon & stars when `showMoon: true`
 * - Rolling distant hill ridges (`y ~ 460-560`) with distant cannon/artillery smoke plumes
 * - Open meadow terrain (`y ~ 540-960`, `secondaryColor ?? '#6D8C4F'`), sunlit mid-field strip, compacted dirt battleground band (`y ~ 630-820`, `#A48D67`), fence posts & rocky ridge clumps
 * - Optional fluttering flagpole (`wallFlagCode`) and battlefield signpost (`wallLabel`)
 */
export function renderBattlefield(
  options: Partial<BackdropRenderOptions> = {}
): string {
  const width = options.width ?? TOKENS.canvas.width;
  const height = options.height ?? TOKENS.canvas.height;
  const isNight = options.showMoon === true;
  const skyColor = options.primaryColor ?? (isNight ? '#1D2B44' : '#8AB6D6');
  const grassColor = options.secondaryColor ?? '#6D8C4F';

  const {
    inkOutline,
    moonCream,
    pureWhite,
    woodPlank,
    woodDark,
    statYellow,
  } = TOKENS.colors;

  const horizonY = round2(height * 0.56); // ~538
  const roadTopY = round2(height * 0.656); // ~630
  const roadBotY = round2(height * 0.854); // ~820

  // 1. Sky + Clouds or Moon & Stars
  const skyChildren: string[] = [
    svgEl('rect', {
      x: 0,
      y: 0,
      width,
      height: horizonY + 30,
      fill: skyColor,
    }),
    svgEl('rect', {
      x: 0,
      y: round2(horizonY - 95),
      width,
      height: 125,
      fill: pureWhite,
      opacity: isNight ? 0.06 : 0.16,
    }),
  ];

  if (isNight) {
    const stars: Array<[number, number, number]> = [
      [68, 92, 1.8],
      [142, 148, 1.4],
      [215, 76, 2.0],
      [304, 128, 1.5],
      [352, 64, 1.7],
      [476, 114, 1.6],
      [112, 232, 1.3],
      [272, 206, 1.5],
    ];
    for (const [sx, sy, sr] of stars) {
      skyChildren.push(
        svgEl('circle', {
          cx: sx,
          cy: sy,
          r: sr,
          fill: pureWhite,
          opacity: 0.8,
        })
      );
    }
    skyChildren.push(
      svgEl('circle', { cx: 432, cy: 172, r: 22, fill: moonCream }),
      svgEl('circle', { cx: 441, cy: 166, r: 18, fill: skyColor })
    );
  } else {
    skyChildren.push(
      renderFlatCloud(112, 168, 0.95),
      renderFlatCloud(392, 138, 1.08),
      renderFlatCloud(258, 234, 0.78)
    );
  }

  // 2. Distant rolling hills & artillery smoke plumes (`y ~ 460-560`)
  const hills = svgEl('g', { 'data-part': 'horizon-hills' }, [
    renderArtilleryPlume(128, 466, 0.95),
    renderArtilleryPlume(418, 456, 1.1),
    inkPath(
      `M 0 ${horizonY} L 0 492 Q 95 456, 198 486 Q 312 458, 424 482 Q 486 468, ${width} 488 L ${width} ${horizonY} Z`,
      isNight ? '#334155' : '#5E7858',
      { strokeWidth: 2 }
    ),
    inkPath(
      `M 0 ${horizonY + 28} L 0 518 Q 130 494, 256 516 Q 388 490, ${width} 514 L ${width} ${
        horizonY + 28
      } Z`,
      isNight ? '#3F5243' : '#587442',
      { strokeWidth: 2 }
    ),
  ]);

  // 3. Open ground meadow + sunlit mid-field strip + compacted dirt battleground road
  const terrain = svgEl('g', { 'data-part': 'battlefield-terrain' }, [
    // Base field grass (`y ~ 540-960`)
    svgEl('rect', {
      x: 0,
      y: horizonY,
      width,
      height: height - horizonY,
      fill: grassColor,
    }),
    // Lighter sunlit mid-field strip
    svgEl('rect', {
      x: 0,
      y: round2(horizonY + 18),
      width,
      height: 76,
      fill: '#7E9F5C',
      opacity: isNight ? 0.22 : 0.6,
    }),
    // Compacted dirt battleground / road band (`y ~ 630-820`)
    inkPath(
      `M 0 ${roadTopY} Q 140 ${roadTopY - 10}, 275 ${roadTopY + 4} Q 410 ${
        roadTopY + 14
      }, ${width} ${roadTopY - 4} L ${width} ${roadBotY} Q 390 ${
        roadBotY + 10
      }, 240 ${roadBotY - 6} Q 110 ${roadBotY - 14}, 0 ${roadBotY + 6} Z`,
      '#A48D67',
      { strokeWidth: 2.2 }
    ),
    // Subtle dirt ruts / ground texture lines (clean flat vector strokes)
    svgEl('path', {
      d: `M 42 ${roadTopY + 58} Q 145 ${roadTopY + 50}, 238 ${
        roadTopY + 60
      } M 298 ${roadTopY + 112} Q 395 ${roadTopY + 122}, 494 ${roadTopY + 108}`,
      fill: 'none',
      stroke: '#8A7350',
      'stroke-width': 2.5,
      'stroke-linecap': 'round',
      opacity: 0.65,
    }),
  ]);

  // 4. Midground ridge fence posts & rocky silhouette clumps (`y ~ 544-572`)
  const fencePosts: string[] = [
    svgEl('line', {
      x1: 18,
      y1: horizonY + 12,
      x2: 196,
      y2: horizonY + 14,
      stroke: woodPlank,
      'stroke-width': 4,
    }),
    svgEl('line', {
      x1: 18,
      y1: horizonY + 24,
      x2: 196,
      y2: horizonY + 26,
      stroke: woodPlank,
      'stroke-width': 3.5,
    }),
  ];
  for (const fx of [26, 76, 126, 176]) {
    fencePosts.push(
      svgEl('rect', {
        x: fx,
        y: horizonY + 2,
        width: 8,
        height: 32,
        rx: 1.5,
        fill: woodDark,
        ...inkStrokeAttrs({ strokeWidth: 1.8 }),
      })
    );
  }

  const rocks = svgEl('g', { 'data-part': 'ridge-rocks' }, [
    inkPath(
      `M 254 ${horizonY + 34} L 266 ${horizonY + 18} L 284 ${
        horizonY + 20
      } L 296 ${horizonY + 34} Z`,
      '#64748B',
      { strokeWidth: 2 }
    ),
    inkPath(
      `M 288 ${horizonY + 36} L 298 ${horizonY + 25} L 314 ${
        horizonY + 27
      } L 320 ${horizonY + 36} Z`,
      '#475569',
      { strokeWidth: 1.8 }
    ),
    inkPath(
      `M 472 ${horizonY + 32} L 488 ${horizonY + 14} L 510 ${
        horizonY + 18
      } L 522 ${horizonY + 32} Z`,
      '#64748B',
      { strokeWidth: 2 }
    ),
  ]);

  // 5. Optional tall flagpole on left/rear ridge
  const ridgeFlag = options.wallFlagCode
    ? svgEl('g', { 'data-part': 'battlefield-flagpole' }, [
        svgEl('rect', {
          x: 74,
          y: horizonY - 122,
          width: 6,
          height: 146,
          rx: 2,
          fill: woodDark,
          ...inkStrokeAttrs({ strokeWidth: 2 }),
        }),
        renderFlag(options.wallFlagCode, {
          x: 80,
          y: horizonY - 116,
          width: 58,
          height: 38,
          borderWidth: 2,
          rx: 1.5,
        }),
        svgEl('circle', {
          cx: 77,
          cy: horizonY - 125,
          r: 5,
          fill: statYellow,
          ...inkStrokeAttrs({ strokeWidth: 1.8 }),
        }),
      ])
    : '';

  // 6. Optional weathered wooden battlefield signpost on midground ridge
  const signpost = options.wallLabel
    ? svgEl('g', { 'data-part': 'battlefield-signpost' }, [
        svgEl('rect', {
          x: 410,
          y: horizonY - 46,
          width: 9,
          height: 76,
          rx: 1.5,
          fill: woodDark,
          ...inkStrokeAttrs({ strokeWidth: 2 }),
        }),
        svgEl('rect', {
          x: 342,
          y: horizonY - 48,
          width: 144,
          height: 32,
          rx: 3,
          fill: woodPlank,
          ...inkStrokeAttrs({ strokeWidth: 2.2 }),
        }),
        svgEl(
          'text',
          {
            x: 414,
            y: horizonY - 26,
            'text-anchor': 'middle',
            'font-family': TOKENS.typography.fontFamilyDisplay,
            'font-size': 15,
            'font-weight': '900',
            'letter-spacing': '0.8',
            fill: TOKENS.colors.envelopeCream,
            stroke: inkOutline,
            'stroke-width': 2.8,
            'paint-order': 'stroke fill',
          },
          escapeXml(options.wallLabel.toUpperCase())
        ),
      ])
    : '';

  return svgEl(
    'g',
    { 'data-backdrop': 'battlefield' },
    [
      svgEl('g', { 'data-part': 'sky' }, skyChildren),
      hills,
      terrain,
      svgEl('g', { 'data-part': 'ridge-fence' }, fencePosts),
      rocks,
      ridgeFlag,
      signpost,
    ]
  );
}

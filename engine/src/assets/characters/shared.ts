import { TOKENS, svgUrl } from '../../theme/tokens';
import { isBlinkFrame, oscillate } from '../../engine/clock';
import {
  escapeXml,
  inkPath,
  inkStrokeAttrs,
  round2,
  svgEl,
  svgTransform,
} from '../../engine/svgUtils';
import type {
  AnnotationNode,
  CharacterExpression,
  CharacterState,
  HelmetStyle,
} from '../../engine/schema';
import { renderFlag } from '../flags';
import type { SpeechBubbleOptions } from './types';

let headGradCounter = 0;

/**
 * Resolves a stepped 8 FPS mouth index even if callers only pass 30 FPS `frameIndex`.
 */
export function resolveMouthFrameIndex(
  mouthFrameIndex?: number,
  frameIndex = 0,
  fps: number = TOKENS.timing.fps
): number {
  if (typeof mouthFrameIndex === 'number' && Number.isFinite(mouthFrameIndex)) {
    return Math.max(0, Math.floor(mouthFrameIndex));
  }
  const safeFps = fps > 0 ? fps : TOKENS.timing.fps;
  return Math.max(
    0,
    Math.floor((frameIndex / safeFps) * TOKENS.timing.mouthFps)
  );
}

export interface TorsoOptions {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  color: string;
  rx?: number;
  belt?: boolean;
  beltColor?: string;
  buttons?: boolean;
  shoulderFlagCode?: string;
  lapelFlagCode?: string;
  tieColor?: string;
  sashColor?: string;
  medals?: boolean;
  extraChildren?: string[];
}

/**
 * Renders a clean OverSimplified / MapLore rectangular shaded torso with crisp `#1C1B18` outline.
 * Origin `(x, y)` is the bottom-center waist of the torso.
 */
export function renderOverSimplifiedTorso(opts: TorsoOptions): string {
  const {
    x = 0,
    y = 0,
    width = 36,
    height = 46,
    color,
    rx = 5,
    belt = false,
    beltColor = '#3A2B1D',
    buttons = false,
    shoulderFlagCode,
    lapelFlagCode,
    tieColor,
    sashColor,
    medals = false,
    extraChildren = [],
  } = opts;

  const { inkOutline, pureWhite, statYellow } = TOKENS.colors;
  const halfW = round2(width / 2);
  const topY = round2(-height);
  const shadeW = round2(width * 0.28);

  const parts: string[] = [
    // Base torso fill
    svgEl('rect', {
      x: -halfW,
      y: topY,
      width,
      height,
      rx,
      fill: color,
    }),
    // Right-side flat vector shading panel
    svgEl('rect', {
      x: round2(halfW - shadeW),
      y: topY,
      width: shadeW,
      height,
      rx: Math.min(rx, 4),
      fill: '#000000',
      opacity: 0.14,
    }),
    // Subtle top-left highlight strip
    svgEl('rect', {
      x: round2(-halfW + 3),
      y: round2(topY + 3),
      width: 4,
      height: round2(height - 6),
      rx: 2,
      fill: pureWhite,
      opacity: 0.12,
    }),
  ];

  // Suit / uniform collar & tie
  if (tieColor) {
    parts.push(
      svgEl('polygon', {
        points: `-8,${topY} 8,${topY} 0,${round2(topY + 14)}`,
        fill: pureWhite,
        stroke: inkOutline,
        'stroke-width': 1.4,
        'stroke-linejoin': 'round',
      }),
      svgEl('polygon', {
        points: `-3,${round2(topY + 3)} 3,${round2(topY + 3)} 4,${round2(
          topY + 26
        )} 0,${round2(topY + 31)} -4,${round2(topY + 26)}`,
        fill: tieColor,
        stroke: inkOutline,
        'stroke-width': 1.3,
        'stroke-linejoin': 'round',
      })
    );
  }

  // Ceremonial diagonal sash (for historicalLeader)
  if (sashColor) {
    parts.push(
      svgEl('polygon', {
        points: `${round2(-halfW + 2)},${round2(topY + 4)} ${round2(
          -halfW + 10
        )},${round2(topY + 2)} ${round2(halfW - 2)},${round2(
          -6
        )} ${round2(halfW - 10)},${round2(-2)}`,
        fill: sashColor,
        stroke: inkOutline,
        'stroke-width': 1.5,
        'stroke-linejoin': 'round',
      })
    );
  }

  // Brass buttons
  if (buttons) {
    for (let i = 0; i < 3; i++) {
      parts.push(
        svgEl('circle', {
          cx: 0,
          cy: round2(topY + 14 + i * 10),
          r: 2.1,
          fill: statYellow,
          stroke: inkOutline,
          'stroke-width': 1.1,
        })
      );
    }
  }

  // Medal ribbon rack
  if (medals) {
    parts.push(
      svgEl('rect', {
        x: round2(-halfW + 6),
        y: round2(topY + 11),
        width: 11,
        height: 4.5,
        rx: 1,
        fill: TOKENS.colors.stampRed,
        stroke: inkOutline,
        'stroke-width': 1,
      }),
      svgEl('circle', {
        cx: round2(-halfW + 11.5),
        cy: round2(topY + 19),
        r: 3.2,
        fill: statYellow,
        stroke: inkOutline,
        'stroke-width': 1,
      })
    );
  }

  // Waist belt + brass buckle
  if (belt) {
    parts.push(
      svgEl('rect', {
        x: -halfW,
        y: -11,
        width,
        height: 6,
        fill: beltColor,
        stroke: inkOutline,
        'stroke-width': 1.5,
      }),
      svgEl('rect', {
        x: -4,
        y: -11.5,
        width: 8,
        height: 7,
        rx: 1,
        fill: statYellow,
        stroke: inkOutline,
        'stroke-width': 1.3,
      })
    );
  }

  // Shoulder shield flag patch
  if (shoulderFlagCode) {
    parts.push(
      renderFlag(shoulderFlagCode, {
        x: round2(-halfW + 2.5),
        y: round2(topY + 5),
        width: 11,
        height: 9,
        shape: 'shield',
        borderWidth: 1.1,
      })
    );
  }

  // Circular lapel flag pin
  if (lapelFlagCode) {
    parts.push(
      renderFlag(lapelFlagCode, {
        x: round2(halfW - 14),
        y: round2(topY + 10),
        width: 10,
        height: 10,
        shape: 'circle',
        borderWidth: 1.1,
      })
    );
  }

  parts.push(...extraChildren);

  // Crisp outer ink outline on top
  parts.push(
    svgEl('rect', {
      x: -halfW,
      y: topY,
      width,
      height,
      rx,
      fill: 'none',
      ...inkStrokeAttrs({ strokeWidth: TOKENS.strokes.outlineHeavy }),
    })
  );

  return svgEl(
    'g',
    {
      'data-part': 'torso',
      transform: x !== 0 || y !== 0 ? svgTransform({ x, y }) : undefined,
    },
    parts
  );
}

export interface HeadOptions {
  cx?: number;
  cy?: number;
  radius?: number;
  expression?: CharacterExpression;
  isSpeaking?: boolean;
  mouthFrameIndex?: number;
  frameIndex?: number;
  fps?: number;
  hairStyle?: 'side_part' | 'slick' | 'bald' | 'short';
  hairColor?: string;
  glasses?: boolean;
  mustache?: boolean;
  helmetStyle?: HelmetStyle;
  flagCode?: string;
  helmetColor?: string;
}

/**
 * Renders the iconic OverSimplified circular peach-gradient head with:
 * - crisp `#1C1B18` outline
 * - periodic blinking eyes + 7 expressions (`neutral`, `angry`, `worried`, `determined`, `shocked`, `smug`, `sad`)
 * - stepped 8 FPS speaking mouth (`isSpeaking` + `mouthFrameIndex`)
 * - optional hair, round glasses, mustache, and historical headgear/helmet with optional nation flag badge.
 */
export function renderOverSimplifiedHead(opts: HeadOptions = {}): string {
  const {
    cx = 0,
    cy = -66,
    radius = 22,
    expression = 'neutral',
    isSpeaking = false,
    mouthFrameIndex = 0,
    frameIndex = 0,
    fps = TOKENS.timing.fps,
    hairStyle = 'short',
    hairColor = TOKENS.colors.hairDark,
    glasses = false,
    mustache = false,
    helmetStyle = 'none',
    flagCode,
    helmetColor,
  } = opts;

  const {
    inkOutline,
    skinPeach,
    skinShadow,
    pureWhite,
    stampRed,
    statYellow,
    cabinetDark,
  } = TOKENS.colors;

  const gradId = `peach-head-grad-${++headGradCounter}`;
  const blink =
    expression !== 'shocked' && isBlinkFrame(frameIndex, fps, 3.4, 0.12, 3);

  const defs = svgEl('defs', {}, [
    svgEl(
      'radialGradient',
      { id: gradId, cx: '38%', cy: '32%', r: '68%' },
      [
        svgEl('stop', { offset: '0%', 'stop-color': skinPeach }),
        svgEl('stop', { offset: '75%', 'stop-color': skinPeach }),
        svgEl('stop', { offset: '100%', 'stop-color': skinShadow }),
      ]
    ),
  ]);

  const headCircle = svgEl('circle', {
    cx,
    cy,
    r: radius,
    fill: svgUrl(gradId),
    ...inkStrokeAttrs({ strokeWidth: TOKENS.strokes.outlineHeavy }),
  });

  // Eyes
  const eyeY = round2(cy - 3);
  const leftEyeX = round2(cx - 7.5);
  const rightEyeX = round2(cx + 7.5);
  const eyeRadius = expression === 'shocked' ? 3.4 : 2.6;

  const eyes = blink
    ? [
        svgEl('path', {
          d: `M ${leftEyeX - 3.5} ${eyeY} Q ${leftEyeX} ${eyeY + 2.5}, ${
            leftEyeX + 3.5
          } ${eyeY}`,
          fill: 'none',
          ...inkStrokeAttrs({ strokeWidth: 2 }),
        }),
        svgEl('path', {
          d: `M ${rightEyeX - 3.5} ${eyeY} Q ${rightEyeX} ${eyeY + 2.5}, ${
            rightEyeX + 3.5
          } ${eyeY}`,
          fill: 'none',
          ...inkStrokeAttrs({ strokeWidth: 2 }),
        }),
      ]
    : expression === 'shocked'
    ? [
        svgEl('circle', {
          cx: leftEyeX,
          cy: eyeY,
          r: 4.5,
          fill: pureWhite,
          stroke: inkOutline,
          'stroke-width': 1.5,
        }),
        svgEl('circle', {
          cx: leftEyeX,
          cy: eyeY,
          r: 1.8,
          fill: inkOutline,
        }),
        svgEl('circle', {
          cx: rightEyeX,
          cy: eyeY,
          r: 4.5,
          fill: pureWhite,
          stroke: inkOutline,
          'stroke-width': 1.5,
        }),
        svgEl('circle', {
          cx: rightEyeX,
          cy: eyeY,
          r: 1.8,
          fill: inkOutline,
        }),
      ]
    : [
        svgEl('circle', { cx: leftEyeX, cy: eyeY, r: eyeRadius, fill: inkOutline }),
        svgEl('circle', { cx: rightEyeX, cy: eyeY, r: eyeRadius, fill: inkOutline }),
      ];

  // Expressive eyebrows
  const browY = round2(eyeY - 6.5);
  const brows: string[] = [];
  switch (expression) {
    case 'angry':
      brows.push(
        svgEl('path', {
          d: `M ${leftEyeX - 4} ${browY - 2} L ${leftEyeX + 4} ${browY + 2}`,
          fill: 'none',
          ...inkStrokeAttrs({ strokeWidth: 2.4 }),
        }),
        svgEl('path', {
          d: `M ${rightEyeX - 4} ${browY + 2} L ${rightEyeX + 4} ${browY - 2}`,
          fill: 'none',
          ...inkStrokeAttrs({ strokeWidth: 2.4 }),
        })
      );
      break;
    case 'determined':
      brows.push(
        svgEl('path', {
          d: `M ${leftEyeX - 4} ${browY - 0.5} L ${leftEyeX + 4} ${browY + 1.5}`,
          fill: 'none',
          ...inkStrokeAttrs({ strokeWidth: 2.3 }),
        }),
        svgEl('path', {
          d: `M ${rightEyeX - 4} ${browY + 1.5} L ${rightEyeX + 4} ${browY - 0.5}`,
          fill: 'none',
          ...inkStrokeAttrs({ strokeWidth: 2.3 }),
        })
      );
      break;
    case 'worried':
    case 'sad':
      brows.push(
        svgEl('path', {
          d: `M ${leftEyeX - 4} ${browY + 2} L ${leftEyeX + 4} ${browY - 1.5}`,
          fill: 'none',
          ...inkStrokeAttrs({ strokeWidth: 2.1 }),
        }),
        svgEl('path', {
          d: `M ${rightEyeX - 4} ${browY - 1.5} L ${rightEyeX + 4} ${browY + 2}`,
          fill: 'none',
          ...inkStrokeAttrs({ strokeWidth: 2.1 }),
        })
      );
      break;
    case 'shocked':
      brows.push(
        svgEl('path', {
          d: `M ${leftEyeX - 4} ${browY - 3} Q ${leftEyeX} ${browY - 6}, ${
            leftEyeX + 4
          } ${browY - 3}`,
          fill: 'none',
          ...inkStrokeAttrs({ strokeWidth: 2 }),
        }),
        svgEl('path', {
          d: `M ${rightEyeX - 4} ${browY - 3} Q ${rightEyeX} ${browY - 6}, ${
            rightEyeX + 4
          } ${browY - 3}`,
          fill: 'none',
          ...inkStrokeAttrs({ strokeWidth: 2 }),
        })
      );
      break;
    case 'smug':
      brows.push(
        svgEl('path', {
          d: `M ${leftEyeX - 4} ${browY + 1} L ${leftEyeX + 4} ${browY + 1}`,
          fill: 'none',
          ...inkStrokeAttrs({ strokeWidth: 2 }),
        }),
        svgEl('path', {
          d: `M ${rightEyeX - 4} ${browY - 1} Q ${rightEyeX} ${browY - 4}, ${
            rightEyeX + 4
          } ${browY - 1}`,
          fill: 'none',
          ...inkStrokeAttrs({ strokeWidth: 2 }),
        })
      );
      break;
    default:
      break;
  }

  // Round spectacles (e.g. British War Room officer)
  const glassesGroup = glasses
    ? svgEl('g', { 'data-part': 'glasses' }, [
        svgEl('circle', {
          cx: leftEyeX,
          cy: eyeY,
          r: 6.4,
          fill: 'none',
          stroke: inkOutline,
          'stroke-width': 1.8,
        }),
        svgEl('circle', {
          cx: rightEyeX,
          cy: eyeY,
          r: 6.4,
          fill: 'none',
          stroke: inkOutline,
          'stroke-width': 1.8,
        }),
        svgEl('line', {
          x1: round2(leftEyeX + 6.4),
          y1: eyeY,
          x2: round2(rightEyeX - 6.4),
          y2: eyeY,
          stroke: inkOutline,
          'stroke-width': 1.8,
        }),
        svgEl('line', {
          x1: round2(cx - radius),
          y1: round2(eyeY - 1),
          x2: round2(leftEyeX - 6.4),
          y2: eyeY,
          stroke: inkOutline,
          'stroke-width': 1.5,
        }),
        svgEl('line', {
          x1: round2(rightEyeX + 6.4),
          y1: eyeY,
          x2: round2(cx + radius),
          y2: round2(eyeY - 1),
          stroke: inkOutline,
          'stroke-width': 1.5,
        }),
      ])
    : '';

  // Stepped 8 FPS mouth
  const mouthY = round2(cy + 8.5);
  const mouthPhase = mouthFrameIndex % 4;
  let mouthEl = '';

  if (isSpeaking) {
    if (mouthPhase === 0) {
      mouthEl = svgEl('line', {
        x1: round2(cx - 5),
        y1: mouthY,
        x2: round2(cx + 5),
        y2: mouthY,
        ...inkStrokeAttrs({ strokeWidth: 2.2 }),
      });
    } else if (mouthPhase === 1) {
      mouthEl = svgEl('ellipse', {
        cx,
        cy: mouthY,
        rx: 4.2,
        ry: 2.8,
        fill: '#4A1818',
        stroke: inkOutline,
        'stroke-width': 1.8,
      });
    } else if (mouthPhase === 2) {
      mouthEl = svgEl('g', {}, [
        svgEl('path', {
          d: `M ${cx - 6.5} ${mouthY - 2} L ${cx + 6.5} ${mouthY - 2} Q ${
            cx + 6.5
          } ${mouthY + 6.5}, ${cx} ${mouthY + 6.5} Q ${cx - 6.5} ${
            mouthY + 6.5
          }, ${cx - 6.5} ${mouthY - 2} Z`,
          fill: '#4A1818',
          stroke: inkOutline,
          'stroke-width': 1.8,
          'stroke-linejoin': 'round',
        }),
        svgEl('path', {
          d: `M ${cx - 3.5} ${mouthY + 4.5} Q ${cx} ${mouthY + 1.5}, ${
            cx + 3.5
          } ${mouthY + 4.5}`,
          fill: '#D96B70',
        }),
      ]);
    } else {
      mouthEl = svgEl('ellipse', {
        cx,
        cy: round2(mouthY + 0.5),
        rx: 5.2,
        ry: 4,
        fill: '#4A1818',
        stroke: inkOutline,
        'stroke-width': 1.8,
      });
    }
  } else {
    switch (expression) {
      case 'angry':
      case 'sad':
        mouthEl = svgEl('path', {
          d: `M ${cx - 5.5} ${mouthY + 2} Q ${cx} ${mouthY - 2.5}, ${
            cx + 5.5
          } ${mouthY + 2}`,
          fill: 'none',
          ...inkStrokeAttrs({ strokeWidth: 2.2 }),
        });
        break;
      case 'worried':
        mouthEl = svgEl('path', {
          d: `M ${cx - 5.5} ${mouthY + 1} Q ${cx - 2} ${mouthY - 1.5}, ${cx} ${
            mouthY + 1
          } Q ${cx + 2} ${mouthY + 3}, ${cx + 5.5} ${mouthY + 0.5}`,
          fill: 'none',
          ...inkStrokeAttrs({ strokeWidth: 2 }),
        });
        break;
      case 'shocked':
        mouthEl = svgEl('ellipse', {
          cx,
          cy: round2(mouthY + 1),
          rx: 4.5,
          ry: 5.5,
          fill: '#4A1818',
          stroke: inkOutline,
          'stroke-width': 2,
        });
        break;
      case 'smug':
        mouthEl = svgEl('path', {
          d: `M ${cx - 5} ${mouthY + 1} Q ${cx + 2} ${mouthY + 2}, ${
            cx + 6
          } ${mouthY - 2.5}`,
          fill: 'none',
          ...inkStrokeAttrs({ strokeWidth: 2.2 }),
        });
        break;
      case 'determined':
        mouthEl = svgEl('line', {
          x1: round2(cx - 5.5),
          y1: mouthY,
          x2: round2(cx + 5.5),
          y2: mouthY,
          ...inkStrokeAttrs({ strokeWidth: 2.4 }),
        });
        break;
      default:
        mouthEl = svgEl('path', {
          d: `M ${cx - 4.5} ${mouthY - 0.5} Q ${cx} ${mouthY + 2}, ${
            cx + 4.5
          } ${mouthY - 0.5}`,
          fill: 'none',
          ...inkStrokeAttrs({ strokeWidth: 2 }),
        });
        break;
    }
  }

  // Mustache
  const mustacheEl = mustache
    ? svgEl('path', {
        d: `M ${cx - 10} ${mouthY - 2} Q ${cx - 5} ${mouthY - 6}, ${cx} ${
          mouthY - 3
        } Q ${cx + 5} ${mouthY - 6}, ${cx + 10} ${mouthY - 2} Q ${cx + 5} ${
          mouthY - 0.5
        }, ${cx} ${mouthY - 2} Q ${cx - 5} ${mouthY - 0.5}, ${cx - 10} ${
          mouthY - 2
        } Z`,
        fill: hairColor,
        stroke: inkOutline,
        'stroke-width': 1.2,
        'stroke-linejoin': 'round',
      })
    : '';

  // Hair (rendered when no full-coverage helmet, or peeking under peaked cap)
  let hairEl = '';
  if (helmetStyle === 'none' || helmetStyle === 'peaked_cap') {
    if (hairStyle === 'side_part') {
      hairEl = inkPath(
        `M ${cx - radius + 1} ${cy - 6} C ${cx - radius} ${
          cy - radius - 8
        }, ${cx + radius} ${cy - radius - 8}, ${cx + radius - 1} ${
          cy - 6
        } Q ${cx + 8} ${cy - 14}, ${cx - 6} ${cy - 11} Q ${cx - 14} ${
          cy - 14
        }, ${cx - radius + 1} ${cy - 6} Z`,
        hairColor,
        { strokeWidth: 2.2 }
      );
    } else if (hairStyle === 'slick') {
      hairEl = inkPath(
        `M ${cx - radius + 2} ${cy - 9} C ${cx - radius + 4} ${
          cy - radius - 5
        }, ${cx + radius - 4} ${cy - radius - 5}, ${cx + radius - 2} ${
          cy - 9
        } Q ${cx} ${cy - 16}, ${cx - radius + 2} ${cy - 9} Z`,
        hairColor,
        { strokeWidth: 2 }
      );
    } else if (hairStyle === 'short') {
      hairEl = inkPath(
        `M ${cx - radius + 2} ${cy - 10} C ${cx - 14} ${cy - radius - 4}, ${
          cx + 14
        } ${cy - radius - 4}, ${cx + radius - 2} ${cy - 10} Q ${cx} ${
          cy - 15
        }, ${cx - radius + 2} ${cy - 10} Z`,
        hairColor,
        { strokeWidth: 2 }
      );
    }
  }

  // Headgear / Helmets
  const headgearEl = renderHeadgear(
    cx,
    cy,
    radius,
    helmetStyle,
    flagCode,
    helmetColor ?? TOKENS.colors.khakiOlive,
    { inkOutline, cabinetDark, stampRed, statYellow }
  );

  return svgEl(
    'g',
    {
      'data-part': 'head',
      'data-expression': expression,
      'data-speaking': isSpeaking ? 'true' : 'false',
      'data-mouth-frame': String(mouthPhase),
    },
    [
      defs,
      headCircle,
      ...eyes,
      ...brows,
      glassesGroup,
      mouthEl,
      mustacheEl,
      hairEl,
      headgearEl,
    ]
  );
}

function renderHeadgear(
  cx: number,
  cy: number,
  r: number,
  style: HelmetStyle,
  flagCode: string | undefined,
  baseColor: string,
  colors: {
    inkOutline: string;
    cabinetDark: string;
    stampRed: string;
    statYellow: string;
  }
): string {
  if (style === 'none') return '';

  const { inkOutline, cabinetDark, stampRed, statYellow } = colors;
  const parts: string[] = [];

  if (style === 'brodie') {
    // Classic flat-brimmed WWI/WWII Brodie saucer helmet
    parts.push(
      inkPath(
        `M ${cx - r + 4} ${cy - 10} C ${cx - r + 5} ${cy - r - 6}, ${
          cx + r - 5
        } ${cy - r - 6}, ${cx + r - 4} ${cy - 10} Z`,
        baseColor,
        { strokeWidth: 2.5 }
      ),
      inkPath(
        `M ${cx - r - 9} ${cy - 10} Q ${cx} ${cy - 15}, ${cx + r + 9} ${
          cy - 10
        } Q ${cx} ${cy - 6}, ${cx - r - 9} ${cy - 10} Z`,
        baseColor,
        { strokeWidth: 2.5 }
      )
    );
  } else if (style === 'stahlhelm') {
    // Flared German Stahlhelm coal-scuttle silhouette
    parts.push(
      inkPath(
        `M ${cx - r - 5} ${cy - 2} L ${cx - r + 1} ${cy - 13} C ${
          cx - r + 2
        } ${cy - r - 7}, ${cx + r - 2} ${cy - r - 7}, ${cx + r - 1} ${
          cy - 13
        } L ${cx + r + 5} ${cy - 2} Q ${cx + r - 2} ${cy - 5}, ${
          cx + r - 4
        } ${cy - 10} Q ${cx} ${cy - 14}, ${cx - r + 4} ${cy - 10} Q ${
          cx - r + 2
        } ${cy - 5}, ${cx - r - 5} ${cy - 2} Z`,
        cabinetDark,
        { strokeWidth: 2.6 }
      )
    );
  } else if (style === 'polish_wz31') {
    // Polish wz.31 deep dome helmet with rolled visor brim
    parts.push(
      inkPath(
        `M ${cx - r - 2} ${cy - 8} C ${cx - r - 1} ${cy - r - 8}, ${
          cx + r + 1
        } ${cy - r - 8}, ${cx + r + 2} ${cy - 8} Q ${cx} ${cy - 13}, ${
          cx - r - 2
        } ${cy - 8} Z`,
        baseColor,
        { strokeWidth: 2.6 }
      )
    );
  } else if (style === 'campaign') {
    // US Montana-peak WWI campaign hat
    parts.push(
      inkPath(
        `M ${cx - 14} ${cy - 11} L ${cx - 7} ${cy - r - 11} L ${cx} ${
          cy - r - 7
        } L ${cx + 7} ${cy - r - 11} L ${cx + 14} ${cy - 11} Z`,
        TOKENS.colors.khakiBrown,
        { strokeWidth: 2.4 }
      ),
      svgEl('rect', {
        x: round2(cx - 14),
        y: round2(cy - 14),
        width: 28,
        height: 3.2,
        fill: '#4B3621',
        stroke: inkOutline,
        'stroke-width': 1.2,
      }),
      inkPath(
        `M ${cx - r - 10} ${cy - 10} Q ${cx} ${cy - 14}, ${cx + r + 10} ${
          cy - 10
        } Q ${cx} ${cy - 7}, ${cx - r - 10} ${cy - 10} Z`,
        TOKENS.colors.khakiBrown,
        { strokeWidth: 2.4 }
      )
    );
  } else if (style === 'peaked_cap') {
    // Officer / Leader peaked visor cap
    parts.push(
      inkPath(
        `M ${cx - r - 4} ${cy - 14} L ${cx - r + 2} ${cy - r - 9} Q ${cx} ${
          cy - r - 13
        }, ${cx + r - 2} ${cy - r - 9} L ${cx + r + 4} ${cy - 14} Z`,
        baseColor,
        { strokeWidth: 2.5 }
      ),
      svgEl('rect', {
        x: round2(cx - r + 1),
        y: round2(cy - 16),
        width: round2(r * 2 - 2),
        height: 5,
        fill: inkOutline,
      }),
      inkPath(
        `M ${cx - r + 1} ${cy - 11} Q ${cx} ${cy - 6}, ${cx + r - 1} ${
          cy - 11
        } Q ${cx} ${cy - 13}, ${cx - r + 1} ${cy - 11} Z`,
        '#2B2420',
        { strokeWidth: 2 }
      )
    );
  } else if (style === 'top_hat') {
    parts.push(
      svgEl('rect', {
        x: round2(cx - 15),
        y: round2(cy - r - 18),
        width: 30,
        height: 24,
        rx: 2,
        fill: '#232220',
        ...inkStrokeAttrs({ strokeWidth: 2.4 }),
      }),
      svgEl('rect', {
        x: round2(cx - 15),
        y: round2(cy - 18),
        width: 30,
        height: 4.5,
        fill: stampRed,
        stroke: inkOutline,
        'stroke-width': 1.2,
      }),
      inkPath(
        `M ${cx - r - 7} ${cy - 13} Q ${cx} ${cy - 15}, ${cx + r + 7} ${
          cy - 13
        } Q ${cx} ${cy - 11}, ${cx - r - 7} ${cy - 13} Z`,
        '#232220',
        { strokeWidth: 2.4 }
      )
    );
  } else if (style === 'crown') {
    parts.push(
      inkPath(
        `M ${cx - 16} ${cy - 14} L ${cx - 19} ${cy - r - 8} L ${cx - 8} ${
          cy - 22
        } L ${cx} ${cy - r - 12} L ${cx + 8} ${cy - 22} L ${cx + 19} ${
          cy - r - 8
        } L ${cx + 16} ${cy - 14} Z`,
        statYellow,
        { strokeWidth: 2.4 }
      ),
      svgEl('circle', { cx: cx - 19, cy: round2(cy - r - 9), r: 2.4, fill: statYellow, stroke: inkOutline, 'stroke-width': 1.2 }),
      svgEl('circle', { cx, cy: round2(cy - r - 13), r: 2.8, fill: stampRed, stroke: inkOutline, 'stroke-width': 1.2 }),
      svgEl('circle', { cx: cx + 19, cy: round2(cy - r - 9), r: 2.4, fill: statYellow, stroke: inkOutline, 'stroke-width': 1.2 })
    );
  }

  // Nation flag badge on front of helmet or peaked cap
  if (
    flagCode &&
    (style === 'brodie' ||
      style === 'stahlhelm' ||
      style === 'polish_wz31' ||
      style === 'peaked_cap')
  ) {
    const flagY =
      style === 'peaked_cap' ? round2(cy - r - 4) : round2(cy - r + 2);
    parts.push(
      renderFlag(flagCode, {
        x: round2(cx - 7),
        y: flagY,
        width: 14,
        height: 9.5,
        borderWidth: 1.2,
        rx: 1.2,
      })
    );
  }

  return svgEl('g', { 'data-part': 'headgear', 'data-helmet': style }, parts);
}

export interface StickArmsOptions {
  state: CharacterState;
  frameIndex?: number;
  fps?: number;
  shoulderY?: number;
  halfWidth?: number;
  holdingItem?: 'telegram' | 'pointer' | 'baton' | 'none';
}

/**
 * Renders crisp OverSimplified stick arms + small peach hands for all 6 CharacterState poses.
 */
export function renderStickArms(opts: StickArmsOptions): string {
  const {
    state,
    frameIndex = 0,
    fps = TOKENS.timing.fps,
    shoulderY = -38,
    halfWidth = 18,
    holdingItem = 'none',
  } = opts;

  const { inkOutline, skinPeach, envelopeCream, waxRed } = TOKENS.colors;
  const timeSec = frameIndex / Math.max(1, fps);
  const swing =
    state === 'marching'
      ? oscillate(timeSec, 0.55, 11)
      : state === 'talking'
      ? oscillate(timeSec, 0.45, 5)
      : 0;

  const parts: string[] = [];
  const lx0 = -halfWidth;
  const rx0 = halfWidth;

  let lx1 = round2(lx0 - 11);
  let ly1 = round2(shoulderY + 20 + swing);
  let rx1 = round2(rx0 + 11);
  let ry1 = round2(shoulderY + 20 - swing);

  if (state === 'pointing') {
    rx1 = round2(rx0 + 26);
    ry1 = round2(shoulderY - 8);
    lx1 = round2(lx0 - 10);
    ly1 = round2(shoulderY + 18);
  } else if (state === 'saluting') {
    rx1 = round2(11);
    ry1 = round2(shoulderY - 38);
    lx1 = round2(lx0 - 9);
    ly1 = round2(shoulderY + 21);
  } else if (state === 'talking') {
    rx1 = round2(rx0 + 16);
    ry1 = round2(shoulderY + 4 + swing);
    lx1 = round2(lx0 - 14);
    ly1 = round2(shoulderY + 8 - swing);
  } else if (state === 'holding_paper') {
    rx1 = round2(rx0 + 14);
    ry1 = round2(shoulderY + 8);
    lx1 = round2(lx0 + 6);
    ly1 = round2(shoulderY + 10);
  }

  // Left arm (bent elbow for saluting/holding/talking or clean stick curve)
  const leftPath =
    state === 'talking'
      ? `M ${lx0} ${shoulderY} Q ${lx0 - 12} ${shoulderY + 14}, ${lx1} ${ly1}`
      : `M ${lx0} ${shoulderY} L ${lx1} ${ly1}`;

  const rightPath =
    state === 'saluting'
      ? `M ${rx0} ${shoulderY} L ${rx0 + 12} ${shoulderY - 14} L ${rx1} ${ry1}`
      : state === 'talking'
      ? `M ${rx0} ${shoulderY} Q ${rx0 + 12} ${shoulderY + 12}, ${rx1} ${ry1}`
      : `M ${rx0} ${shoulderY} L ${rx1} ${ry1}`;

  parts.push(
    svgEl('path', {
      d: leftPath,
      fill: 'none',
      ...inkStrokeAttrs({ strokeWidth: 3.6 }),
    }),
    svgEl('path', {
      d: rightPath,
      fill: 'none',
      ...inkStrokeAttrs({ strokeWidth: 3.6 }),
    })
  );

  // Optional held telegram / pointer / baton
  if (state === 'holding_paper' || holdingItem === 'telegram') {
    parts.push(
      svgEl(
        'g',
        { transform: svgTransform({ x: rx1, y: ry1, rotate: -14 }) },
        [
          svgEl('rect', {
            x: -8,
            y: -14,
            width: 22,
            height: 15,
            rx: 1.5,
            fill: envelopeCream,
            ...inkStrokeAttrs({ strokeWidth: 1.8 }),
          }),
          svgEl('path', {
            d: 'M -8 -14 L 3 -6 L 14 -14',
            fill: 'none',
            stroke: inkOutline,
            'stroke-width': 1.4,
          }),
          svgEl('circle', {
            cx: 3,
            cy: -6,
            r: 2.6,
            fill: waxRed,
            stroke: inkOutline,
            'stroke-width': 1,
          }),
        ]
      )
    );
  } else if (holdingItem === 'pointer' && state === 'pointing') {
    parts.push(
      svgEl('line', {
        x1: rx1,
        y1: ry1,
        x2: round2(rx1 + 22),
        y2: round2(ry1 - 12),
        stroke: '#5C3A21',
        'stroke-width': 2.6,
        'stroke-linecap': 'round',
      })
    );
  } else if (holdingItem === 'baton') {
    parts.push(
      svgEl('line', {
        x1: rx1,
        y1: ry1,
        x2: round2(rx1 + 14),
        y2: round2(ry1 - 10),
        stroke: TOKENS.colors.statYellow,
        'stroke-width': 3,
        'stroke-linecap': 'round',
      })
    );
  }

  // Hands
  parts.push(
    svgEl('circle', {
      cx: lx1,
      cy: ly1,
      r: 3.8,
      fill: skinPeach,
      stroke: inkOutline,
      'stroke-width': 1.8,
    }),
    svgEl('circle', {
      cx: rx1,
      cy: ry1,
      r: 3.8,
      fill: skinPeach,
      stroke: inkOutline,
      'stroke-width': 1.8,
    })
  );

  return svgEl('g', { 'data-part': 'arms' }, parts);
}

/**
 * Renders a crisp MapLore-style speech or thought bubble (no crayon filters).
 */
export function renderSpeechBubble(opts: SpeechBubbleOptions): string {
  const {
    text,
    x = 0,
    y = 0,
    bubbleStyle = 'speech',
    tailDirection = 'bottom-center',
    bubbleFill = TOKENS.colors.bubbleWhite,
    color = TOKENS.colors.inkOutline,
    fontSize = TOKENS.typography.sizeBubble,
    anchorAtTailTip = false,
    id,
    rotate,
    scale,
    opacity,
  } = opts;

  const lines = text.split('\n');
  const estimateLineWidth = (line: string): number => {
    let units = 0;
    for (const ch of Array.from(line)) {
      if (ch === 'W' || ch === 'M') {
        units += 0.98;
      } else if (/[A-Z0-9]/.test(ch)) {
        units += 0.74;
      } else if (/[ ilI!.,':;|]/.test(ch)) {
        units += 0.36;
      } else {
        units += 0.6;
      }
    }
    return units * fontSize;
  };
  const maxLineWidth = Math.max(fontSize * 2, ...lines.map(estimateLineWidth));
  const lineHeight = round2(fontSize * 1.26);
  const padX = Math.max(22, round2(fontSize * 1.3));
  const padY = Math.max(12, round2(fontSize * 0.65));
  const boxW = round2(Math.max(92, maxLineWidth + padX * 2));
  const boxH = round2(Math.max(40, lines.length * lineHeight + padY * 1.4));
  const halfW = round2(boxW / 2);
  const halfH = round2(boxH / 2);
  const tailH = 16;

  let boxShiftX = 0;
  if (anchorAtTailTip && x > 40) {
    const minWorldX = 20;
    const maxWorldX = TOKENS.canvas.width - 20;
    if (x - halfW < minWorldX) {
      boxShiftX = round2(minWorldX - (x - halfW));
    } else if (x + halfW > maxWorldX) {
      boxShiftX = round2(maxWorldX - (x + halfW));
    }
    const maxShift = Math.max(0, round2(halfW - 32));
    boxShiftX = Math.max(-maxShift, Math.min(maxShift, boxShiftX));
  }

  const x0 = round2(-halfW + boxShiftX);
  const x1 = round2(halfW + boxShiftX);
  const y0 = anchorAtTailTip ? round2(-(boxH + tailH)) : -halfH;
  const y1 = anchorAtTailTip ? -tailH : halfH;
  const centerY = round2((y0 + y1) / 2);

  const parts: string[] = [];

  if (bubbleStyle === 'speech') {
    const r = Math.min(16, round2(boxH * 0.36));
    let speechPath = '';
    if (tailDirection === 'bottom-center') {
      speechPath = [
        `M ${x0 + r} ${y0}`,
        `L ${x1 - r} ${y0}`,
        `Q ${x1} ${y0}, ${x1} ${y0 + r}`,
        `L ${x1} ${y1 - r}`,
        `Q ${x1} ${y1}, ${x1 - r} ${y1}`,
        `L 9 ${y1}`,
        `L 0 ${round2(y1 + tailH)}`,
        `L -9 ${y1}`,
        `L ${x0 + r} ${y1}`,
        `Q ${x0} ${y1}, ${x0} ${y1 - r}`,
        `L ${x0} ${y0 + r}`,
        `Q ${x0} ${y0}, ${x0 + r} ${y0}`,
        'Z',
      ].join(' ');
    } else if (tailDirection === 'bottom-left') {
      const tx = anchorAtTailTip ? 4 : round2(x0 + Math.min(34, boxW * 0.25));
      speechPath = [
        `M ${x0 + r} ${y0}`,
        `L ${x1 - r} ${y0}`,
        `Q ${x1} ${y0}, ${x1} ${y0 + r}`,
        `L ${x1} ${y1 - r}`,
        `Q ${x1} ${y1}, ${x1 - r} ${y1}`,
        `L ${tx + 12} ${y1}`,
        `L ${tx - 8} ${round2(y1 + tailH)}`,
        `L ${tx - 2} ${y1}`,
        `L ${x0 + r} ${y1}`,
        `Q ${x0} ${y1}, ${x0} ${y1 - r}`,
        `L ${x0} ${y0 + r}`,
        `Q ${x0} ${y0}, ${x0 + r} ${y0}`,
        'Z',
      ].join(' ');
    } else if (tailDirection === 'bottom-right') {
      const tx = anchorAtTailTip ? -4 : round2(x1 - Math.min(34, boxW * 0.25));
      speechPath = [
        `M ${x0 + r} ${y0}`,
        `L ${x1 - r} ${y0}`,
        `Q ${x1} ${y0}, ${x1} ${y0 + r}`,
        `L ${x1} ${y1 - r}`,
        `Q ${x1} ${y1}, ${x1 - r} ${y1}`,
        `L ${tx + 2} ${y1}`,
        `L ${tx + 8} ${round2(y1 + tailH)}`,
        `L ${tx - 12} ${y1}`,
        `L ${x0 + r} ${y1}`,
        `Q ${x0} ${y1}, ${x0} ${y1 - r}`,
        `L ${x0} ${y0 + r}`,
        `Q ${x0} ${y0}, ${x0 + r} ${y0}`,
        'Z',
      ].join(' ');
    } else if (tailDirection === 'left') {
      speechPath = [
        `M ${x0 + r} ${y0}`,
        `L ${x1 - r} ${y0}`,
        `Q ${x1} ${y0}, ${x1} ${y0 + r}`,
        `L ${x1} ${y1 - r}`,
        `Q ${x1} ${y1}, ${x1 - r} ${y1}`,
        `L ${x0 + r} ${y1}`,
        `Q ${x0} ${y1}, ${x0} ${y1 - r}`,
        `L ${x0} ${round2(centerY + 7)}`,
        `L ${x0 - 16} ${round2(centerY + 12)}`,
        `L ${x0} ${round2(centerY - 5)}`,
        `L ${x0} ${y0 + r}`,
        `Q ${x0} ${y0}, ${x0 + r} ${y0}`,
        'Z',
      ].join(' ');
    } else {
      speechPath = [
        `M ${x0 + r} ${y0}`,
        `L ${x1 - r} ${y0}`,
        `Q ${x1} ${y0}, ${x1} ${y0 + r}`,
        `L ${x1} ${round2(centerY - 5)}`,
        `L ${x1 + 16} ${round2(centerY + 12)}`,
        `L ${x1} ${round2(centerY + 7)}`,
        `L ${x1} ${y1 - r}`,
        `Q ${x1} ${y1}, ${x1 - r} ${y1}`,
        `L ${x0 + r} ${y1}`,
        `Q ${x0} ${y1}, ${x0} ${y1 - r}`,
        `L ${x0} ${y0 + r}`,
        `Q ${x0} ${y0}, ${x0 + r} ${y0}`,
        'Z',
      ].join(' ');
    }

    parts.push(
      svgEl('path', {
        d: speechPath,
        fill: bubbleFill,
        filter: svgUrl(TOKENS.filters.ids.stickerShadow),
        ...inkStrokeAttrs({ strokeWidth: TOKENS.strokes.outlineMedium }),
      })
    );
  } else {
    // Cloud thought bubble
    const xm = boxShiftX;
    const xl = round2(boxShiftX - halfW * 0.45);
    const xr = round2(boxShiftX + halfW * 0.45);
    const cloudPath = [
      `M ${x0 + 12} ${y0 + 8}`,
      `C ${x0 + 6} ${y0 - 10}, ${xl - 8} ${y0 - 14}, ${xl} ${y0 - 4}`,
      `C ${xl + 10} ${y0 - 16}, ${xr - 10} ${y0 - 16}, ${xr} ${y0 - 4}`,
      `C ${xr + 8} ${y0 - 14}, ${x1 - 6} ${y0 - 10}, ${x1 - 12} ${y0 + 8}`,
      `C ${x1 + 12} ${y0 + 10}, ${x1 + 14} ${y1 - 10}, ${x1 - 10} ${y1 - 6}`,
      `C ${x1 - 4} ${y1 + 10}, ${xr + 8} ${y1 + 12}, ${xr} ${y1 + 4}`,
      `C ${xm + 10} ${y1 + 16}, ${xm - 10} ${y1 + 16}, ${xl} ${y1 + 4}`,
      `C ${xl - 8} ${y1 + 12}, ${x0 + 4} ${y1 + 10}, ${x0 + 10} ${y1 - 6}`,
      `C ${x0 - 14} ${y1 - 10}, ${x0 - 12} ${y0 + 10}, ${x0 + 12} ${y0 + 8}`,
      'Z',
    ].join(' ');

    parts.push(
      svgEl('path', {
        d: cloudPath,
        fill: bubbleFill,
        filter: svgUrl(TOKENS.filters.ids.stickerShadow),
        ...inkStrokeAttrs({ strokeWidth: TOKENS.strokes.outlineMedium }),
      }),
      svgEl('circle', {
        cx: boxShiftX,
        cy: round2(y1 + 6),
        r: 4.5,
        fill: bubbleFill,
        ...inkStrokeAttrs({ strokeWidth: 1.8 }),
      }),
      svgEl('circle', {
        cx: round2(boxShiftX * 0.4),
        cy: round2(y1 + 14),
        r: 2.8,
        fill: bubbleFill,
        ...inkStrokeAttrs({ strokeWidth: 1.6 }),
      })
    );
  }

  const startY = round2(
    centerY - ((lines.length - 1) * lineHeight) / 2 + fontSize * 0.34
  );
  for (let i = 0; i < lines.length; i++) {
    parts.push(
      svgEl(
        'text',
        {
          x: boxShiftX,
          y: round2(startY + i * lineHeight),
          'text-anchor': 'middle',
          'font-family': TOKENS.typography.fontFamilyBody,
          'font-size': fontSize,
          'font-weight': '800',
          fill: color,
        },
        escapeXml(lines[i])
      )
    );
  }

  const transform = svgTransform({ x, y, rotate, scale });
  return svgEl(
    'g',
    {
      id,
      'data-bubble': bubbleStyle,
      'data-tail-direction': tailDirection,
      transform: transform || undefined,
      opacity,
    },
    parts
  );
}

/**
 * Renders a declarative `AnnotationNode` (dashed paths, callout text, or crisp speech/thought bubbles).
 */
export function renderAnnotation(node: Partial<AnnotationNode>): string {
  const color = node.color ?? TOKENS.colors.inkOutline;
  const fontSize = node.fontSize ?? TOKENS.typography.sizeBubble;
  const bubbleStyle = node.bubbleStyle ?? 'none';
  const parts: string[] = [];

  if (node.dashedPath) {
    parts.push(
      svgEl('path', {
        d: node.dashedPath,
        fill: 'none',
        stroke: color,
        'stroke-width': TOKENS.strokes.outlineMedium,
        'stroke-dasharray': TOKENS.strokes.dasharrayDashed,
        'stroke-linecap': 'round',
      })
    );
  }

  if (node.text && node.text.trim().length > 0) {
    if (bubbleStyle === 'speech' || bubbleStyle === 'thought') {
      parts.push(
        renderSpeechBubble({
          text: node.text.trim(),
          bubbleStyle,
          tailDirection: node.tailDirection ?? 'bottom-center',
          bubbleFill: node.bubbleFill ?? TOKENS.colors.bubbleWhite,
          color,
          fontSize,
          anchorAtTailTip: node.anchorAtTailTip ?? false,
        })
      );
    } else {
      const lines = node.text.split('\n');
      const lineHeight = round2(fontSize * 1.24);
      for (let i = 0; i < lines.length; i++) {
        parts.push(
          svgEl(
            'text',
            {
              x: 0,
              y: round2(i * lineHeight),
              'text-anchor': 'middle',
              'font-family': TOKENS.typography.fontFamilyDisplay,
              'font-size': fontSize,
              'font-weight': '900',
              fill: color,
            },
            escapeXml(lines[i])
          )
        );
      }
    }
  }

  const transform = svgTransform({
    x: node.x,
    y: node.y,
    rotate: node.rotate,
    scale: node.scale,
    flipX: node.flipX,
  });

  return svgEl(
    'g',
    {
      id: node.id,
      'data-annotation': 'true',
      transform: transform || undefined,
      opacity: node.opacity,
    },
    parts
  );
}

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
  ArmPose,
  CensoredImpactKind,
  CharacterExpression,
  CharacterState,
  FacingAngle,
  HelmetStyle,
} from '../../engine/schema';
import { renderFlag } from '../flags';
import { renderCensorPatch } from '../props/censorPatch';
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

export interface FacingMetrics {
  angle: FacingAngle;
  isSide: boolean;
  isThreeQuarter: boolean;
  dir: -1 | 0 | 1;
  shiftX: number;
  torsoWidthScale: number;
}

export function getFacingMetrics(facingAngle: FacingAngle = 'front'): FacingMetrics {
  switch (facingAngle) {
    case 'three_quarter_right':
      return {
        angle: facingAngle,
        isSide: false,
        isThreeQuarter: true,
        dir: 1,
        shiftX: 5.5,
        torsoWidthScale: 0.96,
      };
    case 'three_quarter_left':
      return {
        angle: facingAngle,
        isSide: false,
        isThreeQuarter: true,
        dir: -1,
        shiftX: -5.5,
        torsoWidthScale: 0.96,
      };
    case 'side_right':
      return {
        angle: facingAngle,
        isSide: true,
        isThreeQuarter: false,
        dir: 1,
        shiftX: 10.5,
        torsoWidthScale: 0.78,
      };
    case 'side_left':
      return {
        angle: facingAngle,
        isSide: true,
        isThreeQuarter: false,
        dir: -1,
        shiftX: -10.5,
        torsoWidthScale: 0.78,
      };
    case 'front':
    default:
      return {
        angle: 'front',
        isSide: false,
        isThreeQuarter: false,
        dir: 0,
        shiftX: 0,
        torsoWidthScale: 1,
      };
  }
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
  pockets?: boolean;
  lapels?: boolean;
  shoulderFlagCode?: string;
  lapelFlagCode?: string;
  tieColor?: string;
  sashColor?: string;
  medals?: boolean;
  facingAngle?: FacingAngle;
  extraChildren?: string[];
}

/**
 * Renders a clean OverSimplified / MapLore rectangular shaded torso with crisp `#1C1B18` outline,
 * supporting 5 `facingAngle` orientations, tailored lapels, breast pockets, buttons, and flag badges.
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
    pockets = false,
    lapels = false,
    shoulderFlagCode,
    lapelFlagCode,
    tieColor,
    sashColor,
    medals = false,
    facingAngle = 'front',
    extraChildren = [],
  } = opts;

  const facing = getFacingMetrics(facingAngle);
  const w = round2(width * facing.torsoWidthScale);
  const halfW = round2(w / 2);
  const topY = round2(-height);
  const shadeW = round2(w * 0.28);
  const centerShift = round2(facing.dir * (facing.isSide ? 7.5 : 4.5));

  const { inkOutline, pureWhite, statYellow } = TOKENS.colors;

  // Shade the back-facing edge so 3/4 and profile torsos read with crisp volume
  const shadeOnLeft = facing.dir > 0;
  const shadeX = shadeOnLeft ? -halfW : round2(halfW - shadeW);
  const highlightX = shadeOnLeft ? round2(halfW - 7) : round2(-halfW + 3);

  const parts: string[] = [
    // Base torso fill
    svgEl('rect', {
      x: -halfW,
      y: topY,
      width: w,
      height,
      rx,
      fill: color,
    }),
    // Flat vector shading panel
    svgEl('rect', {
      x: shadeX,
      y: topY,
      width: shadeW,
      height,
      rx: Math.min(rx, 4),
      fill: '#000000',
      opacity: 0.15,
    }),
    // Subtle highlight strip
    svgEl('rect', {
      x: highlightX,
      y: round2(topY + 3),
      width: 4,
      height: round2(height - 6),
      rx: 2,
      fill: pureWhite,
      opacity: 0.12,
    }),
  ];

  // Suit / uniform collar, lapels & tie
  if (tieColor) {
    const cxCollar = centerShift;
    const collarSpread = facing.isSide ? 5.5 : 8;
    parts.push(
      svgEl('polygon', {
        points: `${round2(cxCollar - collarSpread)},${topY} ${round2(
          cxCollar + collarSpread
        )},${topY} ${cxCollar},${round2(topY + 14)}`,
        fill: pureWhite,
        stroke: inkOutline,
        'stroke-width': 1.4,
        'stroke-linejoin': 'round',
      }),
      svgEl('polygon', {
        points: `${round2(cxCollar - 2.8)},${round2(topY + 3)} ${round2(
          cxCollar + 2.8
        )},${round2(topY + 3)} ${round2(cxCollar + 3.6)},${round2(
          topY + 25
        )} ${cxCollar},${round2(topY + 30)} ${round2(cxCollar - 3.6)},${round2(
          topY + 25
        )}`,
        fill: tieColor,
        stroke: inkOutline,
        'stroke-width': 1.3,
        'stroke-linejoin': 'round',
      })
    );
    if (lapels) {
      parts.push(
        svgEl('path', {
          d: `M ${round2(cxCollar - collarSpread)} ${topY} L ${round2(
            cxCollar - collarSpread - 4
          )} ${round2(topY + 12)} L ${round2(cxCollar - 2)} ${round2(
            topY + 17
          )}`,
          fill: 'none',
          stroke: inkOutline,
          'stroke-width': 1.4,
          'stroke-linejoin': 'round',
        }),
        svgEl('path', {
          d: `M ${round2(cxCollar + collarSpread)} ${topY} L ${round2(
            cxCollar + collarSpread + 4
          )} ${round2(topY + 12)} L ${round2(cxCollar + 2)} ${round2(
            topY + 17
          )}`,
          fill: 'none',
          stroke: inkOutline,
          'stroke-width': 1.4,
          'stroke-linejoin': 'round',
        })
      );
    }
  }

  // Breast pockets with buttoned flaps
  if (pockets) {
    const pocketW = facing.isSide ? 8 : 9.5;
    const pocketY = round2(topY + 18);
    if (!facing.isSide || facing.dir < 0) {
      const px = round2(-halfW + 3.5);
      parts.push(
        svgEl('rect', {
          x: px,
          y: pocketY,
          width: pocketW,
          height: 9,
          rx: 1.5,
          fill: '#000000',
          opacity: 0.1,
        }),
        svgEl('rect', {
          x: px,
          y: pocketY,
          width: pocketW,
          height: 9,
          rx: 1.5,
          fill: 'none',
          stroke: inkOutline,
          'stroke-width': 1.2,
        }),
        svgEl('path', {
          d: `M ${px} ${pocketY + 3.5} L ${round2(px + pocketW / 2)} ${
            pocketY + 5
          } L ${round2(px + pocketW)} ${pocketY + 3.5}`,
          fill: 'none',
          stroke: inkOutline,
          'stroke-width': 1.1,
        })
      );
    }
    if (!facing.isSide || facing.dir > 0) {
      const px = round2(halfW - 3.5 - pocketW);
      parts.push(
        svgEl('rect', {
          x: px,
          y: pocketY,
          width: pocketW,
          height: 9,
          rx: 1.5,
          fill: '#000000',
          opacity: 0.1,
        }),
        svgEl('rect', {
          x: px,
          y: pocketY,
          width: pocketW,
          height: 9,
          rx: 1.5,
          fill: 'none',
          stroke: inkOutline,
          'stroke-width': 1.2,
        }),
        svgEl('path', {
          d: `M ${px} ${pocketY + 3.5} L ${round2(px + pocketW / 2)} ${
            pocketY + 5
          } L ${round2(px + pocketW)} ${pocketY + 3.5}`,
          fill: 'none',
          stroke: inkOutline,
          'stroke-width': 1.1,
        })
      );
    }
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

  // Brass / uniform center buttons
  if (buttons) {
    const startIdx = tieColor ? 1 : 0;
    for (let i = startIdx; i < 3; i++) {
      parts.push(
        svgEl('circle', {
          cx: centerShift,
          cy: round2(topY + 14 + i * 10),
          r: 2.0,
          fill: tieColor ? inkOutline : statYellow,
          stroke: inkOutline,
          'stroke-width': 1.0,
        })
      );
    }
  }

  // Medal ribbon rack
  if (medals) {
    const medalX = round2(-halfW + (facing.dir > 0 ? w - 16 : 6));
    parts.push(
      svgEl('rect', {
        x: medalX,
        y: round2(topY + 11),
        width: 11,
        height: 4.5,
        rx: 1,
        fill: TOKENS.colors.stampRed,
        stroke: inkOutline,
        'stroke-width': 1,
      }),
      svgEl('circle', {
        cx: round2(medalX + 5.5),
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
        width: w,
        height: 6,
        fill: beltColor,
        stroke: inkOutline,
        'stroke-width': 1.5,
      }),
      svgEl('rect', {
        x: round2(centerShift - 4),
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
    const patchX =
      facing.dir > 0
        ? round2(-halfW + 3)
        : facing.dir < 0
        ? round2(halfW - 14)
        : round2(-halfW + 2.5);
    parts.push(
      renderFlag(shoulderFlagCode, {
        x: patchX,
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
    const pinX =
      facing.dir < 0
        ? round2(-halfW + 4)
        : round2(halfW - 13.5);
    parts.push(
      renderFlag(lapelFlagCode, {
        x: pinX,
        y: round2(topY + 9),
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
      width: w,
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
      'data-facing': facing.angle,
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
  facingAngle?: FacingAngle;
  headTilt?: number;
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

function renderEyePair(
  xs: number[],
  eyeY: number,
  expression: CharacterExpression,
  blink: boolean,
  dir: -1 | 0 | 1,
  inkOutline: string,
  pureWhite: string
): string[] {
  const els: string[] = [];

  if (expression === 'facepalm_groan') {
    // Squeezed > < eyes
    for (let i = 0; i < xs.length; i++) {
      const ex = xs[i];
      const inward = xs.length === 2 ? (i === 0 ? 1 : -1) : -dir || 1;
      els.push(
        svgEl('path', {
          d: `M ${round2(ex - 3.5 * inward)} ${round2(eyeY - 3)} L ${round2(
            ex + 2.5 * inward
          )} ${eyeY} L ${round2(ex - 3.5 * inward)} ${round2(eyeY + 3)}`,
          fill: 'none',
          ...inkStrokeAttrs({ strokeWidth: 2.2 }),
        })
      );
    }
    return els;
  }

  if (
    expression === 'squint_suspicious' ||
    expression === 'deadpan_squint'
  ) {
    // Flat horizontal squint lines (reads sharply both bare and behind spectacles!)
    for (const ex of xs) {
      els.push(
        svgEl('line', {
          x1: round2(ex - 4),
          y1: eyeY,
          x2: round2(ex + 4),
          y2: eyeY,
          ...inkStrokeAttrs({ strokeWidth: 2.4 }),
        })
      );
    }
    return els;
  }

  if (blink) {
    for (const ex of xs) {
      els.push(
        svgEl('path', {
          d: `M ${round2(ex - 3.5)} ${eyeY} Q ${ex} ${round2(
            eyeY + 2.5
          )}, ${round2(ex + 3.5)} ${eyeY}`,
          fill: 'none',
          ...inkStrokeAttrs({ strokeWidth: 2 }),
        })
      );
    }
    return els;
  }

  if (expression === 'shocked' || expression === 'panic') {
    for (let i = 0; i < xs.length; i++) {
      const ex = xs[i];
      const r = expression === 'panic' && i === 1 ? 5.2 : 4.4;
      const pupilShift = dir * 0.8;
      els.push(
        svgEl('circle', {
          cx: ex,
          cy: eyeY,
          r,
          fill: pureWhite,
          stroke: inkOutline,
          'stroke-width': 1.6,
        }),
        svgEl('circle', {
          cx: round2(ex + pupilShift),
          cy: eyeY,
          r: expression === 'panic' ? 1.5 : 1.8,
          fill: inkOutline,
        })
      );
    }
    return els;
  }

  if (expression === 'skeptical' || expression === 'awkward_sweat') {
    const glance = expression === 'awkward_sweat' ? 1.5 : dir !== 0 ? dir * 1.4 : 1.3;
    for (const ex of xs) {
      els.push(
        svgEl('circle', {
          cx: ex,
          cy: eyeY,
          r: 3.6,
          fill: pureWhite,
          stroke: inkOutline,
          'stroke-width': 1.4,
        }),
        svgEl('circle', {
          cx: round2(ex + glance),
          cy: eyeY,
          r: 1.7,
          fill: inkOutline,
        })
      );
    }
    return els;
  }

  if (expression === 'excited') {
    for (const ex of xs) {
      els.push(
        svgEl('circle', {
          cx: ex,
          cy: eyeY,
          r: 3.8,
          fill: pureWhite,
          stroke: inkOutline,
          'stroke-width': 1.4,
        }),
        svgEl('circle', {
          cx: round2(ex + dir * 0.7),
          cy: eyeY,
          r: 2.3,
          fill: inkOutline,
        }),
        svgEl('circle', {
          cx: round2(ex - 0.9),
          cy: round2(eyeY - 1),
          r: 0.9,
          fill: pureWhite,
        })
      );
    }
    return els;
  }

  if (expression === 'smug') {
    for (const ex of xs) {
      els.push(
        svgEl('circle', { cx: ex, cy: round2(eyeY + 0.5), r: 2.5, fill: inkOutline }),
        svgEl('line', {
          x1: round2(ex - 3.8),
          y1: round2(eyeY - 1.5),
          x2: round2(ex + 3.8),
          y2: round2(eyeY - 1.5),
          ...inkStrokeAttrs({ strokeWidth: 1.8 }),
        })
      );
    }
    return els;
  }

  // Default solid round OverSimplified dots (`neutral`, `angry`, `determined`, `worried`, `sad`)
  for (const ex of xs) {
    els.push(svgEl('circle', { cx: ex, cy: eyeY, r: 2.6, fill: inkOutline }));
  }
  return els;
}

function renderBrows(
  xs: number[],
  browY: number,
  expression: CharacterExpression,
  dir: -1 | 0 | 1
): string[] {
  const brows: string[] = [];
  const hasTwo = xs.length === 2;
  const lx = xs[0];
  const rx = hasTwo ? xs[1] : xs[0];

  switch (expression) {
    case 'angry':
    case 'facepalm_groan':
      if (hasTwo) {
        brows.push(
          svgEl('path', {
            d: `M ${lx - 4} ${browY - 2.5} L ${lx + 4} ${browY + 2}`,
            fill: 'none',
            ...inkStrokeAttrs({ strokeWidth: 2.4 }),
          }),
          svgEl('path', {
            d: `M ${rx - 4} ${browY + 2} L ${rx + 4} ${browY - 2.5}`,
            fill: 'none',
            ...inkStrokeAttrs({ strokeWidth: 2.4 }),
          })
        );
      } else {
        brows.push(
          svgEl('path', {
            d: `M ${lx - 4} ${browY - 2 * dir} L ${lx + 4} ${browY + 2 * dir}`,
            fill: 'none',
            ...inkStrokeAttrs({ strokeWidth: 2.4 }),
          })
        );
      }
      break;
    case 'determined':
      if (hasTwo) {
        brows.push(
          svgEl('path', {
            d: `M ${lx - 4} ${browY - 0.5} L ${lx + 4} ${browY + 1.5}`,
            fill: 'none',
            ...inkStrokeAttrs({ strokeWidth: 2.3 }),
          }),
          svgEl('path', {
            d: `M ${rx - 4} ${browY + 1.5} L ${rx + 4} ${browY - 0.5}`,
            fill: 'none',
            ...inkStrokeAttrs({ strokeWidth: 2.3 }),
          })
        );
      } else {
        brows.push(
          svgEl('path', {
            d: `M ${lx - 4} ${browY - dir} L ${lx + 4} ${browY + dir}`,
            fill: 'none',
            ...inkStrokeAttrs({ strokeWidth: 2.3 }),
          })
        );
      }
      break;
    case 'worried':
    case 'sad':
    case 'awkward_sweat':
      if (hasTwo) {
        brows.push(
          svgEl('path', {
            d: `M ${lx - 4} ${browY + 2} L ${lx + 4} ${browY - 1.8}`,
            fill: 'none',
            ...inkStrokeAttrs({ strokeWidth: 2.1 }),
          }),
          svgEl('path', {
            d: `M ${rx - 4} ${browY - 1.8} L ${rx + 4} ${browY + 2}`,
            fill: 'none',
            ...inkStrokeAttrs({ strokeWidth: 2.1 }),
          })
        );
      } else {
        brows.push(
          svgEl('path', {
            d: `M ${lx - 4} ${browY + 1.5 * dir} L ${lx + 4} ${browY - 1.5 * dir}`,
            fill: 'none',
            ...inkStrokeAttrs({ strokeWidth: 2.1 }),
          })
        );
      }
      break;
    case 'shocked':
    case 'panic':
    case 'excited':
      for (const ex of xs) {
        brows.push(
          svgEl('path', {
            d: `M ${ex - 4} ${browY - 2.5} Q ${ex} ${browY - 6}, ${
              ex + 4
            } ${browY - 2.5}`,
            fill: 'none',
            ...inkStrokeAttrs({ strokeWidth: 2 }),
          })
        );
      }
      break;
    case 'smug':
    case 'skeptical':
    case 'squint_suspicious':
      if (hasTwo) {
        brows.push(
          svgEl('path', {
            d: `M ${lx - 4} ${browY + 1.2} L ${lx + 4} ${browY + 0.5}`,
            fill: 'none',
            ...inkStrokeAttrs({ strokeWidth: 2.1 }),
          }),
          svgEl('path', {
            d: `M ${rx - 4} ${browY - 1.5} Q ${rx} ${browY - 4.5}, ${
              rx + 4
            } ${browY - 1.5}`,
            fill: 'none',
            ...inkStrokeAttrs({ strokeWidth: 2.1 }),
          })
        );
      } else {
        brows.push(
          svgEl('path', {
            d: `M ${lx - 4} ${browY - 1.5} Q ${lx} ${browY - 4}, ${
              lx + 4
            } ${browY - 1.5}`,
            fill: 'none',
            ...inkStrokeAttrs({ strokeWidth: 2.1 }),
          })
        );
      }
      break;
    case 'deadpan_squint':
      for (const ex of xs) {
        brows.push(
          svgEl('line', {
            x1: round2(ex - 4),
            y1: round2(browY + 0.5),
            x2: round2(ex + 4),
            y2: round2(browY + 0.5),
            ...inkStrokeAttrs({ strokeWidth: 2.1 }),
          })
        );
      }
      break;
    default:
      break;
  }

  return brows;
}

/**
 * Renders the iconic OverSimplified circular peach-gradient head with:
 * - crisp `#1C1B18` outline & neck-pivot `headTilt`
 * - 5 `facingAngle` orientations (`front`, `three_quarter_*`, `side_*`)
 * - 14 vivid expressions + comic sweatdrops + periodic blinking
 * - stepped 8 FPS speaking mouth (`isSpeaking` + `mouthFrameIndex`) across all 5 angles
 * - optional hair, round glasses, mustache, and historical headgear/helmet with side-aware flag badge.
 */
export function renderOverSimplifiedHead(opts: HeadOptions = {}): string {
  const {
    cx = 0,
    cy = -66,
    radius = 22,
    expression = 'neutral',
    facingAngle = 'front',
    headTilt = 0,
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

  const facing = getFacingMetrics(facingAngle);
  const gradId = `peach-head-grad-${++headGradCounter}`;
  const blink =
    expression !== 'shocked' &&
    expression !== 'panic' &&
    expression !== 'facepalm_groan' &&
    isBlinkFrame(frameIndex, fps, 3.4, 0.12, 3);

  const defs = svgEl('defs', {}, [
    svgEl(
      'radialGradient',
      {
        id: gradId,
        cx: facing.dir > 0 ? '45%' : facing.dir < 0 ? '30%' : '38%',
        cy: '32%',
        r: '68%',
      },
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

  // Eye coordinates adapted per facing angle
  const eyeY = round2(cy - 3);
  const eyeSpread = facing.isThreeQuarter ? 6.4 : 7.5;
  const eyeXs = facing.isSide
    ? [round2(cx + facing.shiftX)]
    : [round2(cx + facing.shiftX - eyeSpread), round2(cx + facing.shiftX + eyeSpread)];

  const eyes = renderEyePair(
    eyeXs,
    eyeY,
    expression,
    blink,
    facing.dir,
    inkOutline,
    pureWhite
  );

  const browY = round2(eyeY - 6.5);
  const brows = renderBrows(eyeXs, browY, expression, facing.dir);

  // Round spectacles adapted for front / 3/4 / side profile
  let glassesGroup = '';
  if (glasses) {
    if (facing.isSide) {
      const gx = eyeXs[0];
      const templeEnd = facing.dir > 0 ? round2(cx - 8) : round2(cx + 8);
      glassesGroup = svgEl('g', { 'data-part': 'glasses' }, [
        svgEl('circle', {
          cx: gx,
          cy: eyeY,
          r: 6.2,
          fill: 'none',
          stroke: inkOutline,
          'stroke-width': 1.8,
        }),
        svgEl('line', {
          x1: round2(gx - facing.dir * 6.2),
          y1: eyeY,
          x2: templeEnd,
          y2: round2(eyeY - 1),
          stroke: inkOutline,
          'stroke-width': 1.6,
        }),
      ]);
    } else {
      const lx = eyeXs[0];
      const rx = eyeXs[1];
      const lensR = facing.isThreeQuarter ? 5.8 : 6.4;
      glassesGroup = svgEl('g', { 'data-part': 'glasses' }, [
        svgEl('circle', {
          cx: lx,
          cy: eyeY,
          r: lensR,
          fill: 'none',
          stroke: inkOutline,
          'stroke-width': 1.8,
        }),
        svgEl('circle', {
          cx: rx,
          cy: eyeY,
          r: lensR,
          fill: 'none',
          stroke: inkOutline,
          'stroke-width': 1.8,
        }),
        svgEl('line', {
          x1: round2(lx + lensR),
          y1: eyeY,
          x2: round2(rx - lensR),
          y2: eyeY,
          stroke: inkOutline,
          'stroke-width': 1.8,
        }),
        svgEl('line', {
          x1: round2(cx - radius + 1),
          y1: round2(eyeY - 1),
          x2: round2(lx - lensR),
          y2: eyeY,
          stroke: inkOutline,
          'stroke-width': 1.5,
        }),
        svgEl('line', {
          x1: round2(rx + lensR),
          y1: eyeY,
          x2: round2(cx + radius - 1),
          y2: round2(eyeY - 1),
          stroke: inkOutline,
          'stroke-width': 1.5,
        }),
      ]);
    }
  }

  // Mouth (centered at `mouthX` adapted for facing angle)
  const mouthX = facing.isSide
    ? round2(cx + facing.dir * 12)
    : round2(cx + facing.shiftX);
  const mouthY = round2(cy + 8.5);
  const mouthPhase = mouthFrameIndex % 4;
  const mouthScaleX = facing.isSide ? 0.68 : facing.isThreeQuarter ? 0.9 : 1;
  let mouthEl = '';

  if (isSpeaking) {
    if (mouthPhase === 0) {
      mouthEl = svgEl('line', {
        x1: round2(mouthX - 5 * mouthScaleX),
        y1: mouthY,
        x2: round2(mouthX + 5 * mouthScaleX),
        y2: mouthY,
        ...inkStrokeAttrs({ strokeWidth: 2.2 }),
      });
    } else if (mouthPhase === 1) {
      mouthEl = svgEl('ellipse', {
        cx: mouthX,
        cy: mouthY,
        rx: round2(4.2 * mouthScaleX),
        ry: 2.8,
        fill: '#4A1818',
        stroke: inkOutline,
        'stroke-width': 1.8,
      });
    } else if (mouthPhase === 2) {
      const hw = round2(6.5 * mouthScaleX);
      mouthEl = svgEl('g', {}, [
        svgEl('path', {
          d: `M ${round2(mouthX - hw)} ${mouthY - 2} L ${round2(
            mouthX + hw
          )} ${mouthY - 2} Q ${round2(mouthX + hw)} ${
            mouthY + 6.5
          }, ${mouthX} ${mouthY + 6.5} Q ${round2(mouthX - hw)} ${
            mouthY + 6.5
          }, ${round2(mouthX - hw)} ${mouthY - 2} Z`,
          fill: '#4A1818',
          stroke: inkOutline,
          'stroke-width': 1.8,
          'stroke-linejoin': 'round',
        }),
        svgEl('path', {
          d: `M ${round2(mouthX - hw * 0.55)} ${
            mouthY + 4.5
          } Q ${mouthX} ${mouthY + 1.5}, ${round2(mouthX + hw * 0.55)} ${
            mouthY + 4.5
          }`,
          fill: '#D96B70',
        }),
      ]);
    } else {
      mouthEl = svgEl('ellipse', {
        cx: mouthX,
        cy: round2(mouthY + 0.5),
        rx: round2(5.2 * mouthScaleX),
        ry: 4,
        fill: '#4A1818',
        stroke: inkOutline,
        'stroke-width': 1.8,
      });
    }
  } else {
    const hw = round2(5.5 * mouthScaleX);
    switch (expression) {
      case 'angry':
      case 'sad':
        mouthEl = svgEl('path', {
          d: `M ${round2(mouthX - hw)} ${mouthY + 2} Q ${mouthX} ${
            mouthY - 2.5
          }, ${round2(mouthX + hw)} ${mouthY + 2}`,
          fill: 'none',
          ...inkStrokeAttrs({ strokeWidth: 2.2 }),
        });
        break;
      case 'worried':
      case 'panic':
      case 'facepalm_groan':
        mouthEl = svgEl('path', {
          d: `M ${round2(mouthX - hw)} ${mouthY + 1} Q ${round2(
            mouthX - hw * 0.4
          )} ${mouthY - 2}, ${mouthX} ${mouthY + 1} Q ${round2(
            mouthX + hw * 0.4
          )} ${mouthY + 3.5}, ${round2(mouthX + hw)} ${mouthY + 0.5}`,
          fill: 'none',
          ...inkStrokeAttrs({ strokeWidth: 2.1 }),
        });
        break;
      case 'shocked':
        mouthEl = svgEl('ellipse', {
          cx: mouthX,
          cy: round2(mouthY + 1),
          rx: round2(4.4 * mouthScaleX),
          ry: 5.5,
          fill: '#4A1818',
          stroke: inkOutline,
          'stroke-width': 2,
        });
        break;
      case 'excited':
        mouthEl = svgEl('path', {
          d: `M ${round2(mouthX - hw * 1.1)} ${mouthY - 1.5} L ${round2(
            mouthX + hw * 1.1
          )} ${mouthY - 1.5} Q ${mouthX} ${mouthY + 7.5}, ${round2(
            mouthX - hw * 1.1
          )} ${mouthY - 1.5} Z`,
          fill: pureWhite,
          stroke: inkOutline,
          'stroke-width': 1.9,
          'stroke-linejoin': 'round',
        });
        break;
      case 'smug':
        mouthEl = svgEl('path', {
          d: `M ${round2(mouthX - hw * 0.9)} ${mouthY + 1} Q ${round2(
            mouthX + hw * 0.3
          )} ${mouthY + 2}, ${round2(mouthX + hw * 1.1)} ${mouthY - 2.5}`,
          fill: 'none',
          ...inkStrokeAttrs({ strokeWidth: 2.2 }),
        });
        break;
      case 'squint_suspicious':
      case 'deadpan_squint':
      case 'skeptical': {
        const off = facing.isSide ? 0 : 1.5;
        mouthEl = svgEl('line', {
          x1: round2(mouthX - hw * 0.8 + off),
          y1: round2(mouthY + 0.8),
          x2: round2(mouthX + hw * 0.8 + off),
          y2: round2(mouthY + (expression === 'skeptical' ? -0.8 : 0.8)),
          ...inkStrokeAttrs({ strokeWidth: 2.2 }),
        });
        break;
      }
      case 'awkward_sweat':
        mouthEl = svgEl('path', {
          d: `M ${round2(mouthX - hw)} ${mouthY + 1} Q ${mouthX} ${
            mouthY + 3.2
          }, ${round2(mouthX + hw)} ${mouthY - 0.8}`,
          fill: 'none',
          ...inkStrokeAttrs({ strokeWidth: 2.1 }),
        });
        break;
      case 'determined':
        mouthEl = svgEl('line', {
          x1: round2(mouthX - hw),
          y1: mouthY,
          x2: round2(mouthX + hw),
          y2: mouthY,
          ...inkStrokeAttrs({ strokeWidth: 2.4 }),
        });
        break;
      default:
        mouthEl = svgEl('path', {
          d: `M ${round2(mouthX - hw * 0.85)} ${
            mouthY - 0.5
          } Q ${mouthX} ${mouthY + 2}, ${round2(mouthX + hw * 0.85)} ${
            mouthY - 0.5
          }`,
          fill: 'none',
          ...inkStrokeAttrs({ strokeWidth: 2 }),
        });
        break;
    }
  }

  // Comic blue sweatdrop for panic & awkward_sweat
  const sweatdrop =
    expression === 'panic' || expression === 'awkward_sweat'
      ? svgEl(
          'g',
          {
            'data-part': 'sweatdrop',
            transform: svgTransform({
              x: round2(cx - (facing.dir >= 0 ? 15 : -15)),
              y: round2(cy - 12),
            }),
          },
          [
            inkPath(
              'M 0 -5 C 3.5 0, 4 4, 0 5.5 C -4 4, -3.5 0, 0 -5 Z',
              '#38BDF8',
              { strokeWidth: 1.5 }
            ),
          ]
        )
      : '';

  // Mustache
  const mSpan = round2(10 * (facing.isSide ? 0.65 : facing.isThreeQuarter ? 0.9 : 1));
  const mustacheEl = mustache
    ? svgEl('path', {
        d: `M ${round2(mouthX - mSpan)} ${mouthY - 2} Q ${round2(
          mouthX - mSpan * 0.5
        )} ${mouthY - 6}, ${mouthX} ${mouthY - 3} Q ${round2(
          mouthX + mSpan * 0.5
        )} ${mouthY - 6}, ${round2(mouthX + mSpan)} ${mouthY - 2} Q ${round2(
          mouthX + mSpan * 0.5
        )} ${mouthY - 0.5}, ${mouthX} ${mouthY - 2} Q ${round2(
          mouthX - mSpan * 0.5
        )} ${mouthY - 0.5}, ${round2(mouthX - mSpan)} ${mouthY - 2} Z`,
        fill: hairColor,
        stroke: inkOutline,
        'stroke-width': 1.2,
        'stroke-linejoin': 'round',
      })
    : '';

  // Hair adapted to facingAngle
  let hairEl = '';
  if (helmetStyle === 'none' || helmetStyle === 'peaked_cap') {
    if (facing.isSide) {
      if (hairStyle !== 'bald') {
        const backX = round2(cx - facing.dir * (radius + 1));
        const frontX = round2(cx + facing.dir * (radius - 2));
        hairEl = inkPath(
          `M ${backX} ${cy + 5} C ${backX - facing.dir * 3} ${cy - 14}, ${
            cx - facing.dir * 6
          } ${cy - radius - 8}, ${frontX} ${cy - 10} Q ${cx} ${
            cy - 14
          }, ${cx - facing.dir * 8} ${cy - 5} Q ${backX + facing.dir * 4} ${
            cy + 2
          }, ${backX} ${cy + 5} Z`,
          hairColor,
          { strokeWidth: 2.2 }
        );
      }
    } else if (hairStyle === 'side_part') {
      const partShift = facing.dir * 4;
      hairEl = inkPath(
        `M ${cx - radius + 1} ${cy - 6} C ${cx - radius} ${
          cy - radius - 8
        }, ${cx + radius} ${cy - radius - 8}, ${cx + radius - 1} ${
          cy - 6
        } Q ${round2(cx + 8 + partShift)} ${cy - 14}, ${round2(
          cx - 6 + partShift
        )} ${cy - 11} Q ${round2(cx - 14 + partShift)} ${cy - 14}, ${
          cx - radius + 1
        } ${cy - 6} Z`,
        hairColor,
        { strokeWidth: 2.2 }
      );
    } else if (hairStyle === 'slick') {
      hairEl = inkPath(
        `M ${cx - radius + 2} ${cy - 9} C ${cx - radius + 4} ${
          cy - radius - 5
        }, ${cx + radius - 4} ${cy - radius - 5}, ${cx + radius - 2} ${
          cy - 9
        } Q ${round2(cx + facing.dir * 4)} ${cy - 16}, ${
          cx - radius + 2
        } ${cy - 9} Z`,
        hairColor,
        { strokeWidth: 2 }
      );
    } else if (hairStyle === 'short') {
      hairEl = inkPath(
        `M ${cx - radius + 2} ${cy - 10} C ${cx - 14} ${cy - radius - 4}, ${
          cx + 14
        } ${cy - radius - 4}, ${cx + radius - 2} ${cy - 10} Q ${round2(
          cx + facing.dir * 3
        )} ${cy - 15}, ${cx - radius + 2} ${cy - 10} Z`,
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
    facing,
    { inkOutline, cabinetDark, stampRed, statYellow }
  );

  const tiltTransform =
    headTilt && headTilt !== 0
      ? svgTransform({
          rotate: headTilt,
          pivotX: cx,
          pivotY: round2(cy + radius * 0.85),
        })
      : undefined;

  return svgEl(
    'g',
    {
      'data-part': 'head',
      'data-expression': expression,
      'data-facing': facing.angle,
      'data-speaking': isSpeaking ? 'true' : 'false',
      'data-mouth-frame': String(mouthPhase),
      transform: tiltTransform || undefined,
    },
    [
      defs,
      headCircle,
      ...eyes,
      ...brows,
      glassesGroup,
      mouthEl,
      mustacheEl,
      sweatdrop,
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
  facing: FacingMetrics,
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
  const dirShift = facing.dir * (facing.isSide ? 5 : facing.isThreeQuarter ? 2.5 : 0);

  if (style === 'brodie') {
    const brimLeft = round2(cx - r - 9 + (facing.dir > 0 ? 4 : -2));
    const brimRight = round2(cx + r + 9 + (facing.dir < 0 ? -4 : 2));
    parts.push(
      inkPath(
        `M ${cx - r + 4} ${cy - 10} C ${cx - r + 5} ${cy - r - 6}, ${
          cx + r - 5
        } ${cy - r - 6}, ${cx + r - 4} ${cy - 10} Z`,
        baseColor,
        { strokeWidth: 2.5 }
      ),
      inkPath(
        `M ${brimLeft} ${cy - 10} Q ${round2(cx + dirShift)} ${
          cy - 15
        }, ${brimRight} ${cy - 10} Q ${round2(cx + dirShift)} ${
          cy - 6
        }, ${brimLeft} ${cy - 10} Z`,
        baseColor,
        { strokeWidth: 2.5 }
      )
    );
  } else if (style === 'stahlhelm') {
    const backFlare = facing.isSide ? facing.dir * -4 : 0;
    parts.push(
      inkPath(
        `M ${round2(cx - r - 5 + backFlare)} ${cy - 2} L ${cx - r + 1} ${
          cy - 13
        } C ${cx - r + 2} ${cy - r - 7}, ${cx + r - 2} ${cy - r - 7}, ${
          cx + r - 1
        } ${cy - 13} L ${round2(cx + r + 5 + backFlare)} ${cy - 2} Q ${
          cx + r - 2
        } ${cy - 5}, ${cx + r - 4} ${cy - 10} Q ${round2(
          cx + dirShift * 0.6
        )} ${cy - 14}, ${cx - r + 4} ${cy - 10} Q ${cx - r + 2} ${cy - 5}, ${
          round2(cx - r - 5 + backFlare)
        } ${cy - 2} Z`,
        cabinetDark,
        { strokeWidth: 2.6 }
      )
    );
  } else if (style === 'polish_wz31') {
    parts.push(
      inkPath(
        `M ${cx - r - 2} ${cy - 8} C ${cx - r - 1} ${cy - r - 8}, ${
          cx + r + 1
        } ${cy - r - 8}, ${cx + r + 2} ${cy - 8} Q ${round2(
          cx + dirShift * 0.5
        )} ${cy - 13}, ${cx - r - 2} ${cy - 8} Z`,
        baseColor,
        { strokeWidth: 2.6 }
      )
    );
  } else if (style === 'campaign') {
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
        `M ${cx - r - 10} ${cy - 10} Q ${round2(cx + dirShift)} ${
          cy - 14
        }, ${cx + r + 10} ${cy - 10} Q ${round2(cx + dirShift)} ${
          cy - 7
        }, ${cx - r - 10} ${cy - 10} Z`,
        TOKENS.colors.khakiBrown,
        { strokeWidth: 2.4 }
      )
    );
  } else if (style === 'peaked_cap') {
    const visorL = facing.isSide && facing.dir > 0 ? cx + 1 : cx - r + 1;
    const visorR = facing.isSide && facing.dir < 0 ? cx - 1 : cx + r - 1;
    const visorProtrude = facing.isSide ? facing.dir * 8 : 0;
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
        `M ${round2(visorL + Math.min(0, visorProtrude))} ${
          cy - 11
        } Q ${round2(cx + dirShift)} ${cy - 6}, ${round2(
          visorR + Math.max(0, visorProtrude)
        )} ${cy - 11} Q ${round2(cx + dirShift)} ${cy - 13}, ${round2(
          visorL + Math.min(0, visorProtrude)
        )} ${cy - 11} Z`,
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
        `M ${cx - r - 7} ${cy - 13} Q ${round2(cx + dirShift)} ${
          cy - 15
        }, ${cx + r + 7} ${cy - 13} Q ${round2(cx + dirShift)} ${
          cy - 11
        }, ${cx - r - 7} ${cy - 13} Z`,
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
      svgEl('circle', {
        cx: cx - 19,
        cy: round2(cy - r - 9),
        r: 2.4,
        fill: statYellow,
        stroke: inkOutline,
        'stroke-width': 1.2,
      }),
      svgEl('circle', {
        cx,
        cy: round2(cy - r - 13),
        r: 2.8,
        fill: stampRed,
        stroke: inkOutline,
        'stroke-width': 1.2,
      }),
      svgEl('circle', {
        cx: cx + 19,
        cy: round2(cy - r - 9),
        r: 2.4,
        fill: statYellow,
        stroke: inkOutline,
        'stroke-width': 1.2,
      })
    );
  }

  // Nation flag badge positioned cleanly per facing angle
  if (
    flagCode &&
    (style === 'brodie' ||
      style === 'stahlhelm' ||
      style === 'polish_wz31' ||
      style === 'peaked_cap')
  ) {
    const flagY =
      style === 'peaked_cap' ? round2(cy - r - 4) : round2(cy - r + 2);
    const patchShift =
      facing.isSide
        ? facing.dir * 8
        : facing.isThreeQuarter
        ? facing.dir * 10
        : 0;
    const patchW = facing.isSide ? 11 : 14;
    parts.push(
      renderFlag(flagCode, {
        x: round2(cx - patchW / 2 + patchShift),
        y: flagY,
        width: patchW,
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
  armPose?: ArmPose;
  leftArmPose?: ArmPose;
  rightArmPose?: ArmPose;
  facingAngle?: FacingAngle;
  frameIndex?: number;
  fps?: number;
  shoulderY?: number;
  halfWidth?: number;
  holdingItem?: 'telegram' | 'pointer' | 'baton' | 'none';
  /** Controls layering so `'facepalm'` arms render in front of the head */
  layer?: 'all' | 'back' | 'front';
}

function defaultPosesFromState(state: CharacterState): {
  left: ArmPose;
  right: ArmPose;
} {
  switch (state) {
    case 'pointing':
      return { left: 'relaxed', right: 'pointing_forward' };
    case 'saluting':
      return { left: 'relaxed', right: 'salute' };
    case 'holding_paper':
      return { left: 'relaxed_out', right: 'holding_paper' };
    case 'marching':
      return { left: 'running_pump', right: 'running_pump' };
    case 'talking':
      return { left: 'relaxed_out', right: 'pointing_up' };
    case 'idle':
    default:
      return { left: 'relaxed', right: 'relaxed' };
  }
}

interface ArmCurveSpec {
  d: string;
  handX: number;
  handY: number;
}

function buildArmCurve(
  side: -1 | 1,
  pose: ArmPose,
  sx: number,
  sy: number,
  timeSec: number,
  facing: FacingMetrics
): ArmCurveSpec {
  const talkSway = oscillate(timeSec, 0.45, 3.5, side < 0 ? 0.15 : 0);
  const franticWave = oscillate(timeSec, 0.24, 9, side < 0 ? 0.1 : 0);
  const runPump = oscillate(timeSec, 0.34, 13, side < 0 ? 0.17 : 0);
  // Flip reach direction smoothly if character is in pure side profile
  const dirBias = facing.isSide ? facing.dir : side;

  switch (pose) {
    case 'relaxed_out': {
      const ex = round2(sx + side * 12);
      const ey = round2(sy + 12);
      const hx = round2(sx + side * 16);
      const hy = round2(sy + 26 + talkSway * 0.4);
      return { d: `M ${sx} ${sy} Q ${ex} ${ey}, ${hx} ${hy}`, handX: hx, handY: hy };
    }
    case 'head_scratch': {
      const ex = round2(sx + side * 22);
      const ey = round2(sy - 10);
      const hx = round2(sx - side * 2 + facing.shiftX * 0.4);
      const hy = round2(sy - 32);
      return { d: `M ${sx} ${sy} Q ${ex} ${ey}, ${hx} ${hy}`, handX: hx, handY: hy };
    }
    case 'chin_think': {
      const ex = round2(sx + side * 16);
      const ey = round2(sy + 6);
      const hx = round2(facing.shiftX * 0.5 + side * 4);
      const hy = round2(sy - 13);
      return { d: `M ${sx} ${sy} Q ${ex} ${ey}, ${hx} ${hy}`, handX: hx, handY: hy };
    }
    case 'hands_on_hips': {
      const ex = round2(sx + side * 20);
      const ey = round2(sy + 16);
      const hx = round2(sx + side * 1);
      const hy = round2(sy + 33);
      return { d: `M ${sx} ${sy} Q ${ex} ${ey}, ${hx} ${hy}`, handX: hx, handY: hy };
    }
    case 'pointing_up': {
      const ex = round2(sx + dirBias * 18);
      const ey = round2(sy - 4);
      const hx = round2(sx + dirBias * 14);
      const hy = round2(sy - 28 + talkSway);
      return { d: `M ${sx} ${sy} Q ${ex} ${ey}, ${hx} ${hy}`, handX: hx, handY: hy };
    }
    case 'pointing_forward': {
      const ex = round2(sx + dirBias * 18);
      const ey = round2(sy - 2);
      const hx = round2(sx + dirBias * 33);
      const hy = round2(sy - 9);
      return { d: `M ${sx} ${sy} Q ${ex} ${ey}, ${hx} ${hy}`, handX: hx, handY: hy };
    }
    case 'frantic_wave': {
      const ex = round2(sx + side * 20);
      const ey = round2(sy - 14);
      const hx = round2(sx + side * 18 + franticWave * 0.7);
      const hy = round2(sy - 36 + Math.abs(franticWave) * 0.5);
      return { d: `M ${sx} ${sy} Q ${ex} ${ey}, ${hx} ${hy}`, handX: hx, handY: hy };
    }
    case 'holding_paper': {
      const ex = round2(sx + dirBias * 13);
      const ey = round2(sy + 12);
      const hx = round2(sx + dirBias * 20);
      const hy = round2(sy + 2);
      return { d: `M ${sx} ${sy} Q ${ex} ${ey}, ${hx} ${hy}`, handX: hx, handY: hy };
    }
    case 'holding_rifle': {
      const hx = side < 0 ? round2(-4 + facing.shiftX * 0.4) : round2(10 + facing.shiftX * 0.4);
      const hy = side < 0 ? round2(sy + 14) : round2(sy + 20);
      const ex = round2(sx + side * 8);
      const ey = round2(sy + 16);
      return { d: `M ${sx} ${sy} Q ${ex} ${ey}, ${hx} ${hy}`, handX: hx, handY: hy };
    }
    case 'salute': {
      const ex = round2(sx + side * 19);
      const ey = round2(sy - 12);
      const hx = round2(side * 10 + facing.shiftX * 0.5);
      const hy = round2(sy - 37);
      return { d: `M ${sx} ${sy} Q ${ex} ${ey}, ${hx} ${hy}`, handX: hx, handY: hy };
    }
    case 'facepalm': {
      const ex = round2(sx + side * 18);
      const ey = round2(sy - 9);
      const hx = round2(facing.shiftX * 0.8 + side * 1.5);
      const hy = round2(sy - 31);
      return { d: `M ${sx} ${sy} Q ${ex} ${ey}, ${hx} ${hy}`, handX: hx, handY: hy };
    }
    case 'shrug': {
      const ex = round2(sx + side * 12);
      const ey = round2(sy + 18);
      const hx = round2(sx + side * 24);
      const hy = round2(sy + 2);
      return { d: `M ${sx} ${sy} Q ${ex} ${ey}, ${hx} ${hy}`, handX: hx, handY: hy };
    }
    case 'running_pump': {
      const ex = round2(sx + dirBias * 14);
      const ey = round2(sy + 14 + runPump * 0.5);
      const hx = round2(sx + dirBias * 18);
      const hy = round2(sy + 3 + runPump);
      return { d: `M ${sx} ${sy} Q ${ex} ${ey}, ${hx} ${hy}`, handX: hx, handY: hy };
    }
    case 'relaxed':
    default: {
      const ex = round2(sx + side * 7);
      const ey = round2(sy + 13);
      const hx = round2(sx + side * 9);
      const hy = round2(sy + 25);
      return { d: `M ${sx} ${sy} Q ${ex} ${ey}, ${hx} ${hy}`, handX: hx, handY: hy };
    }
  }
}

/**
 * Renders expressive quadratic-Bezier OverSimplified arms + peach hands supporting all 14 `ArmPose`
 * values, independent `leftArmPose`/`rightArmPose`, and all 5 `facingAngle` orientations.
 */
export function renderStickArms(opts: StickArmsOptions): string {
  const {
    state,
    armPose,
    leftArmPose,
    rightArmPose,
    facingAngle = 'front',
    frameIndex = 0,
    fps = TOKENS.timing.fps,
    shoulderY = -38,
    halfWidth = 18,
    holdingItem = 'none',
    layer = 'all',
  } = opts;

  const facing = getFacingMetrics(facingAngle);
  const scaledHalfW = round2(halfWidth * facing.torsoWidthScale);
  const defaults = defaultPosesFromState(state);
  const resolvedLeft = leftArmPose ?? armPose ?? defaults.left;
  const resolvedRight = rightArmPose ?? armPose ?? defaults.right;

  const includeLeft =
    layer === 'all' ||
    (layer === 'front' ? resolvedLeft === 'facepalm' : resolvedLeft !== 'facepalm');
  const includeRight =
    layer === 'all' ||
    (layer === 'front' ? resolvedRight === 'facepalm' : resolvedRight !== 'facepalm');

  if (!includeLeft && !includeRight) {
    return '';
  }

  const { inkOutline, skinPeach, envelopeCream, waxRed } = TOKENS.colors;
  const timeSec = frameIndex / Math.max(1, fps);

  const lx0 = -scaledHalfW;
  const rx0 = scaledHalfW;

  const leftSpec = buildArmCurve(-1, resolvedLeft, lx0, shoulderY, timeSec, facing);
  const rightSpec = buildArmCurve(1, resolvedRight, rx0, shoulderY, timeSec, facing);

  const parts: string[] = [];
  if (includeLeft) {
    parts.push(
      svgEl('path', {
        d: leftSpec.d,
        fill: 'none',
        ...inkStrokeAttrs({ strokeWidth: 3.6 }),
      })
    );
  }
  if (includeRight) {
    parts.push(
      svgEl('path', {
        d: rightSpec.d,
        fill: 'none',
        ...inkStrokeAttrs({ strokeWidth: 3.6 }),
      })
    );
  }

  // Held paper / telegram on whichever arm is holding_paper (preferring right if symmetric)
  const paperHand =
    includeRight && resolvedRight === 'holding_paper'
      ? rightSpec
      : includeLeft && resolvedLeft === 'holding_paper'
      ? leftSpec
      : null;

  if (paperHand || (includeRight && holdingItem === 'telegram')) {
    const target = paperHand ?? rightSpec;
    parts.push(
      svgEl(
        'g',
        {
          'data-part': 'held-telegram',
          transform: svgTransform({ x: target.handX, y: target.handY, rotate: -14 }),
        },
        [
          svgEl('rect', {
            x: -8,
            y: -15,
            width: 24,
            height: 16,
            rx: 1.5,
            fill: envelopeCream,
            ...inkStrokeAttrs({ strokeWidth: 1.8 }),
          }),
          svgEl('path', {
            d: 'M -8 -15 L 4 -6 L 16 -15',
            fill: 'none',
            stroke: inkOutline,
            'stroke-width': 1.4,
          }),
          svgEl('circle', {
            cx: 4,
            cy: -6,
            r: 2.7,
            fill: waxRed,
            stroke: inkOutline,
            'stroke-width': 1,
          }),
        ]
      )
    );
  } else if (
    includeRight &&
    holdingItem === 'pointer' &&
    (resolvedRight === 'pointing_forward' || resolvedRight === 'pointing_up')
  ) {
    const dirSign = facing.isSide ? facing.dir : 1;
    parts.push(
      svgEl('line', {
        x1: rightSpec.handX,
        y1: rightSpec.handY,
        x2: round2(rightSpec.handX + dirSign * 22),
        y2: round2(rightSpec.handY - 12),
        stroke: '#5C3A21',
        'stroke-width': 2.6,
        'stroke-linecap': 'round',
      })
    );
  } else if (includeRight && holdingItem === 'baton') {
    const dirSign = facing.isSide ? facing.dir : 1;
    parts.push(
      svgEl('line', {
        x1: rightSpec.handX,
        y1: rightSpec.handY,
        x2: round2(rightSpec.handX + dirSign * 14),
        y2: round2(rightSpec.handY - 10),
        stroke: TOKENS.colors.statYellow,
        'stroke-width': 3,
        'stroke-linecap': 'round',
      })
    );
  }

  const renderHand = (spec: ArmCurveSpec, pose: ArmPose, side: -1 | 1): string => {
    if (pose === 'facepalm') {
      return svgEl(
        'g',
        {
          'data-part': 'facepalm-hand',
          transform: svgTransform({ x: spec.handX, y: spec.handY, rotate: side * -12 }),
        },
        [
          svgEl('ellipse', {
            cx: 0,
            cy: -1,
            rx: 5.2,
            ry: 6.6,
            fill: skinPeach,
            stroke: inkOutline,
            'stroke-width': 1.9,
          }),
          svgEl('line', {
            x1: -1.8,
            y1: -6.5,
            x2: -1.8,
            y2: -2.2,
            stroke: inkOutline,
            'stroke-width': 1.2,
            'stroke-linecap': 'round',
          }),
          svgEl('line', {
            x1: 1.6,
            y1: -6.5,
            x2: 1.6,
            y2: -2.2,
            stroke: inkOutline,
            'stroke-width': 1.2,
            'stroke-linecap': 'round',
          }),
        ]
      );
    }
    const r = pose === 'shrug' ? 4.3 : 3.8;
    return svgEl('circle', {
      cx: spec.handX,
      cy: spec.handY,
      r,
      fill: skinPeach,
      stroke: inkOutline,
      'stroke-width': 1.8,
    });
  };

  if (includeLeft) {
    parts.push(renderHand(leftSpec, resolvedLeft, -1));
  }
  if (includeRight) {
    parts.push(renderHand(rightSpec, resolvedRight, 1));
  }

  return svgEl(
    'g',
    {
      'data-part': 'arms',
      'data-arm-layer': layer !== 'all' ? layer : undefined,
      'data-left-arm': includeLeft ? resolvedLeft : undefined,
      'data-right-arm': includeRight ? resolvedRight : undefined,
    },
    parts
  );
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

export interface CensoredImpactOverlayOptions {
  cx?: number;
  headCy?: number;
  torsoCy?: number;
  helmetStyle?: HelmetStyle;
  uniformColor?: string;
  flagCode?: string;
  facingAngle?: FacingAngle;
}

/**
 * Renders a YouTube-safe stylized cartoon censorship overlay (`'head_blur' | 'mosaic_head' | 'torso_blur'`)
 * so slapstick historical impact moments stay funny and readable in silhouette while obscured.
 */
export function renderCensoredImpactOverlay(
  kind: CensoredImpactKind | undefined,
  opts: CensoredImpactOverlayOptions = {}
): string {
  if (!kind || kind === 'none') return '';

  const {
    cx = 0,
    headCy = -88,
    torsoCy = -44,
    helmetStyle = 'none',
    uniformColor = TOKENS.colors.khakiOlive,
    flagCode,
    facingAngle = 'front',
  } = opts;

  const { inkOutline, cabinetDark, stampRed, statYellow } = TOKENS.colors;

  if (kind === 'torso_blur') {
    return svgEl(
      'g',
      {
        'data-part': 'censored-impact',
        'data-censored-kind': 'torso_blur',
      },
      [
        renderCensorPatch({
          kind: 'censor_patch',
          variant: 'blur_splat',
          x: cx,
          y: torsoCy,
          scale: 0.72,
        }),
      ]
    );
  }

  // 'head_blur' or 'mosaic_head'
  const neckSmoke = svgEl(
    'g',
    { 'data-part': 'neck-blast-smoke' },
    [
      inkPath(
        `M ${cx - 10} ${headCy + 22} L ${cx - 6} ${headCy + 14} L ${cx} ${
          headCy + 19
        } L ${cx + 6} ${headCy + 13} L ${cx + 10} ${headCy + 22} Z`,
        TOKENS.colors.cartoonCrimson,
        { strokeWidth: 1.8 }
      ),
      svgEl('circle', {
        cx: cx - 12,
        cy: headCy + 12,
        r: 6,
        fill: '#94A3B8',
        opacity: 0.72,
      }),
      svgEl('circle', {
        cx: cx + 11,
        cy: headCy + 10,
        r: 5.5,
        fill: '#CBD5E1',
        opacity: 0.72,
      }),
    ]
  );

  const patchVariant = kind === 'mosaic_head' ? 'mosaic_grid' : 'blur_splat';
  const patchEl = renderCensorPatch({
    kind: 'censor_patch',
    variant: patchVariant,
    x: cx,
    y: headCy,
    scale: kind === 'mosaic_head' ? 0.94 : 0.92,
  });

  // Flying tilted helmet/cap knocked askew above the blast for unmistakable OverSimplified comedy
  const flyingStyle: HelmetStyle =
    helmetStyle === 'none' ? 'peaked_cap' : helmetStyle;
  const facing = getFacingMetrics(facingAngle);
  const flyingHeadgear = svgEl(
    'g',
    {
      'data-part': 'flying-headgear',
      transform: svgTransform({
        x: round2(cx + 16),
        y: round2(headCy - 24),
        rotate: 32,
        scale: 0.88,
      }),
    },
    [
      renderHeadgear(0, 14, 19, flyingStyle, flagCode, uniformColor, facing, {
        inkOutline,
        cabinetDark,
        stampRed,
        statYellow,
      }),
    ]
  );

  return svgEl(
    'g',
    {
      'data-part': 'censored-impact',
      'data-censored-kind': kind,
    },
    [neckSmoke, patchEl, flyingHeadgear]
  );
}

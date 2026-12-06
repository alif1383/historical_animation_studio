import { TOKENS, svgUrl } from '../../theme/tokens';
import {
  inkPath,
  inkStrokeAttrs,
  round2,
  svgEl,
  svgTransform,
} from '../../engine/svgUtils';
import type { PropRenderOptions } from './types';

/**
 * Renders a top-down twin-engine historical bomber / aircraft (`'bomber_plane'`)
 * oriented facing `+X` (right, 0 deg) so tangent rotation along map flight paths aligns cleanly.
 */
export function renderBomberPlane(
  options: Partial<PropRenderOptions> = {}
): string {
  const {
    variant = 'allied',
    color,
    secondaryColor,
    frameIndex = 0,
  } = options;

  const isAxis = variant === 'axis';
  const hullColor =
    color ?? (isAxis ? TOKENS.colors.germanyGrey : '#7A8268');
  const wingShade = secondaryColor ?? '#5A614D';
  const { inkOutline, pureWhite, stampRed, navyUniform } = TOKENS.colors;

  const propSpin = (frameIndex % 2) === 0 ? 10 : -10;

  // Swept main wings (spanning Y: -44..44, nose at +X: 34)
  const wings = inkPath(
    'M 12 -44 L 2 -44 L -12 -6 L -12 6 L 2 44 L 12 44 L 16 7 L 16 -7 Z',
    hullColor,
    { strokeWidth: 2.3 }
  );

  // Wing leading-edge shading strip
  const wingEdge = svgEl('path', {
    d: 'M 8 -40 L 13 -6 M 8 40 L 13 6',
    fill: 'none',
    stroke: wingShade,
    'stroke-width': 3,
    'stroke-linecap': 'round',
  });

  // Tail stabilizer
  const tail = inkPath(
    'M -24 -16 L -32 -16 L -35 0 L -32 16 L -24 16 L -20 4 L -20 -4 Z',
    hullColor,
    { strokeWidth: 2.1 }
  );

  // Twin engine nacelles + spinning propellers
  const engines = svgEl('g', { 'data-part': 'engines' }, [
    svgEl('rect', {
      x: 4,
      y: -22,
      width: 17,
      height: 7,
      rx: 2.5,
      fill: '#374151',
      ...inkStrokeAttrs({ strokeWidth: 1.8 }),
    }),
    svgEl('rect', {
      x: 4,
      y: 15,
      width: 17,
      height: 7,
      rx: 2.5,
      fill: '#374151',
      ...inkStrokeAttrs({ strokeWidth: 1.8 }),
    }),
    // Prop blur lines
    svgEl('line', {
      x1: 23,
      y1: round2(-18.5 - propSpin),
      x2: 23,
      y2: round2(-18.5 + propSpin),
      stroke: pureWhite,
      'stroke-width': 2.2,
      'stroke-linecap': 'round',
      opacity: 0.85,
    }),
    svgEl('line', {
      x1: 23,
      y1: round2(18.5 - propSpin),
      x2: 23,
      y2: round2(18.5 + propSpin),
      stroke: pureWhite,
      'stroke-width': 2.2,
      'stroke-linecap': 'round',
      opacity: 0.85,
    }),
  ]);

  // Fuselage + glass nose/cockpit
  const fuselage = svgEl('g', { 'data-part': 'fuselage' }, [
    inkPath(
      'M -34 -3 L 18 -6 C 32 -5, 36 -2, 36 0 C 36 2, 32 5, 18 6 L -34 3 Z',
      hullColor,
      { strokeWidth: 2.4 }
    ),
    // Cockpit canopy
    svgEl('ellipse', {
      cx: 15,
      cy: 0,
      rx: 7,
      ry: 3.4,
      fill: '#93C5FD',
      stroke: inkOutline,
      'stroke-width': 1.4,
    }),
    // Nose bombardier glass
    svgEl('ellipse', {
      cx: 30,
      cy: 0,
      rx: 3.6,
      ry: 2.5,
      fill: '#BFDBFE',
      stroke: inkOutline,
      'stroke-width': 1.2,
    }),
  ]);

  // Wing insignia (RAF roundels vs Axis cross)
  const insignia = isAxis
    ? svgEl('g', { 'data-part': 'axis-cross' }, [
        svgEl('path', {
          d: 'M 4 -33 L 10 -33 M 7 -36 L 7 -30',
          stroke: inkOutline,
          'stroke-width': 2.6,
        }),
        svgEl('path', {
          d: 'M 4 33 L 10 33 M 7 30 L 7 36',
          stroke: inkOutline,
          'stroke-width': 2.6,
        }),
      ])
    : svgEl('g', { 'data-part': 'allied-roundels' }, [
        svgEl('circle', { cx: 6, cy: -31, r: 5.5, fill: navyUniform, stroke: inkOutline, 'stroke-width': 1 }),
        svgEl('circle', { cx: 6, cy: -31, r: 3.6, fill: pureWhite }),
        svgEl('circle', { cx: 6, cy: -31, r: 1.8, fill: stampRed }),
        svgEl('circle', { cx: 6, cy: 31, r: 5.5, fill: navyUniform, stroke: inkOutline, 'stroke-width': 1 }),
        svgEl('circle', { cx: 6, cy: 31, r: 3.6, fill: pureWhite }),
        svgEl('circle', { cx: 6, cy: 31, r: 1.8, fill: stampRed }),
      ]);

  const inner = svgEl(
    'g',
    {
      'data-prop': 'bomber_plane',
      'data-variant': variant,
      filter: svgUrl(TOKENS.filters.ids.dropShadow),
    },
    [wings, wingEdge, tail, engines, fuselage, insignia]
  );

  const transform = svgTransform({
    x: options.x,
    y: options.y,
    scale: options.scale,
    rotate: options.rotate,
    flipX: options.flipX,
  });
  return transform || options.id || options.opacity !== undefined
    ? svgEl(
        'g',
        { id: options.id, transform: transform || undefined, opacity: options.opacity },
        inner
      )
    : inner;
}

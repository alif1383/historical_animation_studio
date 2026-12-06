import { TOKENS, svgUrl } from '../../theme/tokens';
import { escapeXml, round2, svgEl } from '../../engine/svgUtils';
import type { BackdropRenderOptions } from './types';

let infoGradCounter = 0;

/**
 * Renders a crisp white / light graphic studio backdrop (`'infographic_backdrop'`)
 * for troop counts, scale comparisons, and bold stat callouts.
 */
export function renderInfographicBackdrop(
  options: Partial<BackdropRenderOptions> = {}
): string {
  const width = options.width ?? TOKENS.canvas.width;
  const height = options.height ?? TOKENS.canvas.height;
  const bg = options.primaryColor ?? TOKENS.colors.pureWhite;
  const gridColor = options.secondaryColor ?? '#CBD5E1';
  const gradId = `info-studio-glow-${++infoGradCounter}`;

  const defs = svgEl('defs', {}, [
    svgEl('radialGradient', { id: gradId, cx: '50%', cy: '48%', r: '62%' }, [
      svgEl('stop', { offset: '0%', 'stop-color': bg }),
      svgEl('stop', { offset: '100%', 'stop-color': '#F1F5F9' }),
    ]),
  ]);

  const lines: string[] = [];
  const step = 45;
  for (let gx = step; gx < width; gx += step) {
    lines.push(
      svgEl('line', {
        x1: gx,
        y1: 0,
        x2: gx,
        y2: height,
        stroke: gridColor,
        'stroke-width': 1,
        opacity: 0.45,
      })
    );
  }
  for (let gy = step; gy < height; gy += step) {
    lines.push(
      svgEl('line', {
        x1: 0,
        y1: gy,
        x2: width,
        y2: gy,
        stroke: gridColor,
        'stroke-width': 1,
        opacity: 0.45,
      })
    );
  }

  // Subtle floor baseline ellipse for troop formation grounding
  const floorBand = svgEl('ellipse', {
    cx: round2(width / 2),
    cy: round2(height * 0.72),
    rx: round2(width * 0.44),
    ry: 28,
    fill: '#E2E8F0',
    opacity: 0.65,
  });

  const labelEl = options.wallLabel
    ? svgEl(
        'text',
        {
          x: round2(width / 2),
          y: 138,
          'text-anchor': 'middle',
          'font-family': TOKENS.typography.fontFamilyDisplay,
          'font-size': 22,
          'font-weight': '900',
          fill: TOKENS.colors.slatePanel,
          opacity: 0.85,
        },
        escapeXml(options.wallLabel.toUpperCase())
      )
    : '';

  return svgEl('g', { 'data-backdrop': 'infographic_backdrop' }, [
    defs,
    svgEl('rect', {
      x: 0,
      y: 0,
      width,
      height,
      fill: svgUrl(gradId),
    }),
    svgEl('g', { 'data-part': 'studio-grid' }, lines),
    floorBand,
    labelEl,
  ]);
}

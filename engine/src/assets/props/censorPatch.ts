import { TOKENS, svgUrl } from '../../theme/tokens';
import type { CensorPatchVariant } from '../../engine/schema';
import {
  escapeXml,
  inkStrokeAttrs,
  round2,
  svgEl,
  svgTransform,
} from '../../engine/svgUtils';
import type { PropRenderOptions } from './types';

function renderBlurredImpactCore(crimsonColor: string): string {
  const { explosionOrange, cabinetGrey } = TOKENS.colors;

  return svgEl(
    'g',
    {
      'data-part': 'blurred-impact-core',
      filter: svgUrl(TOKENS.filters.ids.censorBlur),
    },
    [
      // Soft cartoon impact smoke puffs
      svgEl('circle', { cx: -16, cy: -8, r: 15, fill: cabinetGrey, opacity: 0.72 }),
      svgEl('circle', { cx: 18, cy: 6, r: 14, fill: '#94A3B8', opacity: 0.72 }),
      svgEl('circle', { cx: 6, cy: -16, r: 12, fill: '#475569', opacity: 0.68 }),
      // Stylized 2D cartoon crimson splatter
      svgEl('path', {
        d: 'M -24 -4 C -28 -18, -10 -26, 2 -18 C 16 -28, 30 -14, 24 0 C 32 12, 16 26, 2 20 C -12 28, -28 16, -24 -4 Z',
        fill: crimsonColor,
        opacity: 0.92,
      }),
      svgEl('circle', { cx: -26, cy: 14, r: 6.5, fill: crimsonColor, opacity: 0.88 }),
      svgEl('circle', { cx: 26, cy: -14, r: 5.5, fill: crimsonColor, opacity: 0.88 }),
      svgEl('circle', { cx: 0, cy: 0, r: 9, fill: explosionOrange, opacity: 0.65 }),
    ]
  );
}

function renderMosaicGridCore(
  cols: number,
  rows: number,
  tileSize: number,
  crimsonColor: string
): string {
  const { skinPeach, censorBar, cabinetGrey } = TOKENS.colors;
  const palette = [
    crimsonColor,
    censorBar,
    '#94A3B8',
    skinPeach,
    crimsonColor,
    cabinetGrey,
    '#DC2626',
  ];

  const totalW = cols * tileSize;
  const totalH = rows * tileSize;
  const startX = round2(-totalW / 2);
  const startY = round2(-totalH / 2);

  const tiles: string[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = (r * 5 + c * 3 + (r % 2)) % palette.length;
      tiles.push(
        svgEl('rect', {
          x: round2(startX + c * tileSize),
          y: round2(startY + r * tileSize),
          width: tileSize,
          height: tileSize,
          fill: palette[idx],
          stroke: '#1E293B',
          'stroke-width': 0.8,
          opacity: 0.94,
        })
      );
    }
  }

  return svgEl('g', { 'data-part': 'mosaic-grid-core' }, [
    ...tiles,
    svgEl('rect', {
      x: startX,
      y: startY,
      width: totalW,
      height: totalH,
      rx: 2,
      fill: 'none',
      ...inkStrokeAttrs({ strokeWidth: 2 }),
    }),
  ]);
}

/**
 * Renders a YouTube-safe stylized censored historical impact patch (`'censor_patch'`):
 * - `'blur_splat'` (default): Frosted translucent halo + `#censor-blur` cartoon crimson splatter & smoke puffs
 * - `'mosaic_grid'`: Chunky pixel-mosaic censor grid in crimson/skin/charcoal/smoke tones
 * - `'censored_bar'`: Blurred cartoon impact underneath a bold tilted dark bar (`text ?? 'CENSORED'`)
 */
export function renderCensorPatch(
  options: Partial<PropRenderOptions> = {}
): string {
  const variant = (options.variant ?? 'blur_splat') as CensorPatchVariant;
  const crimson = options.color ?? TOKENS.colors.cartoonCrimson;
  const { censorFrost, censorBar, censorTape, pureWhite } = TOKENS.colors;

  let inner = '';

  if (variant === 'mosaic_grid') {
    inner = svgEl(
      'g',
      {
        'data-prop': 'censor_patch',
        'data-variant': 'mosaic_grid',
        filter: svgUrl(TOKENS.filters.ids.stickerShadow),
      },
      [renderMosaicGridCore(6, 5, 11, crimson)]
    );
  } else if (variant === 'censored_bar') {
    const label = (options.text ?? 'CENSORED').trim().toUpperCase();
    const barW = round2(Math.max(108, label.length * 12.5 + 28));
    const barH = 30;
    const halfW = round2(barW / 2);
    const halfH = round2(barH / 2);

    inner = svgEl(
      'g',
      {
        'data-prop': 'censor_patch',
        'data-variant': 'censored_bar',
      },
      [
        svgEl('ellipse', {
          cx: 0,
          cy: 0,
          rx: 42,
          ry: 32,
          fill: censorFrost,
          opacity: 0.35,
        }),
        renderBlurredImpactCore(crimson),
        svgEl(
          'g',
          {
            'data-part': 'censored-bar',
            transform: 'rotate(-7)',
            filter: svgUrl(TOKENS.filters.ids.stickerShadow),
          },
          [
            svgEl('rect', {
              x: -halfW,
              y: -halfH,
              width: barW,
              height: barH,
              rx: 3,
              fill: censorBar,
              stroke: censorTape,
              'stroke-width': 2.5,
            }),
            svgEl(
              'text',
              {
                x: 0,
                y: 6,
                'text-anchor': 'middle',
                'font-family': TOKENS.typography.fontFamilyDisplay,
                'font-size': 18,
                'font-weight': '900',
                'letter-spacing': '1.6',
                fill: pureWhite,
              },
              escapeXml(label)
            ),
          ]
        ),
      ]
    );
  } else {
    // 'blur_splat' (default)
    inner = svgEl(
      'g',
      {
        'data-prop': 'censor_patch',
        'data-variant': 'blur_splat',
      },
      [
        svgEl('ellipse', {
          cx: 0,
          cy: 0,
          rx: 44,
          ry: 36,
          fill: censorFrost,
          opacity: 0.42,
        }),
        renderBlurredImpactCore(crimson),
        svgEl('ellipse', {
          cx: 0,
          cy: 0,
          rx: 42,
          ry: 34,
          fill: 'none',
          stroke: censorFrost,
          'stroke-width': 2,
          'stroke-dasharray': '5 4',
          opacity: 0.65,
        }),
      ]
    );
  }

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

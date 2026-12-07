import { TOKENS } from '../theme/tokens';
import { svgEl } from './svgUtils';

export interface FilterRenderOptions {
  /** Additional `<mask>`, `<clipPath>`, or `<linearGradient>` definitions injected by layers */
  extraDefs?: string[];
}

/**
 * Renders the top-level `<defs>` block for the Animated History Studio engine:
 * - `#map-relief`: Shaded topographic relief filter (`feTurbulence` + `feDiffuseLighting` azimuth 315, elevation 48)
 * - `#drop-shadow`: Soft depth shadow for cards, planes, and subtitles
 * - `#sticker-shadow`: Tight crisp shadow for pill banners and HUD stamps
 */
export function renderEngineDefs(options: FilterRenderOptions = {}): string {
  const relief = TOKENS.filters.mapRelief;
  const ds = TOKENS.filters.dropShadow;
  const ss = TOKENS.filters.stickerShadow;
  const cb = TOKENS.filters.censorBlur;

  const mapReliefFilter = svgEl(
    'filter',
    {
      id: TOKENS.filters.ids.mapRelief,
      x: '0%',
      y: '0%',
      width: '100%',
      height: '100%',
      'color-interpolation-filters': 'sRGB',
    },
    [
      svgEl('feTurbulence', {
        type: 'fractalNoise',
        baseFrequency: relief.baseFrequency,
        numOctaves: relief.numOctaves,
        seed: relief.seed,
        result: 'reliefNoise',
      }),
      svgEl(
        'feDiffuseLighting',
        {
          in: 'reliefNoise',
          surfaceScale: relief.surfaceScale,
          'lighting-color': '#FFFFFF',
          result: 'litRelief',
        },
        [
          svgEl('feDistantLight', {
            azimuth: relief.azimuth,
            elevation: relief.elevation,
          }),
        ]
      ),
    ]
  );

  const dropShadowFilter = svgEl(
    'filter',
    {
      id: TOKENS.filters.ids.dropShadow,
      x: '-20%',
      y: '-20%',
      width: '140%',
      height: '140%',
    },
    [
      svgEl('feDropShadow', {
        dx: ds.dx,
        dy: ds.dy,
        stdDeviation: ds.stdDeviation,
        'flood-color': '#000000',
        'flood-opacity': ds.floodOpacity,
      }),
    ]
  );

  const stickerShadowFilter = svgEl(
    'filter',
    {
      id: TOKENS.filters.ids.stickerShadow,
      x: '-20%',
      y: '-20%',
      width: '140%',
      height: '140%',
    },
    [
      svgEl('feDropShadow', {
        dx: ss.dx,
        dy: ss.dy,
        stdDeviation: ss.stdDeviation,
        'flood-color': '#000000',
        'flood-opacity': ss.floodOpacity,
      }),
    ]
  );

  const censorBlurFilter = svgEl(
    'filter',
    {
      id: TOKENS.filters.ids.censorBlur,
      x: '-35%',
      y: '-35%',
      width: '170%',
      height: '170%',
    },
    [
      svgEl('feGaussianBlur', {
        in: 'SourceGraphic',
        stdDeviation: cb.stdDeviation,
      }),
    ]
  );

  const extra = options.extraDefs ?? [];

  return svgEl('defs', {}, [
    mapReliefFilter,
    dropShadowFilter,
    stickerShadowFilter,
    censorBlurFilter,
    ...extra,
  ]);
}

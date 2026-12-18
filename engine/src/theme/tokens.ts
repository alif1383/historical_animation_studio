/**
 * Centralized Design Tokens for the Animated History Studio Engine.
 * Crisp vector MapLore / OverSimplified-style historical Shorts (9:16 vertical default).
 * Single source of truth for palette, safe zones, stroke widths, filters, and typography.
 */
export const TOKENS = {
  canvas: {
    width: 540,
    height: 960,
    viewBox: '0 0 540 960',
    aspectRatio: '9 / 16',
  },

  /** YouTube Shorts / Reels / TikTok UI safe-zone insets in stage pixels (540x960) */
  safeZone: {
    top: 110,
    bottom: 150,
    right: 90,
    left: 24,
  },

  colors: {
    // Core Outlines & Studio Surfaces
    inkOutline: '#1C1B18',
    pureBlack: '#000000',
    pureWhite: '#FFFFFF',
    studioWhite: '#F8FAFC',
    slateDark: '#111827',
    slateDeep: '#0F172A',
    slatePanel: '#1E293B',

    // Map Palette
    oceanTeal: '#0F4C64',
    oceanDeep: '#0A3648',
    landTan: '#B8A88A',
    landOlive: '#98A07D',
    borderInk: '#1C1B18',
    cityDotYellow: '#F7D23B',
    flightPathYellow: '#FACC15',
    arrowMagenta: '#D9388A',

    // Historical Faction & Nation Colors
    usaPink: '#E57A9E',
    usaPurple: '#8D5BA6',
    britainPurple: '#7E57A4',
    mexicoYellow: '#E8C547',
    axisRed: '#C93A3A',
    ussrOrange: '#E07A38',
    franceBlue: '#3F6FB5',
    germanyGrey: '#6B7280',
    italyGreen: '#5B8C5A',
    polandCrimson: '#DC143C',

    // Character & Uniform Palette
    skinPeach: '#F3C6A5',
    skinShadow: '#D9A27E',
    khakiOlive: '#7E8458',
    khakiBrown: '#8B7B56',
    navyUniform: '#273A5C',
    polishKhaki: '#8A845C',
    hairDark: '#2B2420',
    hairBrown: '#5A3E2B',

    // Backdrops & Props
    warRoomSage: '#6E8F78',
    warRoomWainscot: '#4E6B58',
    woodPlank: '#8B5E3C',
    woodDark: '#5C3A21',
    nightWindowBlue: '#16294A',
    moonCream: '#F5E6A8',
    chalkboardGreen: '#264734',
    cabinetGrey: '#64748B',
    cabinetDark: '#475569',
    waxRed: '#B91C1C',
    envelopeCream: '#F4ECD8',
    stampRed: '#DC2626',
    explosionYellow: '#FDE047',
    explosionOrange: '#F97316',
    explosionRed: '#EF4444',

    // Censor & Impact Effects
    cartoonCrimson: '#B91C1C',
    censorBar: '#111827',
    censorTape: '#DC2626',
    censorFrost: '#F8FAFC',

    // Shorts HUD, Date Stamps & Kinetic Subtitles
    subtitleYellow: '#FFD426',
    subtitleStroke: '#000000',
    dateStampWhite: '#FFFFFF',
    dateStampStroke: '#111827',
    bubbleWhite: '#FFFFFF',
    statYellow: '#FFD426',
  },

  strokes: {
    outlineHeavy: 3.5,
    outlineMedium: 2.5,
    outlineThin: 1.5,
    mapBorder: 1.2,
    arrowOutline: 3,
    subtitleOutline: 7,
    dateStampOutline: 5,
    dasharrayFlight: '8 6',
    dasharrayDashed: '6 5',
    linecap: 'round',
    linejoin: 'round',
  },

  timing: {
    fps: 30,
    frameDurationMs: 1000 / 30,
    mouthFps: 8,
    sampleSceneDurationSec: 24,
    defaultExportSpeed: 1.25,
  },

  filters: {
    ids: {
      mapRelief: 'map-relief',
      dropShadow: 'drop-shadow',
      stickerShadow: 'sticker-shadow',
      censorBlur: 'censor-blur',
    },
    mapRelief: {
      baseFrequency: 0.035,
      numOctaves: 4,
      seed: 7,
      surfaceScale: 2.2,
      azimuth: 315,
      elevation: 48,
    },
    dropShadow: {
      dx: 0,
      dy: 4,
      stdDeviation: 4,
      floodOpacity: 0.35,
    },
    stickerShadow: {
      dx: 0,
      dy: 2,
      stdDeviation: 2,
      floodOpacity: 0.45,
    },
    censorBlur: {
      stdDeviation: 6.5,
    },
  },

  typography: {
    fontFamilyDisplay:
      '"Impact", "Arial Narrow", "Roboto Condensed", "Segoe UI", sans-serif',
    fontFamilyBody:
      '"Inter", "Segoe UI", "Helvetica Neue", Arial, sans-serif',
    fontFamilyMono:
      '"JetBrains Mono", "Consolas", "Courier New", monospace',
    sizeDateStamp: 24,
    sizeSubtitle: 42,
    sizeCityLabel: 13,
    sizeRegionLabel: 18,
    sizeBubble: 16,
    sizeStatCounter: 64,
  },

  watermark: {
    defaultPosition: 'bottom-right' as const,
    defaultOpacity: 0.72,
    insetRight: 22,
    insetLeft: 24,
    offsetFromBottom: 118, // y = 960 - 118 = 842 on 540x960: bottom-right, not too low, clear of YouTube bottom HUD & below centered subtitles
    offsetFromTop: 26,
    fontSize: 15,
    subtextFontSize: 10,
    paddingX: 11,
    paddingY: 6,
    borderRadius: 7,
    badgeFill: '#0F172A',
    badgeFillOpacity: 0.58,
    borderColor: '#FFFFFF',
    borderOpacity: 0.24,
  },
} as const;

export type ThemeTokens = typeof TOKENS;
export type ColorTokenKey = keyof ThemeTokens['colors'];
export type ColorToken = ThemeTokens['colors'][ColorTokenKey];
export type FilterIdKey = keyof ThemeTokens['filters']['ids'];
export type FilterId = ThemeTokens['filters']['ids'][FilterIdKey];

/** Helper to format an SVG `url(#id)` reference from a filter, clipPath, or mask ID */
export function svgUrl(id: FilterId | string): string {
  return `url(#${id})`;
}

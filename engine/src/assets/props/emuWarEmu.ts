import { TOKENS, svgUrl } from '../../theme/tokens';
import {
  escapeXml,
  inkPath,
  inkStrokeAttrs,
  round2,
  svgEl,
  svgTransform,
} from '../../engine/svgUtils';
import type { PropRenderOptions } from './types';

function renderSingleEmu(opts: {
  x?: number;
  y?: number;
  scale?: number;
  flipX?: boolean;
  sprinting: boolean;
  smug: boolean;
  showMedal: boolean;
  strideRad: number;
  featherColor: string;
  shadeColor: string;
}): string {
  const { sprinting, smug, showMedal, strideRad, featherColor, shadeColor } = opts;
  const { inkOutline, pureWhite, statYellow, stampRed } = TOKENS.colors;

  const legA = sprinting ? round2(Math.sin(strideRad) * 30) : -6;
  const legB = sprinting ? round2(-Math.sin(strideRad) * 30) : 6;
  const bodyBob = sprinting ? round2(-Math.abs(Math.cos(strideRad)) * 5) : 0;
  const neckLean = sprinting ? 14 : 0;

  const makeLeg = (pivotX: number, angleDeg: number, legCol: string) =>
    svgEl(
      'g',
      { transform: `translate(${pivotX}, ${round2(-38 + bodyBob)}) rotate(${angleDeg})` },
      [
        svgEl('path', {
          d: 'M 0 0 L -5 18 L 4 36',
          fill: 'none',
          stroke: inkOutline,
          'stroke-width': 6.2,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
        }),
        svgEl('path', {
          d: 'M 0 0 L -5 18 L 4 36',
          fill: 'none',
          stroke: legCol,
          'stroke-width': 3.2,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
        }),
        svgEl('path', {
          d: 'M 4 36 L 14 38 M 4 36 L 10 41 M 4 36 L -3 38',
          fill: 'none',
          stroke: inkOutline,
          'stroke-width': 2.6,
          'stroke-linecap': 'round',
        }),
      ]
    );

  // Dusty speed lines & puffs when sprinting
  const speedFx = sprinting
    ? svgEl('g', { 'data-part': 'emu-speed-fx' }, [
        svgEl('circle', { cx: -52, cy: -8, r: 9, fill: '#E5C69B', opacity: 0.78 }),
        svgEl('circle', { cx: -40, cy: -13, r: 7, fill: '#F3DEC0', opacity: 0.8 }),
        svgEl('path', {
          d: 'M -64 -52 L -44 -52 M -68 -40 L -46 -40 M -58 -28 L -42 -28',
          fill: 'none',
          stroke: inkOutline,
          'stroke-width': 2.3,
          'stroke-linecap': 'round',
          opacity: 0.72,
        }),
      ])
    : '';

  // Fluffy rounded emu torso + spiky rear tail feathers
  const body = svgEl(
    'g',
    { 'data-part': 'emu-body', transform: `translate(0, ${bodyBob})` },
    [
      inkPath(
        'M -34 -56 C -42 -48 -46 -38 -36 -36 C -42 -32 -36 -25 -26 -28 C -16 -22 14 -24 24 -38 C 31 -52 24 -72 6 -74 C -14 -76 -26 -68 -34 -56 Z',
        featherColor,
        { strokeWidth: 2.8 }
      ),
      svgEl('path', {
        d: 'M -24 -40 C -12 -28 10 -30 20 -42 C 16 -30 -8 -24 -24 -32 Z',
        fill: shadeColor,
        opacity: 0.62,
      }),
      // Shaggy feather strokes
      svgEl('path', {
        d: 'M -20 -58 Q -12 -52 -6 -59 M -12 -46 Q -2 -40 6 -47 M 2 -60 Q 10 -55 16 -61',
        fill: 'none',
        stroke: shadeColor,
        'stroke-width': 2,
        'stroke-linecap': 'round',
      }),
    ]
  );

  // Long curved spiky emu neck + goofy head
  const neckHead = svgEl(
    'g',
    { 'data-part': 'emu-head', transform: `translate(14, ${round2(-66 + bodyBob)}) rotate(${neckLean})` },
    [
      // Sinuous shaggy neck
      inkPath(
        'M -6 4 C -10 -16 -6 -36 2 -50 L 14 -48 C 8 -32 8 -14 11 4 Z',
        '#8E7E70',
        { strokeWidth: 2.6 }
      ),
      // Spiky crest feathers
      inkPath(
        'M 2 -52 L -5 -63 L 3 -56 L 2 -66 L 9 -56 L 14 -63 L 13 -51 Z',
        shadeColor,
        { strokeWidth: 2.1 }
      ),
      // Head dome + pale turquoise cheek patch
      svgEl('ellipse', {
        cx: 10,
        cy: -48,
        rx: 13.5,
        ry: 11,
        fill: '#8E7E70',
        ...inkStrokeAttrs({ strokeWidth: 2.6 }),
      }),
      svgEl('ellipse', { cx: 10, cy: -44, rx: 7, ry: 4.5, fill: '#93C5C5', opacity: 0.78 }),
      // Beak (squawking open when sprinting, smirk when smug)
      sprinting
        ? inkPath('M 21 -52 L 38 -54 L 23 -47 L 36 -41 L 20 -43 Z', '#473D35', { strokeWidth: 2.2 })
        : inkPath('M 21 -50 L 37 -47 L 21 -43 Z', '#473D35', { strokeWidth: 2.3 }),
      // Wide-eyed comic OverSimplified eyes
      svgEl('circle', { cx: 8, cy: -50, r: 5.8, fill: pureWhite, ...inkStrokeAttrs({ strokeWidth: 2.1 }) }),
      svgEl('circle', { cx: 18, cy: -50, r: 5.2, fill: pureWhite, ...inkStrokeAttrs({ strokeWidth: 2.1 }) }),
      svgEl('circle', { cx: smug ? 10 : 9.8, cy: -49.5, r: 2.2, fill: inkOutline }),
      svgEl('circle', { cx: smug ? 19.5 : 19.6, cy: -49.5, r: 2.0, fill: inkOutline }),
      // Eyebrows (smug half-lid vs frantic wide)
      smug
        ? svgEl('g', {}, [
            svgEl('path', {
              d: 'M 2 -54 L 14 -52 M 13 -52 L 24 -55',
              fill: 'none',
              stroke: inkOutline,
              'stroke-width': 2.6,
              'stroke-linecap': 'round',
            }),
            svgEl('path', {
              d: 'M 22 -44 Q 28 -42 32 -45',
              fill: 'none',
              stroke: inkOutline,
              'stroke-width': 1.8,
              'stroke-linecap': 'round',
            }),
          ])
        : svgEl('path', {
            d: 'M 3 -58 Q 8 -61 13 -57 M 14 -57 Q 18 -60 23 -56',
            fill: 'none',
            stroke: inkOutline,
            'stroke-width': 2.0,
            'stroke-linecap': 'round',
          }),
    ]
  );

  // Victorious "1-0" ribbon medal on smug hero emu
  const medal = showMedal
    ? svgEl('g', { 'data-part': 'emu-victory-medal', transform: `translate(10, ${round2(-48 + bodyBob)})` }, [
        inkPath('M -6 8 L -11 22 L -4 18 L 0 23 L 4 18 L 11 22 L 6 8 Z', stampRed, { strokeWidth: 2 }),
        svgEl('circle', { cx: 0, cy: 2, r: 12, fill: statYellow, ...inkStrokeAttrs({ strokeWidth: 2.3 }) }),
        svgEl(
          'text',
          {
            x: 0,
            y: 6,
            'text-anchor': 'middle',
            'font-family': TOKENS.typography.fontFamilyDisplay,
            'font-size': 12.5,
            'font-weight': '900',
            fill: inkOutline,
          },
          escapeXml('1-0')
        ),
      ])
    : '';

  const t = svgTransform({ x: opts.x, y: opts.y, scale: opts.scale, flipX: opts.flipX });
  return svgEl(
    'g',
    { transform: t || undefined },
    [speedFx, makeLeg(-4, legB, '#9A8C7E'), body, makeLeg(6, legA, '#B4A595'), neckHead, medal]
  );
}

/**
 * Renders a hilarious OverSimplified Australian emu (`'emu_war_emu'`) anchored at bottom-center `(0, 0)`.
 * Variants: `'sprinting'` (dusty speed lines & frantic leg stride) | `'smug_flock'` (proud emu flock with `'1-0'` medal).
 * Local bounds: `x: -68..70`, `y: -132..8`.
 */
export function renderEmuWarEmu(options: Partial<PropRenderOptions> = {}): string {
  const variant = options.variant === 'smug_flock' ? 'smug_flock' : 'sprinting';
  const frameIndex =
    typeof options.frameIndex === 'number' && Number.isFinite(options.frameIndex)
      ? options.frameIndex
      : 0;
  const featherColor = options.color ?? '#7D6856';
  const shadeColor = options.secondaryColor ?? '#5A483A';
  const strideRad = frameIndex * 0.65;

  const groundShadow = svgEl('ellipse', {
    cx: 0,
    cy: 2,
    rx: variant === 'smug_flock' ? 58 : 34,
    ry: 6.5,
    fill: TOKENS.colors.pureBlack,
    opacity: 0.24,
  });

  const emus =
    variant === 'smug_flock'
      ? [
          renderSingleEmu({
            x: -44,
            y: -6,
            scale: 0.72,
            flipX: false,
            sprinting: false,
            smug: true,
            showMedal: false,
            strideRad: 0,
            featherColor: '#6F5B4B',
            shadeColor,
          }),
          renderSingleEmu({
            x: 44,
            y: -6,
            scale: 0.72,
            flipX: true,
            sprinting: false,
            smug: true,
            showMedal: false,
            strideRad: 0,
            featherColor: '#8B7562',
            shadeColor,
          }),
          renderSingleEmu({
            x: 0,
            y: 0,
            scale: 1,
            flipX: false,
            sprinting: false,
            smug: true,
            showMedal: true,
            strideRad: 0,
            featherColor,
            shadeColor,
          }),
        ]
      : [
          renderSingleEmu({
            sprinting: true,
            smug: false,
            showMedal: false,
            strideRad,
            featherColor,
            shadeColor,
          }),
        ];

  const inner = svgEl(
    'g',
    {
      'data-prop': 'emu_war_emu',
      'data-variant': variant,
      filter: svgUrl(TOKENS.filters.ids.stickerShadow),
    },
    [groundShadow, ...emus]
  );

  const transform = svgTransform({
    x: options.x,
    y: options.y,
    scale: options.scale,
    rotate: options.rotate,
    flipX: options.flipX,
  });
  return transform || options.id || options.opacity !== undefined
    ? svgEl('g', { id: options.id, transform: transform || undefined, opacity: options.opacity }, inner)
    : inner;
}

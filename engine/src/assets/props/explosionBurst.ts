import { TOKENS, svgUrl } from '../../theme/tokens';
import { inkPath, round2, svgEl, svgTransform } from '../../engine/svgUtils';
import type { PropRenderOptions } from './types';

function starburstPath(
  spikes: number,
  rOuter: number,
  rInner: number,
  rotDeg = 0
): string {
  const pts: string[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const rad = i % 2 === 0 ? rOuter : rInner;
    const angle = ((i * 180) / spikes + rotDeg) * (Math.PI / 180);
    const px = round2(Math.cos(angle) * rad);
    const py = round2(Math.sin(angle) * rad);
    pts.push(`${i === 0 ? 'M' : 'L'} ${px} ${py}`);
  }
  pts.push('Z');
  return pts.join(' ');
}

/**
 * Renders a layered comic yellow/orange/red jagged explosion starburst (`'explosion_burst'`).
 */
export function renderExplosionBurst(
  options: Partial<PropRenderOptions> = {}
): string {
  const {
    color = TOKENS.colors.explosionRed,
    secondaryColor = TOKENS.colors.explosionYellow,
    frameIndex = 0,
  } = options;
  const pulse = (frameIndex % 4) === 1 || (frameIndex % 4) === 2 ? 1.05 : 1.0;

  const outer = inkPath(starburstPath(11, 42, 22, -12), color, {
    strokeWidth: 2.8,
  });
  const mid = inkPath(
    starburstPath(9, 29, 15, 8),
    TOKENS.colors.explosionOrange,
    { strokeWidth: 2 }
  );
  const core = inkPath(starburstPath(7, 17, 8, -4), secondaryColor, {
    strokeWidth: 1.5,
  });

  const inner = svgEl(
    'g',
    {
      'data-prop': 'explosion_burst',
      transform: pulse !== 1 ? svgTransform({ scale: pulse }) : undefined,
      filter: svgUrl(TOKENS.filters.ids.stickerShadow),
    },
    [outer, mid, core]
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

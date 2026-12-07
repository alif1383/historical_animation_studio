import { TOKENS, svgUrl } from '../theme/tokens';

export type SvgAttrValue = string | number | boolean | undefined | null;
export type SvgAttrMap = Record<string, SvgAttrValue>;

/**
 * Formats a dictionary of SVG attributes into an HTML/SVG attribute string.
 * Omits undefined, null, or false attributes.
 */
export function svgAttrs(attrs: SvgAttrMap): string {
  const parts: string[] = [];
  for (const [key, val] of Object.entries(attrs)) {
    if (val === undefined || val === null || val === false) continue;
    if (val === true) {
      parts.push(key);
    } else {
      const escaped = String(val)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
      parts.push(`${key}="${escaped}"`);
    }
  }
  return parts.join(' ');
}

/**
 * Pure SVG element string builder that works identically in Node tests and browser DOM.
 */
export function svgEl(
  tag: string,
  attrs: SvgAttrMap = {},
  children?: string | Array<string | undefined | null | false>
): string {
  const attrStr = svgAttrs(attrs);
  const openTag = attrStr ? `<${tag} ${attrStr}` : `<${tag}`;
  if (children === undefined || children === null) {
    return `${openTag} />`;
  }
  const inner = Array.isArray(children)
    ? children.filter(Boolean).join('')
    : children;
  if (inner.length === 0) {
    return `${openTag} />`;
  }
  return `${openTag}>${inner}</${tag}>`;
}

export interface InkStrokeOptions {
  stroke?: string;
  strokeWidth?: number;
  dasharray?: string;
  filterId?: string;
  opacity?: number;
}

/**
 * Returns crisp dark vector outline attributes from centralized TOKENS.
 */
export function inkStrokeAttrs(options: InkStrokeOptions = {}): SvgAttrMap {
  const {
    stroke = TOKENS.colors.inkOutline,
    strokeWidth = TOKENS.strokes.outlineMedium,
    dasharray,
    filterId,
    opacity,
  } = options;

  return {
    stroke,
    'stroke-width': strokeWidth,
    'stroke-linecap': TOKENS.strokes.linecap,
    'stroke-linejoin': TOKENS.strokes.linejoin,
    'stroke-dasharray': dasharray,
    filter: filterId ? svgUrl(filterId) : undefined,
    opacity,
  };
}

/**
 * Convenience helper to render a crisp vector `<path>` with solid/gradient fill and dark ink outline.
 */
export function inkPath(
  d: string,
  fill: string,
  options: InkStrokeOptions & { id?: string } = {}
): string {
  const { id, ...strokeOpts } = options;
  return svgEl('path', {
    id,
    d,
    fill,
    ...inkStrokeAttrs(strokeOpts),
  });
}

export interface TransformOptions {
  x?: number;
  y?: number;
  rotate?: number;
  pivotX?: number;
  pivotY?: number;
  scale?: number;
  scaleX?: number;
  scaleY?: number;
  flipX?: boolean;
}

/**
 * Builds a clean SVG transform string, omitting identity operations.
 */
export function svgTransform(opts: TransformOptions): string {
  const parts: string[] = [];
  const x = opts.x ?? 0;
  const y = opts.y ?? 0;
  if (x !== 0 || y !== 0) {
    parts.push(`translate(${round2(x)}, ${round2(y)})`);
  }
  if (opts.rotate && opts.rotate !== 0) {
    if (opts.pivotX !== undefined && opts.pivotY !== undefined) {
      parts.push(
        `rotate(${round2(opts.rotate)}, ${round2(opts.pivotX)}, ${round2(opts.pivotY)})`
      );
    } else {
      parts.push(`rotate(${round2(opts.rotate)})`);
    }
  }
  const sx = (opts.scaleX ?? opts.scale ?? 1) * (opts.flipX ? -1 : 1);
  const sy = opts.scaleY ?? opts.scale ?? 1;
  if (sx !== 1 || sy !== 1) {
    parts.push(
      sx === sy
        ? `scale(${round2(sx)})`
        : `scale(${round2(sx)}, ${round2(sy)})`
    );
  }
  return parts.join(' ');
}

export function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

/**
 * Escapes XML special characters for safe SVG text nodes.
 */
export function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

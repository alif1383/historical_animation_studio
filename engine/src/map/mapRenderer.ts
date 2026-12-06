import { renderEngineDefs } from '../engine/filters';
import type {
  MapArrow,
  MapCityMarker,
  MapCustomRegion,
  MapNode,
  MapRegionLabel,
  MapTravelerKind,
  MapUnitOverlay,
  MapViewport,
} from '../engine/schema';
import { clamp01, escapeXml, round2, svgEl } from '../engine/svgUtils';
import type { EvaluatedNodeState } from '../engine/timeline';
import { TOKENS, svgUrl } from '../theme/tokens';
import { WORLD_COUNTRIES, type CountryRecord } from './data/worldCountries';
import {
  buildGreatCircleOrArcPath,
  computeViewportTransform,
  fitCountries,
  latLonToMap,
  resolveCountryRecord,
  samplePathPointAndAngle,
  slicePointsByProgress,
  worldToStage,
  type MapPoint,
  type ViewportTransform,
} from './projection';

export interface MapRenderOptions {
  width?: number;
  height?: number;
  mouthFrameIndex?: number;
  timeSec?: number;
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_');
}

function pointsToSvgPolyline(pts: ReadonlyArray<MapPoint>): string {
  if (pts.length === 0) return '';
  let d = `M${round2(pts[0].x)} ${round2(pts[0].y)}`;
  for (let i = 1; i < pts.length; i++) {
    d += `L${round2(pts[i].x)} ${round2(pts[i].y)}`;
  }
  return d;
}

function resolveCountryColorsMap(
  rawColors?: Record<string, string>
): Record<string, string> {
  const out: Record<string, string> = {};
  if (!rawColors) return out;
  for (const [key, color] of Object.entries(rawColors)) {
    const rec = resolveCountryRecord(key);
    const iso = rec ? rec.isoA3 : key.trim().toUpperCase();
    if (iso && color) {
      out[iso] = color;
    }
  }
  return out;
}

function resolveEffectiveViewport(
  node: MapNode,
  state: Partial<EvaluatedNodeState> | undefined,
  width: number,
  height: number
): MapViewport {
  const base = node.viewport;
  const hasTimelineOverride =
    state !== undefined &&
    ((state.centerLat !== undefined && state.centerLat !== base.centerLat) ||
      (state.centerLon !== undefined && state.centerLon !== base.centerLon) ||
      (state.zoom !== undefined && state.zoom !== base.zoom));

  if (!hasTimelineOverride && base.fitCountries && base.fitCountries.length > 0) {
    return fitCountries(base.fitCountries, width, height, base.padding ?? 24);
  }

  return {
    centerLat: state?.centerLat ?? base.centerLat,
    centerLon: state?.centerLon ?? base.centerLon,
    zoom: state?.zoom ?? base.zoom,
    fitCountries: base.fitCountries,
    padding: base.padding,
  };
}

function getVisibleCountries(
  vt: ViewportTransform,
  width: number,
  height: number
): CountryRecord[] {
  const margin = 48 / Math.max(0.05, vt.scale);
  const viewMinX = (0 - vt.translateX) / vt.scale - margin;
  const viewMaxX = (width - vt.translateX) / vt.scale + margin;
  const viewMinY = (0 - vt.translateY) / vt.scale - margin;
  const viewMaxY = (height - vt.translateY) / vt.scale + margin;

  return WORLD_COUNTRIES.filter((c) => {
    const [minX, minY, maxX, maxY] = c.bbox;
    return (
      maxX >= viewMinX &&
      minX <= viewMaxX &&
      maxY >= viewMinY &&
      minY <= viewMaxY
    );
  });
}

function renderCustomRegion(region: MapCustomRegion): string {
  if (region.visible === false || region.points.length < 3) return '';
  const mapped = region.points.map(([lat, lon]) => latLonToMap(lat, lon));
  let d = `M${round2(mapped[0].x)} ${round2(mapped[0].y)}`;
  for (let i = 1; i < mapped.length; i++) {
    d += `L${round2(mapped[i].x)} ${round2(mapped[i].y)}`;
  }
  d += 'Z';

  return svgEl('path', {
    'data-region-id': region.id,
    d,
    fill: region.fill,
    opacity: region.opacity ?? 0.92,
    stroke: region.stroke,
    'stroke-width': region.strokeWidth,
    'stroke-linejoin': 'round',
  });
}

function renderTravelerGlyph(
  kind: MapTravelerKind,
  x: number,
  y: number,
  angleDeg: number,
  scale = 1,
  colorOverride?: string
): string {
  const transform = `translate(${round2(x)}, ${round2(y)}) rotate(${round2(angleDeg)}) scale(${round2(scale)})`;
  const outline = TOKENS.colors.inkOutline;

  if (kind === 'bomber_plane') {
    const bodyColor = colorOverride ?? '#D1D5DB';
    const wingAccent = '#374151';
    return svgEl(
      'g',
      {
        'data-traveler': 'bomber_plane',
        transform,
        filter: svgUrl(TOKENS.filters.ids.dropShadow),
      },
      [
        // Main swept wings (nose faces +X)
        svgEl('path', {
          d: 'M -4 -22 L 5 -20 L 8 -4 L 8 4 L 5 20 L -4 22 L -7 4 L -7 -4 Z',
          fill: bodyColor,
          stroke: outline,
          'stroke-width': 2,
          'stroke-linejoin': 'round',
        }),
        // Twin engine nacelles + propellers
        svgEl('rect', {
          x: 2,
          y: -14,
          width: 7,
          height: 4,
          rx: 1.5,
          fill: wingAccent,
          stroke: outline,
          'stroke-width': 1.4,
        }),
        svgEl('rect', {
          x: 2,
          y: 10,
          width: 7,
          height: 4,
          rx: 1.5,
          fill: wingAccent,
          stroke: outline,
          'stroke-width': 1.4,
        }),
        svgEl('line', {
          x1: 10,
          y1: -16,
          x2: 10,
          y2: -8,
          stroke: '#F8FAFC',
          'stroke-width': 1.6,
          'stroke-linecap': 'round',
        }),
        svgEl('line', {
          x1: 10,
          y1: 8,
          x2: 10,
          y2: 16,
          stroke: '#F8FAFC',
          'stroke-width': 1.6,
          'stroke-linecap': 'round',
        }),
        // Tailplane
        svgEl('path', {
          d: 'M -18 -9 L -12 -8 L -12 8 L -18 9 Z',
          fill: bodyColor,
          stroke: outline,
          'stroke-width': 1.8,
          'stroke-linejoin': 'round',
        }),
        // Fuselage
        svgEl('path', {
          d: 'M -19 -3 L 10 -3.5 Q 19 0 10 3.5 L -19 3 Z',
          fill: bodyColor,
          stroke: outline,
          'stroke-width': 2,
          'stroke-linejoin': 'round',
        }),
        // Cockpit canopy
        svgEl('ellipse', {
          cx: 7,
          cy: 0,
          rx: 4,
          ry: 2,
          fill: '#38BDF8',
          stroke: outline,
          'stroke-width': 1.2,
        }),
        // RAF-style wing roundels
        svgEl('circle', { cx: -1, cy: -13, r: 3.2, fill: '#1D4ED8', stroke: '#FFFFFF', 'stroke-width': 1 }),
        svgEl('circle', { cx: -1, cy: -13, r: 1.2, fill: '#DC2626' }),
        svgEl('circle', { cx: -1, cy: 13, r: 3.2, fill: '#1D4ED8', stroke: '#FFFFFF', 'stroke-width': 1 }),
        svgEl('circle', { cx: -1, cy: 13, r: 1.2, fill: '#DC2626' }),
      ]
    );
  }

  if (kind === 'battleship') {
    const hull = colorOverride ?? '#64748B';
    return svgEl(
      'g',
      {
        'data-traveler': 'battleship',
        transform,
        filter: svgUrl(TOKENS.filters.ids.dropShadow),
      },
      [
        // Bow wake
        svgEl('path', {
          d: 'M 20 0 L 8 -9 M 20 0 L 8 9',
          fill: 'none',
          stroke: '#E0F2FE',
          'stroke-width': 1.8,
          'stroke-linecap': 'round',
          opacity: 0.75,
        }),
        // Hull (bow at +X)
        svgEl('path', {
          d: 'M -18 -4.5 L 10 -5.5 L 21 0 L 10 5.5 L -18 4.5 Z',
          fill: hull,
          stroke: outline,
          'stroke-width': 2,
          'stroke-linejoin': 'round',
        }),
        // Deck superstructure
        svgEl('rect', {
          x: -6,
          y: -3.2,
          width: 11,
          height: 6.4,
          rx: 1.5,
          fill: '#94A3B8',
          stroke: outline,
          'stroke-width': 1.4,
        }),
        // Turrets + barrels
        svgEl('circle', { cx: 10, cy: 0, r: 2.2, fill: '#475569', stroke: outline, 'stroke-width': 1.2 }),
        svgEl('line', { x1: 12, y1: 0, x2: 17, y2: 0, stroke: outline, 'stroke-width': 1.6 }),
        svgEl('circle', { cx: -12, cy: 0, r: 2.2, fill: '#475569', stroke: outline, 'stroke-width': 1.2 }),
        svgEl('line', { x1: -14, y1: 0, x2: -18, y2: 0, stroke: outline, 'stroke-width': 1.6 }),
      ]
    );
  }

  // troop_column: upright tactical mini-squad badge at point
  const uniform = colorOverride ?? TOKENS.colors.khakiOlive;
  const uprightTransform = `translate(${round2(x)}, ${round2(y)}) scale(${round2(scale)})`;
  return svgEl(
    'g',
    {
      'data-traveler': 'troop_column',
      transform: uprightTransform,
      filter: svgUrl(TOKENS.filters.ids.stickerShadow),
    },
    [
      svgEl('ellipse', {
        cx: 0,
        cy: 8,
        rx: 14,
        ry: 4.5,
        fill: 'rgba(0,0,0,0.35)',
      }),
      ...[-7, 0, 7].map((dx) =>
        svgEl('g', { transform: `translate(${dx}, 0)` }, [
          svgEl('rect', {
            x: -3.5,
            y: -1,
            width: 7,
            height: 9,
            rx: 1.5,
            fill: uniform,
            stroke: outline,
            'stroke-width': 1.5,
          }),
          svgEl('circle', {
            cx: 0,
            cy: -5,
            r: 4,
            fill: TOKENS.colors.skinPeach,
            stroke: outline,
            'stroke-width': 1.5,
          }),
          svgEl('path', {
            d: 'M -5.5 -6 Q 0 -11 5.5 -6 Z',
            fill: uniform,
            stroke: outline,
            'stroke-width': 1.4,
          }),
        ])
      ),
    ]
  );
}

function trimPointsFromEnd(
  pts: ReadonlyArray<MapPoint>,
  trimPx: number
): MapPoint[] {
  if (pts.length < 2 || trimPx <= 0) return pts.slice();
  const out = pts.slice();
  let remaining = trimPx;
  while (out.length >= 2 && remaining > 0) {
    const last = out[out.length - 1];
    const prev = out[out.length - 2];
    const segLen = Math.hypot(last.x - prev.x, last.y - prev.y);
    if (segLen <= remaining && out.length > 2) {
      remaining -= segLen;
      out.pop();
    } else if (segLen > 1e-4) {
      const ratio = Math.max(0.05, (segLen - remaining) / segLen);
      out[out.length - 1] = {
        x: prev.x + (last.x - prev.x) * ratio,
        y: prev.y + (last.y - prev.y) * ratio,
      };
      break;
    } else {
      break;
    }
  }
  return out;
}

function renderMapArrow(
  arrow: MapArrow,
  vt: ViewportTransform,
  state?: Partial<EvaluatedNodeState>
): string {
  const rawProgress =
    state?.arrowProgressById?.[arrow.id] ??
    state?.arrowProgress ??
    arrow.progress ??
    1;
  const progress = clamp01(rawProgress);
  if (arrow.visible === false || progress <= 0.005) return '';

  const worldPts = buildGreatCircleOrArcPath(
    arrow.fromLatLon,
    arrow.toLatLon,
    arrow.curvature ?? 0.18,
    44
  );
  const stagePts = worldPts.map((p) => worldToStage(p, vt));
  const visiblePts = slicePointsByProgress(stagePts, progress);
  if (visiblePts.length < 2) return '';

  const tip = samplePathPointAndAngle(stagePts, progress);
  const style = arrow.style ?? 'solid';
  const strokeOutline = arrow.strokeColor ?? TOKENS.colors.inkOutline;

  const defaultColor =
    style === 'flight'
      ? TOKENS.colors.flightPathYellow
      : TOKENS.colors.arrowMagenta;
  const color = arrow.color ?? defaultColor;
  const width = arrow.width ?? (style === 'flight' ? 4 : 7);
  const showHead =
    arrow.arrowHead !== undefined
      ? arrow.arrowHead
      : style === 'solid' || (!arrow.traveler && style === 'dashed');

  const elements: string[] = [];

  if (style === 'flight' || style === 'dashed') {
    const dasharray =
      style === 'flight'
        ? TOKENS.strokes.dasharrayFlight
        : TOKENS.strokes.dasharrayDashed;
    const linePts = showHead ? trimPointsFromEnd(visiblePts, 8) : visiblePts;
    const d = pointsToSvgPolyline(linePts);

    // Subtle dark backing + crisp bright dashed stroke
    elements.push(
      svgEl('path', {
        d,
        fill: 'none',
        stroke: strokeOutline,
        'stroke-width': width + 3,
        'stroke-dasharray': dasharray,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        opacity: 0.75,
      }),
      svgEl('path', {
        d,
        fill: 'none',
        stroke: color,
        'stroke-width': width,
        'stroke-dasharray': dasharray,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      })
    );
  } else {
    const shaftPts = showHead ? trimPointsFromEnd(visiblePts, 11) : visiblePts;
    const d = pointsToSvgPolyline(shaftPts);
    elements.push(
      svgEl('path', {
        d,
        fill: 'none',
        stroke: strokeOutline,
        'stroke-width': width + TOKENS.strokes.arrowOutline * 2,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      }),
      svgEl('path', {
        d,
        fill: 'none',
        stroke: color,
        'stroke-width': width,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      })
    );
  }

  if (showHead) {
    const headLen = Math.max(12, width * 2.1);
    const headHalfW = Math.max(8, width * 1.45);
    elements.push(
      svgEl('path', {
        d: `M ${round2(-headLen)} ${round2(-headHalfW)} L 3 0 L ${round2(-headLen)} ${round2(headHalfW)} L ${round2(-headLen * 0.68)} 0 Z`,
        fill: color,
        stroke: strokeOutline,
        'stroke-width': TOKENS.strokes.arrowOutline,
        'stroke-linejoin': 'round',
        transform: `translate(${round2(tip.x)}, ${round2(tip.y)}) rotate(${round2(tip.angleDeg)})`,
      })
    );
  }

  if (arrow.traveler) {
    elements.push(
      renderTravelerGlyph(
        arrow.traveler,
        tip.x,
        tip.y,
        tip.angleDeg,
        arrow.travelerScale ?? 1,
        arrow.travelerColor
      )
    );
  }

  return svgEl('g', { 'data-arrow-id': arrow.id, 'data-arrow-style': style }, elements);
}

function renderCityMarker(city: MapCityMarker, vt: ViewportTransform): string {
  if (city.visible === false) return '';
  const stagePt = worldToStage(latLonToMap(city.lat, city.lon), vt);
  const sx = round2(stagePt.x);
  const sy = round2(stagePt.y);

  const dotColor = city.dotColor ?? TOKENS.colors.cityDotYellow;
  const dotRadius = city.dotRadius ?? 6;
  const labelText = (city.label ?? city.name).toUpperCase();
  const labelX = sx + (city.labelOffsetX ?? 0);
  const labelY = sy + (city.labelOffsetY ?? -12);
  const fontSize = city.fontSize ?? TOKENS.typography.sizeCityLabel;
  const anchor = city.anchor ?? 'middle';

  return svgEl(
    'g',
    {
      'data-city-id': city.id ?? city.name,
      'data-city-name': city.name,
    },
    [
      svgEl('circle', {
        cx: sx,
        cy: sy,
        r: dotRadius,
        fill: dotColor,
        stroke: TOKENS.colors.inkOutline,
        'stroke-width': 2.5,
      }),
      svgEl(
        'text',
        {
          x: round2(labelX),
          y: round2(labelY),
          'text-anchor': anchor,
          'font-family': TOKENS.typography.fontFamilyDisplay,
          'font-size': fontSize,
          'font-weight': 800,
          'letter-spacing': '0.5px',
          fill: TOKENS.colors.pureWhite,
          stroke: TOKENS.colors.inkOutline,
          'stroke-width': 4.5,
          'stroke-linejoin': 'round',
          'paint-order': 'stroke fill',
        },
        escapeXml(labelText)
      ),
    ]
  );
}

function renderRegionLabel(label: MapRegionLabel, vt: ViewportTransform): string {
  if (label.visible === false) return '';
  const stagePt = worldToStage(latLonToMap(label.lat, label.lon), vt);
  const sx = round2(stagePt.x);
  const sy = round2(stagePt.y);
  const fontSize = label.fontSize ?? TOKENS.typography.sizeRegionLabel;
  const rot = label.rotate ? `rotate(${round2(label.rotate)}, ${sx}, ${sy})` : undefined;

  return svgEl(
    'text',
    {
      'data-region-label': label.id ?? label.text,
      x: sx,
      y: sy,
      transform: rot,
      'text-anchor': 'middle',
      'dominant-baseline': 'central',
      'font-family': TOKENS.typography.fontFamilyDisplay,
      'font-size': fontSize,
      'font-weight': 900,
      'letter-spacing': '1.2px',
      fill: label.color ?? TOKENS.colors.pureWhite,
      stroke: TOKENS.colors.inkOutline,
      'stroke-width': 5,
      'stroke-linejoin': 'round',
      'paint-order': 'stroke fill',
    },
    escapeXml(label.text.toUpperCase())
  );
}

function renderExplosionGlyph(scale = 1): string {
  const outline = TOKENS.colors.inkOutline;
  const outer =
    'M 0 -24 L 6 -10 L 21 -17 L 12 -3 L 25 5 L 10 8 L 15 22 L 2 13 L -8 24 L -9 9 L -23 11 L -12 -1 L -22 -14 L -7 -10 Z';
  const inner =
    'M 0 -14 L 4 -5 L 12 -10 L 7 -1 L 14 4 L 5 5 L 8 13 L 1 7 L -4 14 L -5 5 L -13 6 L -7 -1 L -12 -8 L -4 -5 Z';
  return svgEl(
    'g',
    {
      transform: `scale(${round2(scale)})`,
      filter: svgUrl(TOKENS.filters.ids.dropShadow),
    },
    [
      svgEl('path', {
        d: outer,
        fill: TOKENS.colors.explosionRed,
        stroke: outline,
        'stroke-width': 2.5,
        'stroke-linejoin': 'round',
      }),
      svgEl('path', {
        d: inner,
        fill: TOKENS.colors.explosionYellow,
        stroke: TOKENS.colors.explosionOrange,
        'stroke-width': 1.5,
        'stroke-linejoin': 'round',
      }),
    ]
  );
}

function renderUnitOverlay(u: MapUnitOverlay, vt: ViewportTransform): string {
  if (u.visible === false) return '';
  const stagePt = worldToStage(latLonToMap(u.lat, u.lon), vt);
  const sx = round2(stagePt.x + (u.offsetX ?? 0));
  const sy = round2(stagePt.y + (u.offsetY ?? 0));
  const scale = u.scale ?? 1;
  const rotate = u.rotate ?? 0;
  const opacity = u.opacity;

  const transform = `translate(${sx}, ${sy})${rotate ? ` rotate(${round2(rotate)})` : ''}${scale !== 1 ? ` scale(${round2(scale)})` : ''}`;

  let inner = '';
  switch (u.kind) {
    case 'explosion':
      inner = renderExplosionGlyph(1);
      break;
    case 'bomber_plane':
      inner = renderTravelerGlyph('bomber_plane', 0, 0, 0, 1, u.uniformColor);
      break;
    case 'battleship':
      inner = renderTravelerGlyph('battleship', 0, 0, 0, 1, u.uniformColor);
      break;
    case 'soldier_squad':
    case 'character': {
      const count = Math.max(1, Math.min(3, u.squadCount ?? (u.kind === 'soldier_squad' ? 3 : 1)));
      const uniform = u.uniformColor ?? TOKENS.colors.khakiOlive;
      const outline = TOKENS.colors.inkOutline;
      const spacing = 14;
      const startX = -((count - 1) * spacing) / 2;
      const soldiers: string[] = [];
      for (let i = 0; i < count; i++) {
        const dx = startX + i * spacing;
        soldiers.push(
          svgEl('g', { transform: `translate(${round2(dx)}, 0)` }, [
            svgEl('rect', {
              x: -5,
              y: 0,
              width: 10,
              height: 14,
              rx: 2,
              fill: uniform,
              stroke: outline,
              'stroke-width': 2,
            }),
            svgEl('circle', {
              cx: 0,
              cy: -7,
              r: 6,
              fill: TOKENS.colors.skinPeach,
              stroke: outline,
              'stroke-width': 2,
            }),
            svgEl('path', {
              d:
                u.helmetStyle === 'stahlhelm'
                  ? 'M -7.5 -7 Q 0 -15 7.5 -7 L 8.5 -4.5 L -8.5 -4.5 Z'
                  : 'M -8 -7.5 Q 0 -14.5 8 -7.5 Z',
              fill: uniform,
              stroke: outline,
              'stroke-width': 1.8,
            }),
          ])
        );
      }
      inner = svgEl('g', { filter: svgUrl(TOKENS.filters.ids.stickerShadow) }, soldiers);
      break;
    }
    case 'wax_envelope': {
      const outline = TOKENS.colors.inkOutline;
      inner = svgEl('g', { filter: svgUrl(TOKENS.filters.ids.stickerShadow) }, [
        svgEl('rect', {
          x: -16,
          y: -11,
          width: 32,
          height: 22,
          rx: 2,
          fill: TOKENS.colors.envelopeCream,
          stroke: outline,
          'stroke-width': 2,
        }),
        svgEl('path', {
          d: 'M -16 -11 L 0 2 L 16 -11',
          fill: 'none',
          stroke: outline,
          'stroke-width': 1.8,
        }),
        svgEl('circle', {
          cx: 0,
          cy: 2,
          r: 4.5,
          fill: TOKENS.colors.waxRed,
          stroke: outline,
          'stroke-width': 1.4,
        }),
      ]);
      break;
    }
    case 'stamp_banner':
    case 'prop': {
      const label = (u.text ?? 'ALERT').toUpperCase();
      const isPill = u.variant === 'white_pill';
      const w = Math.max(68, label.length * 10 + 20);
      const h = 28;
      inner = svgEl(
        'g',
        { filter: svgUrl(TOKENS.filters.ids.stickerShadow) },
        [
          svgEl('rect', {
            x: round2(-w / 2),
            y: round2(-h / 2),
            width: w,
            height: h,
            rx: isPill ? 14 : 4,
            fill: isPill ? TOKENS.colors.pureWhite : 'rgba(255,255,255,0.92)',
            stroke: isPill ? TOKENS.colors.inkOutline : TOKENS.colors.stampRed,
            'stroke-width': 3,
          }),
          svgEl(
            'text',
            {
              x: 0,
              y: 1,
              'text-anchor': 'middle',
              'dominant-baseline': 'central',
              'font-family': TOKENS.typography.fontFamilyDisplay,
              'font-size': 16,
              'font-weight': 900,
              fill: isPill ? TOKENS.colors.inkOutline : TOKENS.colors.stampRed,
            },
            escapeXml(label)
          ),
        ]
      );
      break;
    }
  }

  return svgEl(
    'g',
    {
      'data-unit-id': u.id,
      'data-unit-kind': u.kind,
      transform,
      opacity,
    },
    inner
  );
}

/**
 * Renders a full MapLore / OverSimplified-style cartographic `<g>` layer
 * with Web Mercator Natural Earth 50m countries, dynamic faction coloring,
 * custom territory polygons, `#map-relief` multiply topographic shading,
 * crisp dark borders, animated solid/dashed arrows & traveler icons,
 * city dots, region labels, and map-anchored unit overlays.
 */
export function renderMapLayer(
  node: MapNode,
  state?: Partial<EvaluatedNodeState>,
  options: MapRenderOptions = {}
): string {
  if ((state?.visible ?? node.visible ?? true) === false) return '';

  const width = options.width ?? TOKENS.canvas.width;
  const height = options.height ?? TOKENS.canvas.height;

  const viewport = resolveEffectiveViewport(node, state, width, height);
  const vt = computeViewportTransform(viewport, width, height);
  const visibleCountries = getVisibleCountries(vt, width, height);
  const countryColors = resolveCountryColorsMap(node.countryColors);
  const defaultLand = node.defaultLandColor ?? TOKENS.colors.landTan;
  const oceanColor = node.oceanColor ?? TOKENS.colors.oceanTeal;

  const safeNodeId = sanitizeId(node.id || 'map');
  const stageClipId = `map-stage-clip-${safeNodeId}`;
  const reliefMaskId = `map-relief-mask-${safeNodeId}`;
  const geomPrefix = `map-geom-${safeNodeId}-`;

  const geomDefs = visibleCountries.map((c) =>
    svgEl('path', {
      id: `${geomPrefix}${c.isoA3}`,
      d: c.path,
    })
  );

  const landPaths = visibleCountries.map((c) =>
    svgEl('use', {
      'data-iso': c.isoA3,
      href: `#${geomPrefix}${c.isoA3}`,
      fill: countryColors[c.isoA3] ?? defaultLand,
    })
  );

  const maskPaths = visibleCountries.map((c) =>
    svgEl('use', {
      href: `#${geomPrefix}${c.isoA3}`,
    })
  );

  const customRegionsMarkup = (node.customRegions ?? []).map(renderCustomRegion);

  const borderWidth = round2(TOKENS.strokes.mapBorder / Math.max(0.05, vt.scale));
  const borderPaths =
    node.showBorders === false
      ? []
      : visibleCountries.map((c) =>
          svgEl('use', {
            href: `#${geomPrefix}${c.isoA3}`,
          })
        );

  const reliefOverlay =
    node.shadedRelief === false
      ? ''
      : svgEl(
          'g',
          {
            'data-layer': 'map-relief',
            mask: svgUrl(reliefMaskId),
            style: 'mix-blend-mode: multiply',
            opacity: 0.46,
          },
          [
            svgEl('rect', {
              x: 0,
              y: 0,
              width,
              height,
              fill: '#FFFFFF',
              filter: svgUrl(TOKENS.filters.ids.mapRelief),
            }),
          ]
        );

  const arrowsMarkup = (node.arrows ?? []).map((a) =>
    renderMapArrow(a, vt, state)
  );
  const unitsMarkup = (node.unitOverlays ?? []).map((u) =>
    renderUnitOverlay(u, vt)
  );
  const citiesMarkup = (node.cities ?? []).map((c) => renderCityMarker(c, vt));
  const labelsMarkup = (node.regionLabels ?? []).map((l) =>
    renderRegionLabel(l, vt)
  );

  const defs = svgEl('defs', {}, [
    ...geomDefs,
    svgEl(
      'clipPath',
      { id: stageClipId },
      svgEl('rect', { x: 0, y: 0, width, height })
    ),
    svgEl(
      'mask',
      {
        id: reliefMaskId,
        maskUnits: 'userSpaceOnUse',
        x: 0,
        y: 0,
        width,
        height,
      },
      [svgEl('g', { transform: vt.svgTransform, fill: '#FFFFFF' }, maskPaths)]
    ),
  ]);

  const opacity = state?.opacity ?? node.opacity;
  const nodeTransform =
    state?.transform && state.transform.trim().length > 0
      ? state.transform
      : undefined;

  return svgEl(
    'g',
    {
      id: node.id,
      'data-node-type': 'map',
      transform: nodeTransform,
      opacity: opacity !== undefined && opacity < 1 ? opacity : undefined,
    },
    [
      defs,
      svgEl('g', { 'clip-path': svgUrl(stageClipId) }, [
        // Ocean
        svgEl('rect', {
          x: 0,
          y: 0,
          width,
          height,
          fill: oceanColor,
        }),
        // World land fills + historical custom regions
        svgEl(
          'g',
          { 'data-layer': 'map-land', transform: vt.svgTransform },
          [...landPaths, ...customRegionsMarkup]
        ),
        // Topographic shaded relief clipped/masked to land union
        reliefOverlay,
        // Crisp dark borders on top of relief
        node.showBorders === false
          ? ''
          : svgEl(
              'g',
              {
                'data-layer': 'map-borders',
                transform: vt.svgTransform,
                fill: 'none',
                stroke: TOKENS.colors.borderInk,
                'stroke-width': borderWidth,
                'stroke-linejoin': 'round',
                'stroke-linecap': 'round',
              },
              borderPaths
            ),
        // Stage-space cartographic overlays
        svgEl('g', { 'data-layer': 'map-arrows' }, arrowsMarkup),
        svgEl('g', { 'data-layer': 'map-units' }, unitsMarkup),
        svgEl('g', { 'data-layer': 'map-cities' }, citiesMarkup),
        svgEl('g', { 'data-layer': 'map-region-labels' }, labelsMarkup),
      ]),
    ]
  );
}

/**
 * Convenience wrapper that renders a standalone `<svg>` document (including `#map-relief`,
 * `#drop-shadow`, and `#sticker-shadow` `<defs>`) for interactive World Atlas previews and tests.
 */
export function renderMapSvg(
  node: MapNode,
  state?: Partial<EvaluatedNodeState>,
  options: MapRenderOptions = {}
): string {
  const width = options.width ?? TOKENS.canvas.width;
  const height = options.height ?? TOKENS.canvas.height;
  return svgEl(
    'svg',
    {
      xmlns: 'http://www.w3.org/2000/svg',
      width,
      height,
      viewBox: `0 0 ${width} ${height}`,
    },
    [renderEngineDefs(), renderMapLayer(node, state, { ...options, width, height })]
  );
}

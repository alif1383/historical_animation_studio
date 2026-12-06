import type { MapViewport } from '../engine/schema';
import { clamp01, round2 } from '../engine/svgUtils';
import { TOKENS } from '../theme/tokens';
import { COUNTRY_BY_ISO3, WORLD_COUNTRIES, type CountryRecord } from './data/worldCountries';

export const MAP_WORLD_SIZE = 4096;
export const MAP_MIN_LAT = -82;
export const MAP_MAX_LAT = 82;

export interface MapPoint {
  x: number;
  y: number;
}

export interface LatLon {
  lat: number;
  lon: number;
}

export interface ViewportTransform {
  scale: number;
  translateX: number;
  translateY: number;
  worldCenterX: number;
  worldCenterY: number;
  svgTransform: string;
}

export interface PathSample {
  x: number;
  y: number;
  angleDeg: number;
  tangentX: number;
  tangentY: number;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function normalizeLookupKey(raw: string): string {
  return raw
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

const COUNTRY_LOOKUP: Map<string, CountryRecord> = (() => {
  const map = new Map<string, CountryRecord>();
  for (const c of WORLD_COUNTRIES) {
    map.set(normalizeLookupKey(c.isoA3), c);
    if (c.isoA2) map.set(normalizeLookupKey(c.isoA2), c);
    map.set(normalizeLookupKey(c.name), c);
    for (const alias of c.aliases) {
      const k = normalizeLookupKey(alias);
      if (k && !map.has(k)) {
        map.set(k, c);
      }
    }
  }
  // Ensure critical canonical codes/aliases are never shadowed
  const pinned: Array<[string, string]> = [
    ['usa', 'USA'],
    ['us', 'USA'],
    ['america', 'USA'],
    ['united states', 'USA'],
    ['uk', 'GBR'],
    ['gb', 'GBR'],
    ['britain', 'GBR'],
    ['great britain', 'GBR'],
    ['england', 'GBR'],
    ['united kingdom', 'GBR'],
    ['germany', 'DEU'],
    ['russia', 'RUS'],
    ['ussr', 'RUS'],
    ['soviet union', 'RUS'],
    ['poland', 'POL'],
    ['mexico', 'MEX'],
    ['italy', 'ITA'],
    ['france', 'FRA'],
    ['japan', 'JPN'],
    ['china', 'CHN'],
    ['turkey', 'TUR'],
    ['ottoman empire', 'TUR'],
  ];
  for (const [alias, iso] of pinned) {
    const rec = COUNTRY_BY_ISO3[iso];
    if (rec) map.set(alias, rec);
  }
  return map;
})();

export function resolveCountryRecord(codeOrAlias: string): CountryRecord | undefined {
  const key = normalizeLookupKey(codeOrAlias);
  if (!key) return undefined;
  return COUNTRY_LOOKUP.get(key);
}

/**
 * Projects geographic coordinates `(lat, lon)` in degrees into Web Mercator
 * world coordinates `[0..4096]`. Latitude is clamped to `[-82, 82]`.
 */
export function latLonToMap(lat: number, lon: number): MapPoint {
  const clampedLat = clamp(lat, MAP_MIN_LAT, MAP_MAX_LAT);
  const clampedLon = clamp(lon, -180, 180);
  const x = ((clampedLon + 180) / 360) * MAP_WORLD_SIZE;
  const latRad = (clampedLat * Math.PI) / 180;
  const mercN = Math.log(Math.tan(Math.PI / 4 + latRad / 2));
  const y = MAP_WORLD_SIZE / 2 - (MAP_WORLD_SIZE * mercN) / (2 * Math.PI);
  return { x, y };
}

/**
 * Inverse Web Mercator projection from `[0..4096]` map coordinates back to `(lat, lon)` degrees.
 */
export function mapToLatLon(x: number, y: number): LatLon {
  const clampedX = clamp(x, 0, MAP_WORLD_SIZE);
  const clampedY = clamp(y, 0, MAP_WORLD_SIZE);
  const lon = (clampedX / MAP_WORLD_SIZE) * 360 - 180;
  const mercN = ((MAP_WORLD_SIZE / 2 - clampedY) * 2 * Math.PI) / MAP_WORLD_SIZE;
  const latRad = 2 * Math.atan(Math.exp(mercN)) - Math.PI / 2;
  const lat = clamp((latRad * 180) / Math.PI, MAP_MIN_LAT, MAP_MAX_LAT);
  return { lat, lon };
}

/**
 * Computes the SVG world-to-stage transform for a `MapViewport`.
 * `zoom = 1` fits the full `4096`-wide world across `stageWidth`.
 */
export function computeViewportTransform(
  viewport: MapViewport,
  stageWidth: number = TOKENS.canvas.width,
  stageHeight: number = TOKENS.canvas.height
): ViewportTransform {
  const safeW = Math.max(1, stageWidth);
  const safeH = Math.max(1, stageHeight);
  const safeZoom = Math.max(0.05, Number.isFinite(viewport.zoom) ? viewport.zoom : 1);
  const center = latLonToMap(viewport.centerLat, viewport.centerLon);
  const scale = (safeW / MAP_WORLD_SIZE) * safeZoom;
  const translateX = safeW / 2 - center.x * scale;
  const translateY = safeH / 2 - center.y * scale;
  const svgTransform = `translate(${round2(translateX)}, ${round2(translateY)}) scale(${Number(scale.toFixed(5))})`;

  return {
    scale,
    translateX,
    translateY,
    worldCenterX: center.x,
    worldCenterY: center.y,
    svgTransform,
  };
}

/**
 * Converts a `[0..4096]` world point into stage pixel coordinates.
 */
export function worldToStage(pt: MapPoint, vt: ViewportTransform): MapPoint {
  return {
    x: pt.x * vt.scale + vt.translateX,
    y: pt.y * vt.scale + vt.translateY,
  };
}

/**
 * Computes a `MapViewport` (`centerLat`, `centerLon`, `zoom`) that tightly frames
 * the given ISO-A3 country codes or aliases inside `stageWidth x stageHeight` with `padding`.
 */
export function fitCountries(
  codes: string[],
  stageWidth: number = TOKENS.canvas.width,
  stageHeight: number = TOKENS.canvas.height,
  padding = 24
): MapViewport {
  const matched: CountryRecord[] = [];
  for (const code of codes) {
    const rec = resolveCountryRecord(code);
    if (rec) matched.push(rec);
  }

  if (matched.length === 0) {
    return {
      centerLat: 20,
      centerLon: 0,
      zoom: 1,
      fitCountries: codes,
      padding,
    };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const c of matched) {
    const box = c.focusBbox ?? c.bbox;
    if (box[0] < minX) minX = box[0];
    if (box[1] < minY) minY = box[1];
    if (box[2] > maxX) maxX = box[2];
    if (box[3] > maxY) maxY = box[3];
  }

  const safeW = Math.max(1, stageWidth);
  const safeH = Math.max(1, stageHeight);
  const availW = Math.max(24, safeW - padding * 2);
  const availH = Math.max(24, safeH - padding * 2);
  const boxW = Math.max(1, maxX - minX);
  const boxH = Math.max(1, maxY - minY);

  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const { lat: centerLat, lon: centerLon } = mapToLatLon(cx, cy);
  const targetScale = Math.min(availW / boxW, availH / boxH);
  const zoom = (targetScale * MAP_WORLD_SIZE) / safeW;

  return {
    centerLat: Number(centerLat.toFixed(4)),
    centerLon: Number(centerLon.toFixed(4)),
    zoom: Number(Math.max(0.2, zoom).toFixed(4)),
    fitCountries: codes,
    padding,
  };
}

/**
 * Generates a curved path in `[0..4096]` world coordinates between two `(lat, lon)` points.
 * Positive `curvature` arches upward (counter-clockwise normal in screen space) for west-to-east paths.
 */
export function buildGreatCircleOrArcPath(
  fromLatLon: [number, number],
  toLatLon: [number, number],
  curvature = 0.18,
  segments = 40
): MapPoint[] {
  const p0 = latLonToMap(fromLatLon[0], fromLatLon[1]);
  const p2 = latLonToMap(toLatLon[0], toLatLon[1]);
  const dx = p2.x - p0.x;
  const dy = p2.y - p0.y;
  const dist = Math.hypot(dx, dy);

  if (dist < 1e-4) {
    return [p0, p2];
  }

  const count = Math.max(4, segments);
  const midX = (p0.x + p2.x) / 2;
  const midY = (p0.y + p2.y) / 2;
  // Normal (dy/dist, -dx/dist) curves upward (-Y) when moving left-to-right
  const nx = dy / dist;
  const ny = -dx / dist;
  const offset = dist * curvature;
  const ctrlX = midX + nx * offset;
  const ctrlY = midY + ny * offset;

  const pts: MapPoint[] = [];
  for (let i = 0; i <= count; i++) {
    const u = i / count;
    const inv = 1 - u;
    pts.push({
      x: inv * inv * p0.x + 2 * inv * u * ctrlX + u * u * p2.x,
      y: inv * inv * p0.y + 2 * inv * u * ctrlY + u * u * p2.y,
    });
  }
  return pts;
}

/**
 * Samples `(x, y)` and tangent angle in degrees along a polyline at normalized arc-length `t` in `[0..1]`.
 */
export function samplePathPointAndAngle(
  points: ReadonlyArray<MapPoint>,
  t: number
): PathSample {
  if (points.length === 0) {
    return { x: 0, y: 0, angleDeg: 0, tangentX: 1, tangentY: 0 };
  }
  if (points.length === 1) {
    return { x: points[0].x, y: points[0].y, angleDeg: 0, tangentX: 1, tangentY: 0 };
  }

  const clampedT = clamp01(t);
  const cumLen: number[] = [0];
  let totalLen = 0;
  for (let i = 1; i < points.length; i++) {
    totalLen += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    cumLen.push(totalLen);
  }

  if (totalLen < 1e-6) {
    return { x: points[0].x, y: points[0].y, angleDeg: 0, tangentX: 1, tangentY: 0 };
  }

  const targetLen = clampedT * totalLen;
  let segIdx = points.length - 2;
  for (let i = 0; i < points.length - 1; i++) {
    if (targetLen <= cumLen[i + 1] + 1e-9) {
      segIdx = i;
      break;
    }
  }

  const a = points[segIdx];
  const b = points[segIdx + 1];
  const segLen = Math.max(1e-6, cumLen[segIdx + 1] - cumLen[segIdx]);
  const localT = clamp01((targetLen - cumLen[segIdx]) / segLen);

  const x = a.x + (b.x - a.x) * localT;
  const y = a.y + (b.y - a.y) * localT;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.max(1e-6, Math.hypot(dx, dy));
  const tangentX = dx / len;
  const tangentY = dy / len;
  const angleDeg = (Math.atan2(tangentY, tangentX) * 180) / Math.PI;

  return { x, y, angleDeg, tangentX, tangentY };
}

/**
 * Slices a polyline up to normalized arc-length `progress` in `[0..1]`.
 */
export function slicePointsByProgress(
  points: ReadonlyArray<MapPoint>,
  progress: number
): MapPoint[] {
  const p = clamp01(progress);
  if (points.length === 0 || p <= 0) return [];
  if (p >= 1 || points.length === 1) return points.slice();

  const cumLen: number[] = [0];
  let totalLen = 0;
  for (let i = 1; i < points.length; i++) {
    totalLen += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    cumLen.push(totalLen);
  }
  if (totalLen < 1e-6) return points.slice();

  const targetLen = p * totalLen;
  const out: MapPoint[] = [points[0]];
  for (let i = 0; i < points.length - 1; i++) {
    const startLen = cumLen[i];
    const endLen = cumLen[i + 1];
    if (targetLen >= endLen) {
      out.push(points[i + 1]);
    } else if (targetLen > startLen) {
      const segLen = Math.max(1e-6, endLen - startLen);
      const localT = (targetLen - startLen) / segLen;
      out.push({
        x: points[i].x + (points[i + 1].x - points[i].x) * localT,
        y: points[i].y + (points[i + 1].y - points[i].y) * localT,
      });
      break;
    } else {
      break;
    }
  }
  return out;
}

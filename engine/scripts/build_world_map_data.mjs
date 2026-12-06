#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ENGINE_ROOT = path.resolve(__dirname, '..');
const TMP_DIR = path.join(ENGINE_ROOT, '.tmp_map_raw');
const OUT_COUNTRIES = path.join(ENGINE_ROOT, 'src', 'map', 'data', 'worldCountries.ts');
const OUT_CITIES = path.join(ENGINE_ROOT, 'src', 'map', 'data', 'worldCities.ts');

const COUNTRIES_URL =
  'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson';
const PLACES_URL =
  'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_populated_places_simple.geojson';
const FALLBACK_COUNTRIES_URL =
  'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json';

const MAP_WORLD_SIZE = 4096;
const MIN_LAT = -82;
const MAX_LAT = 82;
const DP_TOLERANCE = 0.65;

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

function latLonToMap(lat, lon) {
  const clampedLat = clamp(lat, MIN_LAT, MAX_LAT);
  const clampedLon = clamp(lon, -180, 180);
  const x = ((clampedLon + 180) / 360) * MAP_WORLD_SIZE;
  const latRad = (clampedLat * Math.PI) / 180;
  const mercN = Math.log(Math.tan(Math.PI / 4 + latRad / 2));
  const y = MAP_WORLD_SIZE / 2 - (MAP_WORLD_SIZE * mercN) / (2 * Math.PI);
  return { x, y };
}

function perpendicularDistance(pt, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-12) {
    return Math.hypot(pt.x - a.x, pt.y - a.y);
  }
  const t = ((pt.x - a.x) * dx + (pt.y - a.y) * dy) / lenSq;
  const projX = a.x + t * dx;
  const projY = a.y + t * dy;
  return Math.hypot(pt.x - projX, pt.y - projY);
}

function douglasPeuckerOpen(pts, tolerance) {
  if (pts.length <= 2) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = 1;
  keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length > 0) {
    const [start, end] = stack.pop();
    if (end - start <= 1) continue;
    let maxDist = -1;
    let maxIdx = -1;
    const a = pts[start];
    const b = pts[end];
    for (let i = start + 1; i < end; i++) {
      const d = perpendicularDistance(pts[i], a, b);
      if (d > maxDist) {
        maxDist = d;
        maxIdx = i;
      }
    }
    if (maxDist > tolerance && maxIdx !== -1) {
      keep[maxIdx] = 1;
      stack.push([start, maxIdx], [maxIdx, end]);
    }
  }
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    if (keep[i]) out.push(pts[i]);
  }
  return out;
}

/**
 * Simplifies a closed ring properly by splitting at two antipodal vertices
 * before running Douglas-Peucker on both halves.
 */
function simplifyClosedRing(pts, tolerance) {
  if (pts.length <= 4) return pts;
  // Drop duplicate closing point if present
  const open =
    pts.length > 1 &&
    Math.abs(pts[0].x - pts[pts.length - 1].x) < 1e-6 &&
    Math.abs(pts[0].y - pts[pts.length - 1].y) < 1e-6
      ? pts.slice(0, -1)
      : pts.slice();

  if (open.length <= 4) return open;

  // Find vertex farthest from index 0
  let farIdx = 1;
  let farDist = -1;
  const p0 = open[0];
  for (let i = 1; i < open.length; i++) {
    const d = Math.hypot(open[i].x - p0.x, open[i].y - p0.y);
    if (d > farDist) {
      farDist = d;
      farIdx = i;
    }
  }

  const firstHalf = open.slice(0, farIdx + 1);
  const secondHalf = open.slice(farIdx).concat([open[0]]);

  const s1 = douglasPeuckerOpen(firstHalf, tolerance);
  const s2 = douglasPeuckerOpen(secondHalf, tolerance);

  // Combine without duplicating endpoints
  const combined = s1.slice(0, -1).concat(s2.slice(0, -1));
  return combined.length >= 3 ? combined : open.slice(0, 3);
}

function ringStats(pts) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let twiceArea = 0;
  let cxAcc = 0;
  let cyAcc = 0;
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    if (p1.x < minX) minX = p1.x;
    if (p1.y < minY) minY = p1.y;
    if (p1.x > maxX) maxX = p1.x;
    if (p1.y > maxY) maxY = p1.y;
    const cross = p1.x * p2.y - p2.x * p1.y;
    twiceArea += cross;
    cxAcc += (p1.x + p2.x) * cross;
    cyAcc += (p1.y + p2.y) * cross;
  }
  const absArea = Math.abs(twiceArea) / 2;
  let cx = (minX + maxX) / 2;
  let cy = (minY + maxY) / 2;
  if (Math.abs(twiceArea) > 1e-6) {
    cx = cxAcc / (3 * twiceArea);
    cy = cyAcc / (3 * twiceArea);
  }
  return { minX, minY, maxX, maxY, area: absArea, cx, cy };
}

function splitAntimeridianRing(ringCoords) {
  // Check if any consecutive segment jumps > 180 deg longitude
  let hasJump = false;
  for (let i = 1; i < ringCoords.length; i++) {
    if (Math.abs(ringCoords[i][0] - ringCoords[i - 1][0]) > 180) {
      hasJump = true;
      break;
    }
  }
  if (!hasJump) {
    return [ringCoords];
  }
  // Unwrap longitudes continuously or clamp segments near +/-180
  // Split into contiguous sub-polylines on each side if a jump occurs
  const unwrapped = [];
  let prevLon = ringCoords[0][0];
  for (let i = 0; i < ringCoords.length; i++) {
    let lon = ringCoords[i][0];
    const lat = ringCoords[i][1];
    while (lon - prevLon > 180) lon -= 360;
    while (lon - prevLon < -180) lon += 360;
    unwrapped.push([lon, lat]);
    prevLon = lon;
  }
  // Check if unwrapped fits reasonably or split by clamping to [-180, 180]
  const minLon = Math.min(...unwrapped.map((p) => p[0]));
  const maxLon = Math.max(...unwrapped.map((p) => p[0]));
  if (maxLon <= 180 && minLon >= -180) {
    return [unwrapped];
  }
  // Produce eastern [-180..180] and shifted copy if it straddles +180/-180
  const clampedMain = unwrapped.map(([lon, lat]) => [clamp(lon, -180, 180), lat]);
  return [clampedMain];
}

function projectPolygonRings(rings) {
  const outRings = [];
  for (let r = 0; r < rings.length; r++) {
    const rawRing = rings[r];
    if (!Array.isArray(rawRing) || rawRing.length < 3) continue;
    const subRings = splitAntimeridianRing(rawRing);
    for (const sub of subRings) {
      const projected = sub.map(([lon, lat]) => latLonToMap(lat, lon));
      const simplified = simplifyClosedRing(projected, DP_TOLERANCE);
      if (simplified.length < 3) continue;
      const stats = ringStats(simplified);
      outRings.push({ pts: simplified, stats, isHole: r > 0 });
    }
  }
  return outRings;
}

function ringsToSvgPath(rings) {
  const parts = [];
  for (const ring of rings) {
    const pts = ring.pts;
    if (pts.length < 3) continue;
    let d = `M${round1(pts[0].x)} ${round1(pts[0].y)}`;
    for (let i = 1; i < pts.length; i++) {
      d += `L${round1(pts[i].x)} ${round1(pts[i].y)}`;
    }
    d += 'Z';
    parts.push(d);
  }
  return parts.join('');
}

const EXTRA_ALIASES = {
  USA: ['US', 'USA', 'United States', 'United States of America', 'America'],
  GBR: ['UK', 'GB', 'GBR', 'Britain', 'Great Britain', 'United Kingdom', 'England'],
  DEU: ['DE', 'DEU', 'Germany', 'German Empire', 'Weimar Republic', 'Third Reich', 'West Germany', 'East Germany'],
  RUS: ['RU', 'RUS', 'Russia', 'USSR', 'Soviet Union', 'Russian Empire', 'Russian Federation'],
  POL: ['PL', 'POL', 'Poland', 'Second Polish Republic'],
  MEX: ['MX', 'MEX', 'Mexico'],
  ITA: ['IT', 'ITA', 'Italy', 'Kingdom of Italy'],
  FRA: ['FR', 'FRA', 'France', 'French Republic'],
  TUR: ['TR', 'TUR', 'Turkey', 'Türkiye', 'Ottoman Empire'],
  AUT: ['AT', 'AUT', 'Austria', 'Austria-Hungary'],
  JPN: ['JP', 'JPN', 'Japan', 'Empire of Japan'],
  CHN: ['CN', 'CHN', 'China', 'Republic of China', "People's Republic of China"],
  ESP: ['ES', 'ESP', 'Spain'],
  BEL: ['BE', 'BEL', 'Belgium'],
  NLD: ['NL', 'NLD', 'Netherlands', 'Holland'],
  GRC: ['GR', 'GRC', 'Greece'],
  EGY: ['EG', 'EGY', 'Egypt'],
  CAN: ['CA', 'CAN', 'Canada'],
  UKR: ['UA', 'UKR', 'Ukraine'],
  CZE: ['CZ', 'CZE', 'Czechia', 'Czech Republic', 'Czechoslovakia'],
  SRB: ['RS', 'SRB', 'Serbia', 'Yugoslavia'],
  KOR: ['KR', 'KOR', 'South Korea', 'Korea'],
  PRK: ['KP', 'PRK', 'North Korea'],
  VNM: ['VN', 'VNM', 'Vietnam', 'Viet Nam'],
  IRN: ['IR', 'IRN', 'Iran', 'Persia'],
  IRQ: ['IQ', 'IRQ', 'Iraq', 'Mesopotamia'],
  IND: ['IN', 'IND', 'India'],
  BRA: ['BR', 'BRA', 'Brazil'],
  AUS: ['AU', 'AUS', 'Australia'],
  NOR: ['NO', 'NOR', 'Norway'],
  SWE: ['SE', 'SWE', 'Sweden'],
  DNK: ['DK', 'DNK', 'Denmark'],
  FIN: ['FI', 'FIN', 'Finland'],
  CHE: ['CH', 'CHE', 'Switzerland'],
  HUN: ['HU', 'HUN', 'Hungary'],
  ROU: ['RO', 'ROU', 'Romania'],
  BGR: ['BG', 'BGR', 'Bulgaria'],
  BIH: ['BA', 'BIH', 'Bosnia and Herzegovina', 'Bosnia'],
  TUN: ['TN', 'TUN', 'Tunisia'],
  SYR: ['SY', 'SYR', 'Syria'],
  ISR: ['IL', 'ISR', 'Israel'],
  SAU: ['SA', 'SAU', 'Saudi Arabia'],
};

function cleanStr(val) {
  if (typeof val !== 'string') return '';
  const t = val.trim();
  if (!t || t === '-99' || t === '-1') return '';
  return t;
}

function buildCountryAliases(props, isoA3, isoA2, name) {
  const set = new Set();
  const candidates = [
    name,
    isoA3,
    isoA2,
    cleanStr(props.NAME_LONG),
    cleanStr(props.FORMAL_EN),
    cleanStr(props.BRK_NAME),
    cleanStr(props.ADMIN),
    cleanStr(props.SOVEREIGNT),
    cleanStr(props.ABBREV)?.replace(/\./g, ''),
    cleanStr(props.POSTAL),
    cleanStr(props.ADM0_A3),
    ...(EXTRA_ALIASES[isoA3] || []),
  ];
  for (const c of candidates) {
    if (c) set.add(c);
  }
  return Array.from(set);
}

const HISTORICAL_CITIES_SUPPLEMENT = [
  { id: 'columbus-nm', name: 'Columbus, N.M.', country: 'United States of America', isoA3: 'USA', lat: 31.8287, lon: -107.6401, isCapital: false, popRank: 4 },
  { id: 'dunkirk', name: 'Dunkirk', country: 'France', isoA3: 'FRA', lat: 51.0343, lon: 2.3768, isCapital: false, popRank: 6 },
  { id: 'stalingrad', name: 'Stalingrad', country: 'Russia', isoA3: 'RUS', lat: 48.708, lon: 44.5133, isCapital: false, popRank: 9 },
  { id: 'gettysburg', name: 'Gettysburg', country: 'United States of America', isoA3: 'USA', lat: 39.8309, lon: -77.2311, isCapital: false, popRank: 5 },
  { id: 'waterloo', name: 'Waterloo', country: 'Belgium', isoA3: 'BEL', lat: 50.7147, lon: 4.3991, isCapital: false, popRank: 5 },
  { id: 'caen', name: 'Caen', country: 'France', isoA3: 'FRA', lat: 49.1829, lon: -0.3707, isCapital: false, popRank: 6 },
  { id: 'pearl-harbor', name: 'Pearl Harbor', country: 'United States of America', isoA3: 'USA', lat: 21.3445, lon: -157.9748, isCapital: false, popRank: 7 },
  { id: 'hiroshima', name: 'Hiroshima', country: 'Japan', isoA3: 'JPN', lat: 34.3853, lon: 132.4553, isCapital: false, popRank: 9 },
  { id: 'nagasaki', name: 'Nagasaki', country: 'Japan', isoA3: 'JPN', lat: 32.7503, lon: 129.8779, isCapital: false, popRank: 8 },
  { id: 'sarajevo', name: 'Sarajevo', country: 'Bosnia and Herzegovina', isoA3: 'BIH', lat: 43.8563, lon: 18.4131, isCapital: true, popRank: 8 },
  { id: 'gallipoli', name: 'Gallipoli', country: 'Turkey', isoA3: 'TUR', lat: 40.4125, lon: 26.6708, isCapital: false, popRank: 5 },
  { id: 'yorktown', name: 'Yorktown', country: 'United States of America', isoA3: 'USA', lat: 37.2388, lon: -76.5097, isCapital: false, popRank: 5 },
  { id: 'carthage', name: 'Carthage', country: 'Tunisia', isoA3: 'TUN', lat: 36.8529, lon: 10.3233, isCapital: false, popRank: 6 },
  { id: 'sparta', name: 'Sparta', country: 'Greece', isoA3: 'GRC', lat: 37.0755, lon: 22.4303, isCapital: false, popRank: 5 },
  { id: 'pompeii', name: 'Pompeii', country: 'Italy', isoA3: 'ITA', lat: 40.7462, lon: 14.4989, isCapital: false, popRank: 5 },
  { id: 'babylon', name: 'Babylon', country: 'Iraq', isoA3: 'IRQ', lat: 32.5364, lon: 44.4208, isCapital: false, popRank: 6 },
  { id: 'constantinople', name: 'Constantinople', country: 'Turkey', isoA3: 'TUR', lat: 41.0082, lon: 28.9784, isCapital: false, popRank: 10 },
  { id: 'normandy', name: 'Normandy', country: 'France', isoA3: 'FRA', lat: 49.3697, lon: -0.8711, isCapital: false, popRank: 6 },
  { id: 'verdun', name: 'Verdun', country: 'France', isoA3: 'FRA', lat: 49.1599, lon: 5.3844, isCapital: false, popRank: 5 },
  { id: 'midway', name: 'Midway', country: 'United States of America', isoA3: 'USA', lat: 28.2072, lon: -177.3735, isCapital: false, popRank: 4 },
  { id: 'iwo-jima', name: 'Iwo Jima', country: 'Japan', isoA3: 'JPN', lat: 24.7858, lon: 141.3183, isCapital: false, popRank: 4 },
  { id: 'berlin', name: 'Berlin', country: 'Germany', isoA3: 'DEU', lat: 52.52, lon: 13.405, isCapital: true, popRank: 12 },
  { id: 'warsaw', name: 'Warsaw', country: 'Poland', isoA3: 'POL', lat: 52.2297, lon: 21.0122, isCapital: true, popRank: 11 },
  { id: 'london', name: 'London', country: 'United Kingdom', isoA3: 'GBR', lat: 51.5074, lon: -0.1278, isCapital: true, popRank: 13 },
  { id: 'moscow', name: 'Moscow', country: 'Russia', isoA3: 'RUS', lat: 55.7558, lon: 37.6173, isCapital: true, popRank: 13 },
  { id: 'paris', name: 'Paris', country: 'France', isoA3: 'FRA', lat: 48.8566, lon: 2.3522, isCapital: true, popRank: 13 },
  { id: 'rome', name: 'Rome', country: 'Italy', isoA3: 'ITA', lat: 41.9028, lon: 12.4964, isCapital: true, popRank: 11 },
  { id: 'mexico-city', name: 'Mexico City', country: 'Mexico', isoA3: 'MEX', lat: 19.4326, lon: -99.1332, isCapital: true, popRank: 13 },
  { id: 'washington-dc', name: 'Washington, D.C.', country: 'United States of America', isoA3: 'USA', lat: 38.9072, lon: -77.0369, isCapital: true, popRank: 11 },
];

async function downloadFile(url, destPath) {
  console.log(`[map-data] Downloading ${url} ...`);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText} for ${url}`);
  }
  const text = await res.text();
  fs.writeFileSync(destPath, text, 'utf8');
  console.log(`[map-data] Saved ${(text.length / 1024 / 1024).toFixed(2)} MB -> ${path.basename(destPath)}`);
  return JSON.parse(text);
}

function slugify(str) {
  return str
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeCityKey(name) {
  return name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function processCountries(geojson) {
  const countries = [];
  const usedIso = new Set();

  for (const feat of geojson.features || []) {
    const props = feat.properties || {};
    const geom = feat.geometry;
    if (!geom) continue;

    let isoA3 = cleanStr(props.ISO_A3) || cleanStr(props.ADM0_A3) || cleanStr(props.SOV_A3);
    // Natural Earth puts -99 for France/Norway ISO_A3; ADM0_A3 has FRA/NOR
    if (cleanStr(props.ADM0_A3) === 'FRA') isoA3 = 'FRA';
    if (cleanStr(props.ADM0_A3) === 'NOR') isoA3 = 'NOR';
    if (!isoA3) continue;

    // Deduplicate if multiple features share ADM0_A3 (keep unique id if needed)
    if (usedIso.has(isoA3)) {
      const alt = cleanStr(props.ADM0_A3) || cleanStr(props.GU_A3);
      if (alt && !usedIso.has(alt)) {
        isoA3 = alt;
      } else {
        continue;
      }
    }
    usedIso.add(isoA3);

    let isoA2 = cleanStr(props.ISO_A2);
    if (isoA3 === 'FRA' && !isoA2) isoA2 = 'FR';
    if (isoA3 === 'NOR' && !isoA2) isoA2 = 'NO';

    const name = cleanStr(props.NAME) || cleanStr(props.ADMIN) || isoA3;
    const continent = cleanStr(props.CONTINENT) || 'Unknown';
    const subregion = cleanStr(props.SUBREGION) || continent;

    const polyArrays =
      geom.type === 'Polygon'
        ? [geom.coordinates]
        : geom.type === 'MultiPolygon'
          ? geom.coordinates
          : [];

    const allRings = [];
    for (const poly of polyArrays) {
      const rings = projectPolygonRings(poly);
      for (const r of rings) {
        allRings.push(r);
      }
    }

    if (allRings.length === 0) continue;

    // Filter out micro-sliver islands only if larger polygons exist
    const maxArea = Math.max(...allRings.map((r) => r.stats.area));
    const keptRings = allRings.filter((r) => {
      if (r.isHole) return r.stats.area >= 0.8;
      if (maxArea <= 4) return true;
      const w = r.stats.maxX - r.stats.minX;
      const h = r.stats.maxY - r.stats.minY;
      return r.stats.area >= 0.6 || w >= 1.5 || h >= 1.5;
    });

    const finalRings = keptRings.length > 0 ? keptRings : allRings;

    // Full bbox
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let largestOuter = finalRings[0];
    for (const r of finalRings) {
      if (r.stats.minX < minX) minX = r.stats.minX;
      if (r.stats.minY < minY) minY = r.stats.minY;
      if (r.stats.maxX > maxX) maxX = r.stats.maxX;
      if (r.stats.maxY > maxY) maxY = r.stats.maxY;
      if (!r.isHole && r.stats.area > largestOuter.stats.area) {
        largestOuter = r;
      }
    }

    // Compute focusBbox (polygons within 450px of largest polygon, avoids French Guiana blowing up France zoom)
    const lx1 = largestOuter.stats.minX;
    const ly1 = largestOuter.stats.minY;
    const lx2 = largestOuter.stats.maxX;
    const ly2 = largestOuter.stats.maxY;
    let fMinX = lx1;
    let fMinY = ly1;
    let fMaxX = lx2;
    let fMaxY = ly2;
    for (const r of finalRings) {
      if (r.isHole) continue;
      const distX = Math.max(0, r.stats.minX - lx2, lx1 - r.stats.maxX);
      const distY = Math.max(0, r.stats.minY - ly2, ly1 - r.stats.maxY);
      if (Math.hypot(distX, distY) <= 320) {
        if (r.stats.minX < fMinX) fMinX = r.stats.minX;
        if (r.stats.minY < fMinY) fMinY = r.stats.minY;
        if (r.stats.maxX > fMaxX) fMaxX = r.stats.maxX;
        if (r.stats.maxY > fMaxY) fMaxY = r.stats.maxY;
      }
    }

    const pathStr = ringsToSvgPath(finalRings);
    if (!pathStr) continue;

    const aliases = buildCountryAliases(props, isoA3, isoA2, name);

    countries.push({
      isoA3,
      isoA2,
      name,
      aliases,
      continent,
      subregion,
      bbox: [round1(minX), round1(minY), round1(maxX), round1(maxY)],
      focusBbox: [round1(fMinX), round1(fMinY), round1(fMaxX), round1(fMaxY)],
      centroid: [round1(largestOuter.stats.cx), round1(largestOuter.stats.cy)],
      path: pathStr,
    });
  }

  countries.sort((a, b) => a.isoA3.localeCompare(b.isoA3));
  return countries;
}

function processCities(placesGeojson) {
  const cities = [];
  const seenKeys = new Set();
  const usedIds = new Set();

  function makeUniqueId(base) {
    let id = base || 'city';
    if (!usedIds.has(id)) {
      usedIds.add(id);
      return id;
    }
    let idx = 2;
    while (usedIds.has(`${id}-${idx}`)) idx++;
    const unique = `${id}-${idx}`;
    usedIds.add(unique);
    return unique;
  }

  // First add Natural Earth populated places
  for (const feat of placesGeojson.features || []) {
    const props = feat.properties || {};
    const geom = feat.geometry;
    if (!geom || geom.type !== 'Point' || !Array.isArray(geom.coordinates)) continue;

    const lon = Number(geom.coordinates[0]);
    const lat = Number(geom.coordinates[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;

    const name = cleanStr(props.name) || cleanStr(props.nameascii) || cleanStr(props.NAME);
    if (!name) continue;

    const country = cleanStr(props.adm0name) || cleanStr(props.sov0name) || 'Unknown';
    let isoA3 = cleanStr(props.adm0_a3) || cleanStr(props.sov_a3) || '';
    if (country === 'France' && !isoA3) isoA3 = 'FRA';
    if (country === 'Norway' && !isoA3) isoA3 = 'NOR';

    const isCapital =
      props.adm0cap === 1 ||
      props.featurecla === 'Admin-0 capital' ||
      props.featurecla === 'Admin-0 capital alt';

    const popMax = Number(props.pop_max) || 0;
    const rankFromPop =
      popMax > 10_000_000 ? 14 :
      popMax > 5_000_000 ? 13 :
      popMax > 2_000_000 ? 12 :
      popMax > 1_000_000 ? 11 :
      popMax > 500_000 ? 10 :
      popMax > 200_000 ? 9 :
      popMax > 100_000 ? 8 :
      popMax > 50_000 ? 7 : 6;
    const popRank = Number(props.rank_max) || rankFromPop;

    const { x, y } = latLonToMap(lat, lon);
    const id = makeUniqueId(slugify(`${name}-${isoA3 || country}`));
    const key = `${normalizeCityKey(name)}::${isoA3}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);

    cities.push({
      id,
      name,
      country,
      isoA3,
      lat: round4(lat),
      lon: round4(lon),
      x: round1(x),
      y: round1(y),
      isCapital,
      popRank,
    });
  }

  // Merge / add HISTORICAL_CITIES_SUPPLEMENT
  const supplementFormatted = HISTORICAL_CITIES_SUPPLEMENT.map((c) => {
    const { x, y } = latLonToMap(c.lat, c.lon);
    return {
      ...c,
      x: round1(x),
      y: round1(y),
    };
  });

  for (const hc of supplementFormatted) {
    const key = `${normalizeCityKey(hc.name)}::${hc.isoA3}`;
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      usedIds.add(hc.id);
      cities.push(hc);
    }
  }

  return { cities, supplement: supplementFormatted };
}

function emitCountriesTs(countries) {
  const header = `// Auto-generated from Public Domain Natural Earth 50m (ne_50m_admin_0_countries)
// Do not edit by hand; regenerate via \`node scripts/build_world_map_data.mjs\`.

export interface CountryRecord {
  isoA3: string;
  isoA2: string;
  name: string;
  aliases: string[];
  continent: string;
  subregion: string;
  bbox: [number, number, number, number];
  focusBbox: [number, number, number, number];
  centroid: [number, number];
  path: string;
}

export const WORLD_COUNTRIES: CountryRecord[] = [
`;

  const lines = countries.map((c) => `  ${JSON.stringify(c)},`).join('\n');

  const footer = `
];

export const COUNTRY_BY_ISO3: Record<string, CountryRecord> = Object.fromEntries(
  WORLD_COUNTRIES.map((c) => [c.isoA3.toUpperCase(), c])
);
`;
  return header + lines + footer;
}

function emitCitiesTs(cities, supplement) {
  const header = `// Auto-generated from Public Domain Natural Earth 50m (ne_50m_populated_places_simple)
// plus curated HISTORICAL_CITIES_SUPPLEMENT.
// Do not edit by hand; regenerate via \`node scripts/build_world_map_data.mjs\`.

export interface CityRecord {
  id: string;
  name: string;
  country: string;
  isoA3: string;
  lat: number;
  lon: number;
  x: number;
  y: number;
  isCapital: boolean;
  popRank: number;
}

export const HISTORICAL_CITIES_SUPPLEMENT: CityRecord[] = [
${supplement.map((c) => `  ${JSON.stringify(c)},`).join('\n')}
];

export const WORLD_CITIES: CityRecord[] = [
`;

  const lines = cities.map((c) => `  ${JSON.stringify(c)},`).join('\n');
  const footer = `\n];\n`;
  return header + lines + footer;
}

async function main() {
  fs.mkdirSync(TMP_DIR, { recursive: true });
  fs.mkdirSync(path.dirname(OUT_COUNTRIES), { recursive: true });

  const countriesPath = path.join(TMP_DIR, 'countries.geojson');
  const placesPath = path.join(TMP_DIR, 'places.geojson');

  let countriesJson;
  try {
    countriesJson = await downloadFile(COUNTRIES_URL, countriesPath);
  } catch (err) {
    console.warn(`[map-data] Primary countries URL failed (${err.message}); trying fallback...`);
    countriesJson = await downloadFile(FALLBACK_COUNTRIES_URL, countriesPath);
  }

  const placesJson = await downloadFile(PLACES_URL, placesPath);

  const countries = processCountries(countriesJson);
  const { cities, supplement } = processCities(placesJson);

  fs.writeFileSync(OUT_COUNTRIES, emitCountriesTs(countries), 'utf8');
  fs.writeFileSync(OUT_CITIES, emitCitiesTs(cities, supplement), 'utf8');

  // Clean up raw temp GeoJSONs so the repo stays lean
  fs.rmSync(TMP_DIR, { recursive: true, force: true });

  const countriesSizeKb = (fs.statSync(OUT_COUNTRIES).size / 1024).toFixed(1);
  const citiesSizeKb = (fs.statSync(OUT_CITIES).size / 1024).toFixed(1);
  console.log(
    `[map-data] Generated ${countries.length} countries (${countriesSizeKb} KB) and ${cities.length} cities (${citiesSizeKb} KB). Temp files removed.`
  );
}

main().catch((err) => {
  console.error('[map-data] ERROR:', err);
  process.exit(1);
});

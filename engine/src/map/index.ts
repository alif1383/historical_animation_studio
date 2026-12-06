import { HISTORICAL_CITIES_SUPPLEMENT, WORLD_CITIES, type CityRecord } from './data/worldCities';
import { COUNTRY_BY_ISO3, WORLD_COUNTRIES, type CountryRecord } from './data/worldCountries';
import { renderMapLayer, renderMapSvg, type MapRenderOptions } from './mapRenderer';
import {
  MAP_MAX_LAT,
  MAP_MIN_LAT,
  MAP_WORLD_SIZE,
  buildGreatCircleOrArcPath,
  computeViewportTransform,
  fitCountries,
  latLonToMap,
  mapToLatLon,
  resolveCountryRecord,
  samplePathPointAndAngle,
  slicePointsByProgress,
  worldToStage,
  type LatLon,
  type MapPoint,
  type PathSample,
  type ViewportTransform,
} from './projection';

export {
  COUNTRY_BY_ISO3,
  HISTORICAL_CITIES_SUPPLEMENT,
  MAP_MAX_LAT,
  MAP_MIN_LAT,
  MAP_WORLD_SIZE,
  WORLD_CITIES,
  WORLD_COUNTRIES,
  buildGreatCircleOrArcPath,
  computeViewportTransform,
  fitCountries,
  latLonToMap,
  mapToLatLon,
  renderMapLayer,
  renderMapSvg,
  resolveCountryRecord,
  samplePathPointAndAngle,
  slicePointsByProgress,
  worldToStage,
};

export type {
  CityRecord,
  CountryRecord,
  LatLon,
  MapPoint,
  MapRenderOptions,
  PathSample,
  ViewportTransform,
};

function normalizeText(raw: string): string {
  return raw
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

function normalizeAlnum(raw: string): string {
  return normalizeText(raw).replace(/[^a-z0-9]/g, '');
}

/**
 * Looks up a country by ISO-A3 code, ISO-A2 code, canonical name, or historical/common alias
 * (e.g., `'USA'`, `'US'`, `'UK'`, `'Britain'`, `'USSR'`, `'Germany'`, `'Poland'`).
 */
export function findCountry(query: string): CountryRecord | undefined {
  const direct = resolveCountryRecord(query);
  if (direct) return direct;

  const qNorm = normalizeAlnum(query);
  if (!qNorm) return undefined;

  return WORLD_COUNTRIES.find(
    (c) =>
      normalizeAlnum(c.name) === qNorm ||
      c.aliases.some((a) => normalizeAlnum(a) === qNorm)
  );
}

/**
 * Returns all bundled Natural Earth 50m countries.
 */
export function listAllCountries(): CountryRecord[] {
  return WORLD_COUNTRIES.slice();
}

/**
 * Searches countries by name, ISO code, alias, continent, or subregion.
 */
export function searchCountries(query: string, limit = 25): CountryRecord[] {
  const q = normalizeText(query);
  if (!q) return WORLD_COUNTRIES.slice(0, limit);

  const scored: Array<{ country: CountryRecord; score: number }> = [];
  for (const c of WORLD_COUNTRIES) {
    const iso3 = c.isoA3.toLowerCase();
    const iso2 = c.isoA2.toLowerCase();
    const name = normalizeText(c.name);
    let score = 0;

    if (iso3 === q || iso2 === q || name === q) {
      score = 100;
    } else if (c.aliases.some((a) => normalizeText(a) === q)) {
      score = 90;
    } else if (name.startsWith(q) || iso3.startsWith(q)) {
      score = 70;
    } else if (
      name.includes(q) ||
      c.aliases.some((a) => normalizeText(a).includes(q)) ||
      c.continent.toLowerCase().includes(q) ||
      c.subregion.toLowerCase().includes(q)
    ) {
      score = 40;
    }

    if (score > 0) scored.push({ country: c, score });
  }

  scored.sort((a, b) => b.score - a.score || a.country.name.localeCompare(b.country.name));
  return scored.slice(0, limit).map((s) => s.country);
}

/**
 * Looks up a city by name (or ID) from `WORLD_CITIES` + `HISTORICAL_CITIES_SUPPLEMENT`,
 * optionally constrained by country ISO code or alias.
 */
export function findCity(
  query: string,
  countryCodeOrAlias?: string
): CityRecord | undefined {
  const qRaw = normalizeText(query);
  const qAlnum = normalizeAlnum(query);
  if (!qRaw && !qAlnum) return undefined;

  let targetIso: string | undefined;
  if (countryCodeOrAlias) {
    const resolved = findCountry(countryCodeOrAlias);
    targetIso = resolved ? resolved.isoA3 : countryCodeOrAlias.trim().toUpperCase();
  }

  const allPool = [...HISTORICAL_CITIES_SUPPLEMENT, ...WORLD_CITIES];
  const pool = targetIso
    ? allPool.filter((c) => c.isoA3.toUpperCase() === targetIso)
    : allPool;

  let best: CityRecord | undefined;
  let bestScore = -1;

  for (const city of pool) {
    const cId = city.id.toLowerCase();
    const cName = normalizeText(city.name);
    const cAlnum = normalizeAlnum(city.name);
    let score = 0;

    if (cId === qRaw || cName === qRaw) {
      score = 1000;
    } else if (cAlnum === qAlnum) {
      score = 900;
    } else if (cName.startsWith(qRaw) || cAlnum.startsWith(qAlnum)) {
      score = 600;
    } else if (cName.includes(qRaw) || cAlnum.includes(qAlnum)) {
      score = 300;
    }

    if (score === 0) continue;
    score += (city.isCapital ? 25 : 0) + city.popRank;
    if (score > bestScore) {
      bestScore = score;
      best = city;
    }
  }

  return best;
}

/**
 * Returns all cities belonging to a country (accepts ISO-A3, ISO-A2, name, or alias),
 * sorted with capitals first and then by descending `popRank`.
 */
export function getCitiesByCountry(codeOrAlias: string): CityRecord[] {
  const country = findCountry(codeOrAlias);
  const iso = country ? country.isoA3.toUpperCase() : codeOrAlias.trim().toUpperCase();
  if (!iso) return [];

  const seen = new Set<string>();
  const matches: CityRecord[] = [];
  for (const city of [...HISTORICAL_CITIES_SUPPLEMENT, ...WORLD_CITIES]) {
    if (city.isoA3.toUpperCase() !== iso) continue;
    const key = `${normalizeAlnum(city.name)}::${iso}`;
    if (seen.has(key)) continue;
    seen.add(key);
    matches.push(city);
  }

  matches.sort(
    (a, b) =>
      Number(b.isCapital) - Number(a.isCapital) ||
      b.popRank - a.popRank ||
      a.name.localeCompare(b.name)
  );
  return matches;
}

/**
 * Searches cities by name or country, prioritizing exact/prefix matches, capitals, and `popRank`.
 */
export function searchCities(query: string, limit = 30): CityRecord[] {
  const q = normalizeText(query);
  const qAlnum = normalizeAlnum(query);
  const seen = new Set<string>();
  const uniquePool: CityRecord[] = [];

  for (const city of [...HISTORICAL_CITIES_SUPPLEMENT, ...WORLD_CITIES]) {
    const key = `${normalizeAlnum(city.name)}::${city.isoA3.toUpperCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    uniquePool.push(city);
  }

  if (!q) {
    return uniquePool
      .sort((a, b) => b.popRank - a.popRank || a.name.localeCompare(b.name))
      .slice(0, limit);
  }

  const scored: Array<{ city: CityRecord; score: number }> = [];
  for (const city of uniquePool) {
    const cName = normalizeText(city.name);
    const cAlnum = normalizeAlnum(city.name);
    const cCountry = normalizeText(city.country);
    let score = 0;

    if (cName === q || cAlnum === qAlnum) {
      score = 1000;
    } else if (cName.startsWith(q) || cAlnum.startsWith(qAlnum)) {
      score = 700;
    } else if (cName.includes(q) || cAlnum.includes(qAlnum)) {
      score = 450;
    } else if (cCountry.includes(q) || city.isoA3.toLowerCase() === q) {
      score = 200;
    }

    if (score > 0) {
      score += (city.isCapital ? 25 : 0) + city.popRank;
      scored.push({ city, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.city.name.localeCompare(b.city.name));
  return scored.slice(0, limit).map((s) => s.city);
}

# Historical Map Catalog & Projection Reference (`MAP_CATALOG.md`)

> Authoritative reference for **Animated History Studio** (`src/map/`). Bundled from Public Domain **Natural Earth 50m** (`242` countries + `1,265` populated places) plus `29` curated historical locations (`HISTORICAL_CITIES_SUPPLEMENT`).

---

## 1. Dataset Summary (`src/map/data/`)

| Export | File | Count | Record Shape |
|---|---|---|---|
| `WORLD_COUNTRIES` | `src/map/data/worldCountries.ts` | **242** | `{ isoA3, isoA2, name, aliases, continent, subregion, bbox, focusBbox, centroid, path }` |
| `COUNTRY_BY_ISO3` | `src/map/data/worldCountries.ts` | **242** | `Record<string, CountryRecord>` keyed by uppercase ISO-A3 |
| `WORLD_CITIES` | `src/map/data/worldCities.ts` | **1,265** | `{ id, name, country, isoA3, lat, lon, x, y, isCapital, popRank }` |
| `HISTORICAL_CITIES_SUPPLEMENT` | `src/map/data/worldCities.ts` | **29** | Same `CityRecord` shape; prioritized first in `findCity` / `searchCities` |

---

## 2. Historical Cities Supplement (`HISTORICAL_CITIES_SUPPLEMENT`)

All 29 historical cities & capitals below are guaranteed present regardless of modern population rank:

| City Name | ID | Country (`isoA3`) | Latitude | Longitude | Capital |
|---|---|---|---:|---:|:---:|
| `Columbus, N.M.` | `columbus-nm` | `USA` | `31.8287` | `-107.6401` | — |
| `Dunkirk` | `dunkirk` | `FRA` | `51.0343` | `2.3768` | — |
| `Stalingrad` | `stalingrad` | `RUS` | `48.7080` | `44.5133` | — |
| `Gettysburg` | `gettysburg` | `USA` | `39.8309` | `-77.2311` | — |
| `Waterloo` | `waterloo` | `BEL` | `50.7147` | `4.3991` | — |
| `Caen` | `caen` | `FRA` | `49.1829` | `-0.3707` | — |
| `Pearl Harbor` | `pearl-harbor` | `USA` | `21.3445` | `-157.9748` | — |
| `Hiroshima` | `hiroshima` | `JPN` | `34.3853` | `132.4553` | — |
| `Nagasaki` | `nagasaki` | `JPN` | `32.7503` | `129.8779` | — |
| `Sarajevo` | `sarajevo` | `BIH` | `43.8563` | `18.4131` | Yes |
| `Gallipoli` | `gallipoli` | `TUR` | `40.4125` | `26.6708` | — |
| `Yorktown` | `yorktown` | `USA` | `37.2388` | `-76.5097` | — |
| `Carthage` | `carthage` | `TUN` | `36.8529` | `10.3233` | — |
| `Sparta` | `sparta` | `GRC` | `37.0755` | `22.4303` | — |
| `Pompeii` | `pompeii` | `ITA` | `40.7462` | `14.4989` | — |
| `Babylon` | `babylon` | `IRQ` | `32.5364` | `44.4208` | — |
| `Constantinople` | `constantinople` | `TUR` | `41.0082` | `28.9784` | — |
| `Normandy` | `normandy` | `FRA` | `49.3697` | `-0.8711` | — |
| `Verdun` | `verdun` | `FRA` | `49.1599` | `5.3844` | — |
| `Midway` | `midway` | `USA` | `28.2072` | `-177.3735` | — |
| `Iwo Jima` | `iwo-jima` | `JPN` | `24.7858` | `141.3183` | — |
| `Berlin` | `berlin` | `DEU` | `52.5200` | `13.4050` | Yes |
| `Warsaw` | `warsaw` | `POL` | `52.2297` | `21.0122` | Yes |
| `London` | `london` | `GBR` | `51.5074` | `-0.1278` | Yes |
| `Moscow` | `moscow` | `RUS` | `55.7558` | `37.6173` | Yes |
| `Paris` | `paris` | `FRA` | `48.8566` | `2.3522` | Yes |
| `Rome` | `rome` | `ITA` | `41.9028` | `12.4964` | Yes |
| `Mexico City` | `mexico-city` | `MEX` | `19.4326` | `-99.1332` | Yes |
| `Washington, D.C.` | `washington-dc` | `USA` | `38.9072` | `-77.0369` | Yes |

*(Plus `1,265` world cities and capitals in `WORLD_CITIES` searchable via `findCity`, `searchCities`, and `getCitiesByCountry`.)*

---

## 3. Pinned Country Aliases (`resolveCountryRecord` & `findCountry`)

`countryColors` keys and `fitCountries([...])` accept ISO-A3, ISO-A2, official names, or common historical aliases:

| Accepted Keys / Aliases | Resolved ISO-A3 |
|---|---|
| `'USA'`, `'US'`, `'America'`, `'United States'` | `USA` |
| `'GBR'`, `'UK'`, `'GB'`, `'Britain'`, `'Great Britain'`, `'England'`, `'United Kingdom'` | `GBR` |
| `'DEU'`, `'DE'`, `'Germany'` | `DEU` |
| `'RUS'`, `'RU'`, `'Russia'`, `'USSR'`, `'Soviet Union'` | `RUS` |
| `'POL'`, `'PL'`, `'Poland'` | `POL` |
| `'MEX'`, `'MX'`, `'Mexico'` | `MEX` |
| `'ITA'`, `'IT'`, `'Italy'` | `ITA` |
| `'FRA'`, `'FR'`, `'France'` | `FRA` |
| `'JPN'`, `'JP'`, `'Japan'` | `JPN` |
| `'CHN'`, `'CN'`, `'China'` | `CHN` |
| `'TUR'`, `'TR'`, `'Turkey'`, `'Ottoman Empire'` | `TUR` |

All other `242` countries resolve by `isoA3`, `isoA2`, `name`, or Natural Earth `aliases` (accent-insensitive).

---

## 4. Projection, Rendering & Lookup API (`src/map/index.ts`)

- `latLonToMap(lat, lon)` → `{ x, y }` in `[0..4096]` Web Mercator world space (lat clamped `[-82, 82]`)
- `mapToLatLon(x, y)` → `{ lat, lon }`
- `computeViewportTransform(viewport, stageWidth?, stageHeight?)` → `ViewportTransform` (`scale`, `translateX`, `translateY`, `svgTransform`)
- `worldToStage(pt, vt)` → `{ x, y }` in stage pixels
- `fitCountries(codes, stageWidth?, stageHeight?, padding?)` → `MapViewport`
- `buildGreatCircleOrArcPath(fromLatLon, toLatLon, curvature?, segments?)` → `MapPoint[]`
- `samplePathPointAndAngle(points, t)` → `{ x, y, angleDeg, tangentX, tangentY }`
- `slicePointsByProgress(points, progress)` → `MapPoint[]`
- `findCountry(query)`, `resolveCountryRecord(codeOrAlias)`, `listAllCountries()`, `searchCountries(query, limit?)`
- `findCity(query, countryCodeOrAlias?)`, `getCitiesByCountry(codeOrAlias)`, `searchCities(query, limit?)`
- `renderMapLayer(node, state?, options?)` → `<g>` layer for `src/engine/renderer.ts`
- `renderMapSvg(node, state?, options?)` → standalone `<svg>` for Atlas Explorer & unit tests

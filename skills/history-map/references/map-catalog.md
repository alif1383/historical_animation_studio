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

## 4. Faction Palette & Custom Historical Borders

### Recommended Faction Tokens (`TOKENS.colors`)
- **Allied / Entente**: `usaPink` (`#E57A9E`), `usaPurple` (`#8D5BA6`), `britainPurple` (`#7E57A4`), `franceBlue` (`#3F6FB5`), `ussrOrange` (`#E07A38`)
- **Central / Axis Powers**: `axisRed` (`#C93A3A`), `germanyGrey` (`#6B7280`), `italyGreen` (`#5B8C5A`)
- **Neutral / Other**: `landTan` (`#B8A88A`), `landOlive` (`#98A07D`), `mexicoYellow` (`#E8C547`)

### Custom Historical Borders (`customRegions: MapCustomRegion[]`)
When historical borders differ from modern country polygons (e.g., 1944 German-occupied Europe, 1914 Austria-Hungary, Partitioned Poland, Confederate States), supply `customRegions`:
- `points`: `Array<[number, number]>` in `[lat, lon]` degrees (minimum 3 points; auto-closed).
- `fill`, `stroke`, `strokeWidth`, `opacity`, `label`, `visible`.
- Drawn inside the same `#map-relief` clipped land relief group so custom territories inherit the same shaded topographic relief as `WORLD_COUNTRIES`.

---

## 5. Regenerating the Dataset (`scripts/build_world_map_data.mjs`)

To rebuild `worldCountries.ts` or `worldCities.ts` from Natural Earth 50m GeoJSONs (or add more entries to `HISTORICAL_CITIES_SUPPLEMENT`):
1. Edit `HISTORICAL_CITIES_SUPPLEMENT` in `scripts/build_world_map_data.mjs`.
2. Run `agy-node scripts/build_world_map_data.mjs` inside `engine/`.
3. Verify `agy-node scripts/studio-cli.mjs test`.

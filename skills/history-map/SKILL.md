---
name: history-map
description: "Author accurate, crisp vector historical maps using the bundled Natural Earth 50m world countries (242) and cities (1,265 + 29 historical cities), Web Mercator projection helpers (latLonToMap, fitCountries), shaded topographic relief (#map-relief), faction countryColors, custom historical regions (customRegions), animated directional/flight arrows with auto-oriented travelers (bomber_plane, battleship, troop_column), city markers, region labels, and map-anchored units."
---

# Historical World & Regional Map Skill (`src/map/`)

This skill is the authoritative guide for authoring **accurate, MapLore / OverSimplified-style historical maps** inside **Animated History Studio** (`<workspace>/src/map/`).

> [!IMPORTANT]
> - **Never hand-draw crude fake country shapes.** Every map uses the bundled Public Domain **Natural Earth 50m** dataset (`242` countries in `WORLD_COUNTRIES`, `1,265` populated places in `WORLD_CITIES`, and `29` curated entries in `HISTORICAL_CITIES_SUPPLEMENT`).
> - See [references/map-catalog.md](references/map-catalog.md) (mirrored at `<workspace>/docs/MAP_CATALOG.md`) for the complete country/alias table, historical cities list, and projection API reference.

---

## 1. Visual Architecture of a Map Layer (`renderMapLayer`)

Every `MapNode` (`type: 'map'`) renders in clean, crisp vector layers inside `src/map/mapRenderer.ts`:
1. **Deep Teal-Blue Ocean**: Full stage ocean backdrop (`TOKENS.colors.oceanTeal` `#0F4C64` by default, or `oceanColor` override).
2. **Base Land & Faction Colors (`countryColors`)**: All visible Natural Earth 50m countries (`defaultLandColor` `#B8A88A` / `#98A07D`, overridden per country via `countryColors` keyed by ISO-A3 code or common alias like `'USA'`, `'Britain'`, `'Germany'`, `'USSR'`).
3. **Custom Historical Borders (`customRegions`)**: Arbitrary historical territory polygons in `[lat, lon][]` order (e.g., 1944 Axis-occupied Europe, 1914 Austria-Hungary, Roman Empire) layered cleanly over modern borders.
4. **Topographic Shaded Relief (`#map-relief`)**: When `shadedRelief !== false`, composites `<filter id="map-relief">` (`<feTurbulence>` + `<feDiffuseLighting azimuth="315" elevation="48">`) with `mix-blend-mode: multiply` clipped to the land silhouette union so all faction colors show raised relief while oceans remain crisp teal.
5. **Crisp Country Borders (`showBorders !== false`)**: Ink borders (`TOKENS.colors.borderInk` `#1C1B18`, `stroke-width: 1.2` scaled cleanly to viewport zoom).
6. **Animated Arrows & Flight Paths (`arrows`)**:
   - `'solid'`: Thick directional outlined arrow (`arrowMagenta` `#D9388A` etc.) with optional arrowhead.
   - `'dashed'` / `'flight'`: Dashed yellow airlift/supply route (`TOKENS.colors.flightPathYellow` `#FACC15`, `dasharrayFlight: '8 6'`).
   - Animate `progress` (`0..1`) via timeline `arrowProgress` or per-arrow `arrowProgressById: { [arrowId]: progress }`.
   - Attach `traveler: 'bomber_plane' | 'battleship' | 'troop_column'` so the icon rides along the arc tip and **auto-orients to the path tangent**.
7. **City Markers (`cities`) & Region Labels (`regionLabels`)**:
   - City markers render as bright yellow dots (`#F7D23B`) with thick dark outlines and bold uppercase white labels with dark stroke (`labelOffsetX`, `labelOffsetY`, `anchor`).
   - Region labels (`BRITAIN`, `ITALY BASES`, `GERMANY`) render in bold condensed uppercase with dark stroke.
8. **Map-Anchored Units & Callouts (`unitOverlays`)**:
   - Place `soldier_squad`, `character`, `prop`, `explosion`, `bomber_plane`, `battleship`, `stamp_banner`, or `wax_envelope` directly at geographic `(lat, lon)` coordinates.

---

## 2. Quick-Start `MapNode` Example (Vertical `540×960` Shorts)

```typescript
import { TOKENS } from '../theme/tokens';
import type { MapNode } from '../engine/schema';
import { findCity, fitCountries } from '../map';

const warsaw = findCity('Warsaw')!;

const EUROPE_AIRLIFT_MAP: MapNode = {
  id: 'europe-map',
  type: 'map',
  zIndex: 5,
  x: 0,
  y: 0,
  // Auto-fit Europe cleanly inside the 540x960 Shorts stage (or pass centerLat/centerLon/zoom)
  viewport: fitCountries(['GBR', 'FRA', 'DEU', 'POL', 'ITA'], 540, 960, 28),
  oceanColor: TOKENS.colors.oceanTeal,
  defaultLandColor: TOKENS.colors.landTan,
  shadedRelief: true,
  showBorders: true,
  countryColors: {
    Britain: TOKENS.colors.britainPurple,
    USSR: TOKENS.colors.ussrOrange,
    Poland: TOKENS.colors.axisRed,
    Germany: TOKENS.colors.axisRed,
  },
  customRegions: [
    {
      id: 'southern-allied-italy',
      label: 'ITALY BASES',
      fill: TOKENS.colors.britainPurple,
      points: [
        [41.5, 13.0],
        [41.2, 16.9],
        [39.8, 18.4],
        [38.0, 15.6],
        [40.2, 14.0],
      ],
    },
  ],
  cities: [
    {
      name: warsaw.name,
      lat: warsaw.lat,
      lon: warsaw.lon,
      label: 'WARSAW',
      labelOffsetX: 10,
      labelOffsetY: -8,
      anchor: 'start',
    },
  ],
  regionLabels: [
    { text: 'BRITAIN', lat: 53.5, lon: -2.0 },
    { text: 'ITALY BASES', lat: 40.3, lon: 15.8 },
  ],
  arrows: [
    {
      id: 'italy-to-warsaw',
      fromLatLon: [41.11, 16.87], // Bari, Italy
      toLatLon: [warsaw.lat, warsaw.lon],
      style: 'flight',
      color: TOKENS.colors.flightPathYellow,
      curvature: -0.16,
      progress: 0,
      traveler: 'bomber_plane',
      travelerScale: 0.9,
    },
  ],
};
```

---

## 3. Animating Map Viewports & Routes on the Timeline

Use `TimelineTrack` keyframes in `src/scenes/<sceneName>.ts` to pan/zoom or progress arrows smoothly at **30 FPS**:

```typescript
{
  nodeId: 'europe-map',
  keyframes: [
    { time: 14.0, visible: true, hold: true, arrowProgressById: { 'italy-to-warsaw': 0.05 } },
    { time: 18.5, easing: 'easeInOutCubic', arrowProgressById: { 'italy-to-warsaw': 1.0 } },
    // Optional camera zoom / pan on the map:
    { time: 20.0, centerLat: 52.2, centerLon: 21.0, zoom: 6.5, easing: 'easeOutCubic' },
  ],
}
```

- **Overriding `fitCountries` with Keyframes**: If a `NodeKeyframe` sets `centerLat`, `centerLon`, or `zoom` different from `node.viewport`, `resolveEffectiveViewport` switches smoothly to the keyframed viewport; otherwise `viewport.fitCountries` auto-fits the listed countries with `padding`.
- **Shorts Safe-Zone Check**: Keep `cityMarkers`, `regionLabels`, and arrow destinations inside `x: 24..450` and `y: 110..810` (`TOKENS.safeZone`) by tuning `fitCountries(..., padding)` or `centerLat`/`centerLon`/`zoom`.

---

## 4. Exported Projection & Lookup API (`src/map/index.ts`)

| Helper / Constant | Signature & Purpose |
|---|---|
| `MAP_WORLD_SIZE` / `MAP_MIN_LAT` / `MAP_MAX_LAT` | `4096`, `-82`, `82` — Web Mercator world dimensions |
| `WORLD_COUNTRIES` / `COUNTRY_BY_ISO3` | `242` Natural Earth 50m `CountryRecord` entries (`isoA3`, `isoA2`, `name`, `aliases`, `bbox`, `focusBbox`, `centroid`, `path`) |
| `WORLD_CITIES` / `HISTORICAL_CITIES_SUPPLEMENT` | `1,265` Natural Earth places + `29` historical cities (`CityRecord`) |
| `latLonToMap(lat, lon)` | Projects degrees `(lat, lon)` → `{ x, y }` in `[0..4096]` |
| `mapToLatLon(x, y)` | Inverse projection `{ x, y }` → `{ lat, lon }` |
| `computeViewportTransform(viewport, w?, h?)` | Computes `ViewportTransform` (`scale`, `translateX`, `translateY`, `svgTransform`) |
| `worldToStage(pt, vt)` | Converts `[0..4096]` map point → stage pixel `{ x, y }` |
| `fitCountries(codes, w?, h?, padding?)` | Computes tight `MapViewport` framing the specified country codes/aliases |
| `buildGreatCircleOrArcPath(from, to, curvature?, segments?)` | Generates quadratic Bezier arc `MapPoint[]` in world space |
| `samplePathPointAndAngle(points, t)` | Samples `{ x, y, angleDeg, tangentX, tangentY }` along an arc at `t` in `[0..1]` |
| `slicePointsByProgress(points, progress)` | Slices an arc polyline up to normalized arc-length `progress` |
| `findCountry(query)` / `resolveCountryRecord(q)` | Lookup country by ISO-A3, ISO-A2, name, or historical alias (`'Britain'`, `'USSR'`, `'USA'`) |
| `findCity(query, country?)` | Lookup city from `HISTORICAL_CITIES_SUPPLEMENT` + `WORLD_CITIES` |
| `getCitiesByCountry(codeOrAlias)` | Returns sorted `CityRecord[]` (capitals first, then `popRank`) |
| `listAllCountries()` / `searchCountries(q, limit?)` / `searchCities(q, limit?)` | Full catalog & search helpers (used by the Studio Atlas Explorer) |
| `renderMapLayer(node, state?, options?)` | Renders `<g>` map layer for `src/engine/renderer.ts` |
| `renderMapSvg(node, state?, options?)` | Renders standalone `<svg>` map with `<defs>` (for Atlas Explorer & tests) |

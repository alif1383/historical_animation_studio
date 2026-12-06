import { describe, expect, it } from 'vitest';
import {
  COUNTRY_BY_ISO3,
  HISTORICAL_CITIES_SUPPLEMENT,
  MAP_WORLD_SIZE,
  WORLD_CITIES,
  WORLD_COUNTRIES,
  buildGreatCircleOrArcPath,
  computeViewportTransform,
  findCity,
  findCountry,
  fitCountries,
  getCitiesByCountry,
  latLonToMap,
  listAllCountries,
  mapToLatLon,
  renderMapLayer,
  renderMapSvg,
  samplePathPointAndAngle,
  searchCities,
  searchCountries,
} from '../src/map';
import type { MapNode } from '../src/engine/schema';
import { TOKENS } from '../src/theme/tokens';

describe('World Map Dataset & Historical Geography', () => {
  it('bundles Natural Earth 50m countries (>= 170) with ISO codes, aliases, and valid bboxes', () => {
    expect(WORLD_COUNTRIES.length).toBeGreaterThanOrEqual(170);
    expect(listAllCountries().length).toBe(WORLD_COUNTRIES.length);

    const requiredIsos = ['USA', 'GBR', 'POL', 'DEU', 'MEX', 'JPN', 'FRA', 'ITA', 'RUS', 'CHN'];
    for (const iso of requiredIsos) {
      const rec = COUNTRY_BY_ISO3[iso];
      expect(rec, `Expected country ${iso}`).toBeDefined();
      expect(rec.path.length).toBeGreaterThan(10);
      expect(rec.bbox[2]).toBeGreaterThan(rec.bbox[0]);
      expect(rec.bbox[3]).toBeGreaterThan(rec.bbox[1]);
    }

    // Aliases resolve cleanly
    expect(findCountry('USA')?.isoA3).toBe('USA');
    expect(findCountry('US')?.isoA3).toBe('USA');
    expect(findCountry('UK')?.isoA3).toBe('GBR');
    expect(findCountry('Britain')?.isoA3).toBe('GBR');
    expect(findCountry('Germany')?.isoA3).toBe('DEU');
    expect(findCountry('USSR')?.isoA3).toBe('RUS');
    expect(findCountry('Poland')?.isoA3).toBe('POL');
    expect(findCountry('Mexico')?.isoA3).toBe('MEX');
    expect(findCountry('Japan')?.isoA3).toBe('JPN');

    const europeSearch = searchCountries('Poland', 5);
    expect(europeSearch[0]?.isoA3).toBe('POL');
  });

  it('bundles >= 1000 Natural Earth world cities plus historical cities supplement', () => {
    expect(WORLD_CITIES.length).toBeGreaterThanOrEqual(1000);
    expect(HISTORICAL_CITIES_SUPPLEMENT.length).toBeGreaterThanOrEqual(20);

    const requiredCities = [
      'Columbus, N.M.',
      'Warsaw',
      'London',
      'Dunkirk',
      'Stalingrad',
      'Gettysburg',
      'Waterloo',
      'Berlin',
      'Mexico City',
      'Washington, D.C.',
    ];
    for (const name of requiredCities) {
      const city = findCity(name);
      expect(city, `Expected city ${name}`).toBeDefined();
      expect(Number.isFinite(city!.lat)).toBe(true);
      expect(Number.isFinite(city!.lon)).toBe(true);
      expect(city!.x).toBeGreaterThanOrEqual(0);
      expect(city!.x).toBeLessThanOrEqual(MAP_WORLD_SIZE);
    }

    const polandCities = getCitiesByCountry('POL');
    expect(polandCities.some((c) => c.name === 'Warsaw')).toBe(true);
    expect(searchCities('Warsaw', 5).length).toBeGreaterThan(0);
  });

  it('projects Web Mercator coordinates accurately with round-trip inverse and clamping', () => {
    const equator = latLonToMap(0, 0);
    expect(equator.x).toBeCloseTo(MAP_WORLD_SIZE / 2, 2);
    expect(equator.y).toBeCloseTo(MAP_WORLD_SIZE / 2, 2);

    const londonLat = 51.5074;
    const londonLon = -0.1278;
    const londonPt = latLonToMap(londonLat, londonLon);
    const inverse = mapToLatLon(londonPt.x, londonPt.y);
    expect(inverse.lat).toBeCloseTo(londonLat, 3);
    expect(inverse.lon).toBeCloseTo(londonLon, 3);

    // Clamps extreme poles to [-82, 82]
    const northPole = latLonToMap(90, 180);
    const clamped82 = latLonToMap(82, 180);
    expect(northPole.y).toBeCloseTo(clamped82.y, 4);
  });

  it('computes tight fitCountries viewports and curved arc paths with tangent angles', () => {
    const vp = fitCountries(['USA', 'MEX'], TOKENS.canvas.width, TOKENS.canvas.height, 24);
    expect(vp.centerLat).toBeGreaterThan(15);
    expect(vp.centerLat).toBeLessThan(55);
    expect(vp.centerLon).toBeLessThan(-70);
    expect(vp.zoom).toBeGreaterThan(1);

    const vt = computeViewportTransform(vp, TOKENS.canvas.width, TOKENS.canvas.height);
    expect(vt.scale).toBeGreaterThan(0);
    expect(vt.svgTransform).toContain('translate(');
    expect(vt.svgTransform).toContain('scale(');

    const arc = buildGreatCircleOrArcPath([52.2, -0.5], [52.2297, 21.0122], 0.22, 24);
    expect(arc.length).toBe(25);
    const sampleMid = samplePathPointAndAngle(arc, 0.5);
    expect(Number.isFinite(sampleMid.x)).toBe(true);
    expect(Number.isFinite(sampleMid.y)).toBe(true);
    expect(Number.isFinite(sampleMid.angleDeg)).toBe(true);
  });

  it('renders ocean, country faction colors, customRegions, shaded relief (#map-relief), arrows & travelers', () => {
    const mapNode: MapNode = {
      id: 'test-europe',
      type: 'map',
      zIndex: 1,
      x: 0,
      y: 0,
      viewport: { centerLat: 50, centerLon: 10, zoom: 7 },
      oceanColor: TOKENS.colors.oceanTeal,
      defaultLandColor: TOKENS.colors.landTan,
      countryColors: {
        Britain: TOKENS.colors.britainPurple,
        DEU: TOKENS.colors.axisRed,
        POL: TOKENS.colors.axisRed,
      },
      customRegions: [
        {
          id: 'axis-zone',
          points: [
            [54, 6],
            [54, 22],
            [47, 22],
            [47, 6],
          ],
          fill: TOKENS.colors.axisRed,
          opacity: 0.3,
        },
      ],
      cities: [{ name: 'Warsaw', label: 'WARSAW', lat: 52.2297, lon: 21.0122 }],
      regionLabels: [{ text: 'BRITAIN', lat: 54, lon: -2 }],
      arrows: [
        {
          id: 'airlift',
          fromLatLon: [52.2, -0.5],
          toLatLon: [52.2297, 21.0122],
          style: 'flight',
          progress: 0.65,
          arrowHead: true,
          traveler: 'bomber_plane',
        },
      ],
      unitOverlays: [
        {
          id: 'squad',
          lat: 52.2297,
          lon: 21.0122,
          kind: 'soldier_squad',
          flagCode: 'POL',
          squadCount: 3,
        },
      ],
      shadedRelief: true,
      showBorders: true,
    };

    const gMarkup = renderMapLayer(mapNode, { arrowProgressById: { airlift: 0.65 } }, { width: 540, height: 960 });
    expect(gMarkup).toContain(TOKENS.colors.oceanTeal);
    expect(gMarkup).toContain(TOKENS.colors.britainPurple);
    expect(gMarkup).toContain(TOKENS.colors.axisRed);
    expect(gMarkup).toContain('url(#map-relief)');
    expect(gMarkup).toContain('mix-blend-mode: multiply');
    expect(gMarkup).toContain('WARSAW');
    expect(gMarkup).toContain('BRITAIN');
    expect(gMarkup).toContain('data-traveler="bomber_plane"');
    expect(gMarkup).toContain('data-region-id="axis-zone"');

    const standaloneSvg = renderMapSvg(mapNode, undefined, { width: 540, height: 960 });
    expect(standaloneSvg).toContain('<svg');
    expect(standaloneSvg).toContain('id="map-relief"');
    expect(standaloneSvg).not.toContain('crayon');
  });
});

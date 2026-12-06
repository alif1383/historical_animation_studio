/**
 * Crisp vector SVG mini-flags for helmets, shoulder patches, lapel pins,
 * diplomatic tables, and wall flagpoles (MapLore / OverSimplified style).
 */

export interface FlagRenderOptions {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  border?: boolean;
  borderColor?: string;
  borderWidth?: number;
  rx?: number;
  shape?: 'rect' | 'circle' | 'shield';
  id?: string;
}

export interface WallFlagpoleOptions {
  x?: number;
  y?: number;
  poleLength?: number;
  flagWidth?: number;
  flagHeight?: number;
  angle?: number;
  poleColor?: string;
  finialColor?: string;
}

const OUTLINE = '#1C1B18';

const FLAG_ALIASES: Record<string, string> = {
  US: 'USA',
  UNITED_STATES: 'USA',
  AMERICA: 'USA',
  UK: 'GBR',
  GB: 'GBR',
  BRITAIN: 'GBR',
  GREAT_BRITAIN: 'GBR',
  ENGLAND: 'GBR',
  UNITED_KINGDOM: 'GBR',
  POLAND: 'POL',
  GERMANY: 'DEU',
  DE: 'DEU',
  PRUSSIA: 'DEU_IMP',
  IMPERIAL_GERMANY: 'DEU_IMP',
  FRANCE: 'FRA',
  FR: 'FRA',
  ITALY: 'ITA',
  IT: 'ITA',
  RUSSIA: 'RUS',
  RU: 'RUS',
  SOVIET: 'USSR',
  SOVIET_UNION: 'USSR',
  SUN: 'USSR',
  MEXICO: 'MEX',
  MX: 'MEX',
  JAPAN: 'JPN',
  JP: 'JPN',
  CHINA: 'CHN',
  CN: 'CHN',
  SPAIN: 'ESP',
  ES: 'ESP',
  SWEDEN: 'SWE',
  SE: 'SWE',
  NORWAY: 'NOR',
  NO: 'NOR',
  AUSTRIA: 'AUT',
  AT: 'AUT',
  AUSTRIA_HUNGARY: 'AUT_HUN',
  TURKEY: 'TUR',
  TR: 'TUR',
  OTTOMAN: 'OTT',
  OTTOMAN_EMPIRE: 'OTT',
  GREECE: 'GRC',
  GR: 'GRC',
  CANADA: 'CAN',
  CA: 'CAN',
  BRAZIL: 'BRA',
  BR: 'BRA',
  INDIA: 'IND',
  IN: 'IND',
  UKRAINE: 'UKR',
  UA: 'UKR',
  EGYPT: 'EGY',
  EG: 'EGY',
  ISRAEL: 'ISR',
  IL: 'ISR',
  KOREA: 'KOR',
  SOUTH_KOREA: 'KOR',
  KR: 'KOR',
  VIETNAM: 'VNM',
  VN: 'VNM',
  AUSTRALIA: 'AUS',
  AU: 'AUS',
  NEW_ZEALAND: 'NZL',
  NZ: 'NZL',
  NETHERLANDS: 'NLD',
  NL: 'NLD',
  BELGIUM: 'BEL',
  BE: 'BEL',
  SWITZERLAND: 'CHE',
  CH: 'CHE',
  PORTUGAL: 'PRT',
  PT: 'PRT',
  FINLAND: 'FIN',
  FI: 'FIN',
  DENMARK: 'DNK',
  DK: 'DNK',
  IRELAND: 'IRL',
  IE: 'IRL',
  ARGENTINA: 'ARG',
  AR: 'ARG',
  HUNGARY: 'HUN',
  HU: 'HUN',
  ROMANIA: 'ROU',
  RO: 'ROU',
  CZECHIA: 'CZE',
  CZ: 'CZE',
};

export const FLAG_CODES = [
  'USA',
  'GBR',
  'POL',
  'DEU',
  'DEU_IMP',
  'FRA',
  'ITA',
  'RUS',
  'USSR',
  'MEX',
  'JPN',
  'CHN',
  'ESP',
  'SWE',
  'NOR',
  'AUT',
  'AUT_HUN',
  'TUR',
  'OTT',
  'GRC',
  'CAN',
  'BRA',
  'IND',
  'UKR',
  'EGY',
  'ISR',
  'KOR',
  'VNM',
  'AUS',
  'NZL',
  'NLD',
  'BEL',
  'CHE',
  'PRT',
  'FIN',
  'DNK',
  'IRL',
  'ARG',
  'HUN',
  'ROU',
  'CZE',
] as const;

export type FlagCode = (typeof FLAG_CODES)[number];

let flagClipCounter = 0;

function r2(n: number): number {
  return Math.round(n * 100) / 100;
}

function starPoints(cx: number, cy: number, rOuter: number, rInner: number, pts = 5): string {
  const coords: string[] = [];
  for (let i = 0; i < pts * 2; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const a = (i * Math.PI) / pts - Math.PI / 2;
    coords.push(`${r2(cx + Math.cos(a) * r)},${r2(cy + Math.sin(a) * r)}`);
  }
  return coords.join(' ');
}

export function normalizeFlagCode(code: string): string {
  const upper = code.trim().toUpperCase().replace(/[\s-]+/g, '_');
  return FLAG_ALIASES[upper] ?? upper;
}

/**
 * Generates the unclipped 30x20 unit-space SVG artwork for a flag code.
 * ViewBox coordinates inside the flag group always span x: 0..30, y: 0..20.
 */
function buildFlagInner30x20(code: string): string {
  const key = normalizeFlagCode(code);
  switch (key) {
    case 'USA': {
      const stripes: string[] = [];
      const sh = 20 / 13;
      for (let i = 0; i < 13; i++) {
        stripes.push(
          `<rect x="0" y="${r2(i * sh)}" width="30" height="${r2(sh + 0.1)}" fill="${
            i % 2 === 0 ? '#B22234' : '#FFFFFF'
          }" />`
        );
      }
      const stars: string[] = [];
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 5; col++) {
          stars.push(
            `<circle cx="${r2(1.5 + col * 2.25)}" cy="${r2(1.5 + row * 2.4)}" r="0.55" fill="#FFFFFF" />`
          );
        }
      }
      return [
        ...stripes,
        '<rect x="0" y="0" width="12.5" height="10.8" fill="#3C3B6E" />',
        ...stars,
      ].join('');
    }
    case 'GBR':
      return [
        '<rect x="0" y="0" width="30" height="20" fill="#012169" />',
        '<path d="M 0 0 L 30 20 M 30 0 L 0 20" stroke="#FFFFFF" stroke-width="4" />',
        '<path d="M 0 0 L 30 20 M 30 0 L 0 20" stroke="#C8102E" stroke-width="1.8" />',
        '<rect x="12" y="0" width="6" height="20" fill="#FFFFFF" />',
        '<rect x="0" y="7" width="30" height="6" fill="#FFFFFF" />',
        '<rect x="13.2" y="0" width="3.6" height="20" fill="#C8102E" />',
        '<rect x="0" y="8.2" width="30" height="3.6" fill="#C8102E" />',
      ].join('');
    case 'POL':
      return [
        '<rect x="0" y="0" width="30" height="10" fill="#FFFFFF" />',
        '<rect x="0" y="10" width="30" height="10" fill="#DC143C" />',
      ].join('');
    case 'DEU':
      return [
        '<rect x="0" y="0" width="30" height="6.7" fill="#1C1B18" />',
        '<rect x="0" y="6.66" width="30" height="6.7" fill="#DD0000" />',
        '<rect x="0" y="13.33" width="30" height="6.7" fill="#FFCE00" />',
      ].join('');
    case 'DEU_IMP':
      return [
        '<rect x="0" y="0" width="30" height="6.7" fill="#1C1B18" />',
        '<rect x="0" y="6.66" width="30" height="6.7" fill="#FFFFFF" />',
        '<rect x="0" y="13.33" width="30" height="6.7" fill="#D21034" />',
      ].join('');
    case 'FRA':
      return [
        '<rect x="0" y="0" width="10" height="20" fill="#002395" />',
        '<rect x="10" y="0" width="10" height="20" fill="#FFFFFF" />',
        '<rect x="20" y="0" width="10" height="20" fill="#ED2939" />',
      ].join('');
    case 'ITA':
      return [
        '<rect x="0" y="0" width="10" height="20" fill="#009246" />',
        '<rect x="10" y="0" width="10" height="20" fill="#FFFFFF" />',
        '<rect x="20" y="0" width="10" height="20" fill="#CE2B37" />',
      ].join('');
    case 'RUS':
      return [
        '<rect x="0" y="0" width="30" height="6.7" fill="#FFFFFF" />',
        '<rect x="0" y="6.66" width="30" height="6.7" fill="#0039A6" />',
        '<rect x="0" y="13.33" width="30" height="6.7" fill="#D52B1E" />',
      ].join('');
    case 'USSR':
      return [
        '<rect x="0" y="0" width="30" height="20" fill="#CC0000" />',
        `<polygon points="${starPoints(5.8, 4.3, 1.9, 0.75)}" fill="#FFD700" />`,
        '<path d="M 3.8 8.2 Q 6.4 9.2 7.5 6.4" fill="none" stroke="#FFD700" stroke-width="1.1" stroke-linecap="round" />',
        '<path d="M 3.5 6.2 L 7.4 9.1" stroke="#FFD700" stroke-width="1.1" stroke-linecap="round" />',
      ].join('');
    case 'MEX':
      return [
        '<rect x="0" y="0" width="10" height="20" fill="#006847" />',
        '<rect x="10" y="0" width="10" height="20" fill="#FFFFFF" />',
        '<rect x="20" y="0" width="10" height="20" fill="#CE1126" />',
        '<circle cx="15" cy="10" r="2.7" fill="#8B5A2B" />',
        '<path d="M 12.6 11.4 Q 15 13.5 17.4 11.4" fill="none" stroke="#006847" stroke-width="1" />',
      ].join('');
    case 'JPN':
      return [
        '<rect x="0" y="0" width="30" height="20" fill="#FFFFFF" />',
        '<circle cx="15" cy="10" r="5.8" fill="#BC002D" />',
      ].join('');
    case 'CHN':
      return [
        '<rect x="0" y="0" width="30" height="20" fill="#DE2910" />',
        `<polygon points="${starPoints(5.2, 5.2, 2.7, 1.05)}" fill="#FFDE00" />`,
        `<polygon points="${starPoints(9.6, 2.5, 0.9, 0.35)}" fill="#FFDE00" />`,
        `<polygon points="${starPoints(11.1, 4.4, 0.9, 0.35)}" fill="#FFDE00" />`,
        `<polygon points="${starPoints(10.8, 6.9, 0.9, 0.35)}" fill="#FFDE00" />`,
        `<polygon points="${starPoints(9.2, 8.6, 0.9, 0.35)}" fill="#FFDE00" />`,
      ].join('');
    case 'ESP':
      return [
        '<rect x="0" y="0" width="30" height="5" fill="#AA151B" />',
        '<rect x="0" y="5" width="30" height="10" fill="#F1BF00" />',
        '<rect x="0" y="15" width="30" height="5" fill="#AA151B" />',
        '<rect x="6.5" y="7" width="4" height="5.5" rx="1" fill="#AA151B" stroke="#8C6D00" stroke-width="0.6" />',
      ].join('');
    case 'SWE':
      return [
        '<rect x="0" y="0" width="30" height="20" fill="#006AA7" />',
        '<rect x="9" y="0" width="4" height="20" fill="#FECC00" />',
        '<rect x="0" y="8" width="30" height="4" fill="#FECC00" />',
      ].join('');
    case 'NOR':
      return [
        '<rect x="0" y="0" width="30" height="20" fill="#BA0C2F" />',
        '<rect x="8" y="0" width="5" height="20" fill="#FFFFFF" />',
        '<rect x="0" y="7.5" width="30" height="5" fill="#FFFFFF" />',
        '<rect x="9.2" y="0" width="2.6" height="20" fill="#00205B" />',
        '<rect x="0" y="8.7" width="30" height="2.6" fill="#00205B" />',
      ].join('');
    case 'AUT':
      return [
        '<rect x="0" y="0" width="30" height="6.7" fill="#ED2939" />',
        '<rect x="0" y="6.66" width="30" height="6.7" fill="#FFFFFF" />',
        '<rect x="0" y="13.33" width="30" height="6.7" fill="#ED2939" />',
      ].join('');
    case 'AUT_HUN':
      return [
        '<rect x="0" y="0" width="30" height="6.7" fill="#ED2939" />',
        '<rect x="0" y="6.66" width="30" height="6.7" fill="#FFFFFF" />',
        '<rect x="0" y="13.33" width="15" height="6.7" fill="#ED2939" />',
        '<rect x="15" y="13.33" width="15" height="6.7" fill="#436F4D" />',
        '<rect x="6" y="7" width="4.5" height="5.5" fill="#D4AF37" stroke="#1C1B18" stroke-width="0.5" />',
        '<rect x="19.5" y="7" width="4.5" height="5.5" fill="#D4AF37" stroke="#1C1B18" stroke-width="0.5" />',
      ].join('');
    case 'TUR':
    case 'OTT':
      return [
        '<rect x="0" y="0" width="30" height="20" fill="#E30A17" />',
        '<circle cx="11.5" cy="10" r="5" fill="#FFFFFF" />',
        '<circle cx="13" cy="10" r="4" fill="#E30A17" />',
        `<polygon points="${starPoints(18.5, 10, 2.3, 0.9)}" fill="#FFFFFF" />`,
      ].join('');
    case 'GRC': {
      const stripes: string[] = [];
      const sh = 20 / 9;
      for (let i = 0; i < 9; i++) {
        stripes.push(
          `<rect x="0" y="${r2(i * sh)}" width="30" height="${r2(sh + 0.1)}" fill="${
            i % 2 === 0 ? '#0D5EAF' : '#FFFFFF'
          }" />`
        );
      }
      return [
        ...stripes,
        '<rect x="0" y="0" width="11.1" height="11.1" fill="#0D5EAF" />',
        '<rect x="4.4" y="0" width="2.3" height="11.1" fill="#FFFFFF" />',
        '<rect x="0" y="4.4" width="11.1" height="2.3" fill="#FFFFFF" />',
      ].join('');
    }
    case 'CAN':
      return [
        '<rect x="0" y="0" width="7.5" height="20" fill="#D80621" />',
        '<rect x="7.5" y="0" width="15" height="20" fill="#FFFFFF" />',
        '<rect x="22.5" y="0" width="7.5" height="20" fill="#D80621" />',
        '<path d="M 15 4 L 16.5 7.5 L 19.5 6.8 L 18.2 9.5 L 20.5 11 L 17.2 12 L 17.5 14 L 15.6 13.5 L 15.6 16.5 L 14.4 16.5 L 14.4 13.5 L 12.5 14 L 12.8 12 L 9.5 11 L 11.8 9.5 L 10.5 6.8 L 13.5 7.5 Z" fill="#D80621" />',
      ].join('');
    case 'BRA':
      return [
        '<rect x="0" y="0" width="30" height="20" fill="#009C3B" />',
        '<polygon points="15,2.4 27,10 15,17.6 3,10" fill="#FFDF00" />',
        '<circle cx="15" cy="10" r="4.3" fill="#002776" />',
        '<path d="M 10.8 9.2 Q 15 11.2 19.2 9.8" fill="none" stroke="#FFFFFF" stroke-width="1" />',
      ].join('');
    case 'IND':
      return [
        '<rect x="0" y="0" width="30" height="6.7" fill="#FF9933" />',
        '<rect x="0" y="6.66" width="30" height="6.7" fill="#FFFFFF" />',
        '<rect x="0" y="13.33" width="30" height="6.7" fill="#138808" />',
        '<circle cx="15" cy="10" r="2.7" fill="none" stroke="#000080" stroke-width="0.9" />',
        '<circle cx="15" cy="10" r="0.8" fill="#000080" />',
      ].join('');
    case 'UKR':
      return [
        '<rect x="0" y="0" width="30" height="10" fill="#005BBB" />',
        '<rect x="0" y="10" width="30" height="10" fill="#FFD500" />',
      ].join('');
    case 'EGY':
      return [
        '<rect x="0" y="0" width="30" height="6.7" fill="#CE1126" />',
        '<rect x="0" y="6.66" width="30" height="6.7" fill="#FFFFFF" />',
        '<rect x="0" y="13.33" width="30" height="6.7" fill="#1C1B18" />',
        '<polygon points="15,7.4 16.8,10 16,12.5 14,12.5 13.2,10" fill="#C09300" />',
      ].join('');
    case 'ISR':
      return [
        '<rect x="0" y="0" width="30" height="20" fill="#FFFFFF" />',
        '<rect x="0" y="2.2" width="30" height="2.6" fill="#0038B8" />',
        '<rect x="0" y="15.2" width="30" height="2.6" fill="#0038B8" />',
        '<polygon points="15,6.2 18.4,12 11.6,12" fill="none" stroke="#0038B8" stroke-width="0.9" />',
        '<polygon points="15,13.8 18.4,8 11.6,8" fill="none" stroke="#0038B8" stroke-width="0.9" />',
      ].join('');
    case 'KOR':
      return [
        '<rect x="0" y="0" width="30" height="20" fill="#FFFFFF" />',
        '<path d="M 11.2 10 A 3.8 3.8 0 0 1 18.8 10 A 1.9 1.9 0 0 1 15 10 A 1.9 1.9 0 0 0 11.2 10 Z" fill="#CD2E3A" />',
        '<path d="M 18.8 10 A 3.8 3.8 0 0 1 11.2 10 A 1.9 1.9 0 0 1 15 10 A 1.9 1.9 0 0 0 18.8 10 Z" fill="#0047A0" />',
        '<path d="M 6 5 L 8.5 3 M 6.8 6 L 9.3 4 M 21.5 3 L 24 5 M 20.7 4 L 23.2 6 M 6 15 L 8.5 17 M 21.5 17 L 24 15" stroke="#1C1B18" stroke-width="1" />',
      ].join('');
    case 'VNM':
      return [
        '<rect x="0" y="0" width="30" height="20" fill="#DA251D" />',
        `<polygon points="${starPoints(15, 10, 5.2, 2.0)}" fill="#FFFF00" />`,
      ].join('');
    case 'AUS':
      return [
        '<rect x="0" y="0" width="30" height="20" fill="#00008B" />',
        '<rect x="0" y="0" width="14" height="10" fill="#012169" />',
        '<path d="M 0 0 L 14 10 M 14 0 L 0 10" stroke="#FFFFFF" stroke-width="1.8" />',
        '<rect x="5.8" y="0" width="2.4" height="10" fill="#FFFFFF" />',
        '<rect x="0" y="3.8" width="14" height="2.4" fill="#FFFFFF" />',
        '<rect x="6.3" y="0" width="1.4" height="10" fill="#C8102E" />',
        '<rect x="0" y="4.3" width="14" height="1.4" fill="#C8102E" />',
        `<polygon points="${starPoints(7, 15, 2.1, 0.9, 7)}" fill="#FFFFFF" />`,
        '<circle cx="22" cy="5" r="1.1" fill="#FFFFFF" />',
        '<circle cx="25" cy="9" r="1.1" fill="#FFFFFF" />',
        '<circle cx="21" cy="14" r="1.2" fill="#FFFFFF" />',
      ].join('');
    case 'NZL':
      return [
        '<rect x="0" y="0" width="30" height="20" fill="#00247D" />',
        '<rect x="0" y="0" width="14" height="10" fill="#012169" />',
        '<path d="M 0 0 L 14 10 M 14 0 L 0 10" stroke="#FFFFFF" stroke-width="1.8" />',
        '<rect x="5.8" y="0" width="2.4" height="10" fill="#FFFFFF" />',
        '<rect x="0" y="3.8" width="14" height="2.4" fill="#FFFFFF" />',
        '<rect x="6.3" y="0" width="1.4" height="10" fill="#CC142B" />',
        '<rect x="0" y="4.3" width="14" height="1.4" fill="#CC142B" />',
        '<circle cx="22" cy="4.5" r="1.2" fill="#CC142B" stroke="#FFFFFF" stroke-width="0.5" />',
        '<circle cx="25" cy="8.5" r="1.2" fill="#CC142B" stroke="#FFFFFF" stroke-width="0.5" />',
        '<circle cx="19" cy="8.5" r="1.1" fill="#CC142B" stroke="#FFFFFF" stroke-width="0.5" />',
        '<circle cx="22" cy="14.5" r="1.3" fill="#CC142B" stroke="#FFFFFF" stroke-width="0.5" />',
      ].join('');
    case 'NLD':
      return [
        '<rect x="0" y="0" width="30" height="6.7" fill="#AE1C28" />',
        '<rect x="0" y="6.66" width="30" height="6.7" fill="#FFFFFF" />',
        '<rect x="0" y="13.33" width="30" height="6.7" fill="#21468B" />',
      ].join('');
    case 'BEL':
      return [
        '<rect x="0" y="0" width="10" height="20" fill="#1C1B18" />',
        '<rect x="10" y="0" width="10" height="20" fill="#FAE042" />',
        '<rect x="20" y="0" width="10" height="20" fill="#ED2939" />',
      ].join('');
    case 'CHE':
      return [
        '<rect x="0" y="0" width="30" height="20" fill="#D52B1E" />',
        '<rect x="12.5" y="4" width="5" height="12" fill="#FFFFFF" />',
        '<rect x="9" y="7.5" width="12" height="5" fill="#FFFFFF" />',
      ].join('');
    case 'PRT':
      return [
        '<rect x="0" y="0" width="11.5" height="20" fill="#006600" />',
        '<rect x="11.5" y="0" width="18.5" height="20" fill="#FF0000" />',
        '<circle cx="11.5" cy="10" r="3.8" fill="#FFFF00" stroke="#1C1B18" stroke-width="0.4" />',
        '<rect x="10" y="8.2" width="3" height="3.6" rx="0.6" fill="#FFFFFF" stroke="#FF0000" stroke-width="0.7" />',
      ].join('');
    case 'FIN':
      return [
        '<rect x="0" y="0" width="30" height="20" fill="#FFFFFF" />',
        '<rect x="8.5" y="0" width="4.5" height="20" fill="#003580" />',
        '<rect x="0" y="7.8" width="30" height="4.4" fill="#003580" />',
      ].join('');
    case 'DNK':
      return [
        '<rect x="0" y="0" width="30" height="20" fill="#C60C30" />',
        '<rect x="8.5" y="0" width="3.5" height="20" fill="#FFFFFF" />',
        '<rect x="0" y="8.2" width="30" height="3.6" fill="#FFFFFF" />',
      ].join('');
    case 'IRL':
      return [
        '<rect x="0" y="0" width="10" height="20" fill="#169B62" />',
        '<rect x="10" y="0" width="10" height="20" fill="#FFFFFF" />',
        '<rect x="20" y="0" width="10" height="20" fill="#FF883E" />',
      ].join('');
    case 'ARG':
      return [
        '<rect x="0" y="0" width="30" height="6.7" fill="#74ACDF" />',
        '<rect x="0" y="6.66" width="30" height="6.7" fill="#FFFFFF" />',
        '<rect x="0" y="13.33" width="30" height="6.7" fill="#74ACDF" />',
        '<circle cx="15" cy="10" r="2.2" fill="#F6B40E" />',
      ].join('');
    case 'HUN':
      return [
        '<rect x="0" y="0" width="30" height="6.7" fill="#CD2A3E" />',
        '<rect x="0" y="6.66" width="30" height="6.7" fill="#FFFFFF" />',
        '<rect x="0" y="13.33" width="30" height="6.7" fill="#436F4D" />',
      ].join('');
    case 'ROU':
      return [
        '<rect x="0" y="0" width="10" height="20" fill="#002B7F" />',
        '<rect x="10" y="0" width="10" height="20" fill="#FCD116" />',
        '<rect x="20" y="0" width="10" height="20" fill="#CE1126" />',
      ].join('');
    case 'CZE':
      return [
        '<rect x="0" y="0" width="30" height="10" fill="#FFFFFF" />',
        '<rect x="0" y="10" width="30" height="10" fill="#D7141A" />',
        '<polygon points="0,0 14,10 0,20" fill="#11457E" />',
      ].join('');
    default:
      return [
        '<rect x="0" y="0" width="30" height="20" fill="#D8D2C5" />',
        '<line x1="0" y1="0" x2="30" y2="20" stroke="#7A766D" stroke-width="1.5" />',
      ].join('');
  }
}

/**
 * Renders a crisp vector flag scaled to `width x height` anchored at `(x, y)` (top-left).
 * Supports `rect`, `circle` (lapel pins / roundels), and `shield` (shoulder patches).
 */
export function renderFlag(code: string, options: FlagRenderOptions = {}): string {
  const {
    x = 0,
    y = 0,
    width = 30,
    height = 20,
    border = true,
    borderColor = OUTLINE,
    borderWidth = 1.4,
    rx = 1.5,
    shape = 'rect',
    id,
  } = options;

  const norm = normalizeFlagCode(code);
  const clipId = `flag-clip-${norm}-${++flagClipCounter}`;
  const sx = r2(width / 30);
  const sy = r2(height / 20);
  const inner = buildFlagInner30x20(norm);

  let clipShape = `<rect x="0" y="0" width="${width}" height="${height}" rx="${rx}" />`;
  let borderEl = border
    ? `<rect x="0" y="0" width="${width}" height="${height}" rx="${rx}" fill="none" stroke="${borderColor}" stroke-width="${borderWidth}" />`
    : '';

  if (shape === 'circle') {
    const cx = r2(width / 2);
    const cy = r2(height / 2);
    const rad = r2(Math.min(width, height) / 2);
    clipShape = `<circle cx="${cx}" cy="${cy}" r="${rad}" />`;
    borderEl = border
      ? `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="none" stroke="${borderColor}" stroke-width="${borderWidth}" />`
      : '';
  } else if (shape === 'shield') {
    const w = width;
    const h = height;
    const shieldD = `M 0 0 L ${w} 0 L ${w} ${r2(h * 0.62)} Q ${r2(w / 2)} ${h} ${r2(
      w / 2
    )} ${h} Q ${r2(w / 2)} ${h} 0 ${r2(h * 0.62)} Z`;
    clipShape = `<path d="${shieldD}" />`;
    borderEl = border
      ? `<path d="${shieldD}" fill="none" stroke="${borderColor}" stroke-width="${borderWidth}" stroke-linejoin="round" />`
      : '';
  }

  const idAttr = id ? ` id="${id}"` : '';
  return `<g${idAttr} data-flag="${norm}" transform="translate(${r2(x)}, ${r2(y)})"><defs><clipPath id="${clipId}">${clipShape}</clipPath></defs><g clip-path="url(#${clipId})"><g transform="scale(${sx}, ${sy})">${inner}</g></g>${borderEl}</g>`;
}

/**
 * Renders a national flag mounted on a brass-tipped wall flagpole (for war rooms & treaty halls).
 */
export function renderWallFlagpole(
  code: string,
  options: WallFlagpoleOptions = {}
): string {
  const {
    x = 0,
    y = 0,
    poleLength = 120,
    flagWidth = 54,
    flagHeight = 36,
    angle = -22,
    poleColor = '#6B4E31',
    finialColor = '#E2B43B',
  } = options;

  const flagMarkup = renderFlag(code, {
    x: 3,
    y: -poleLength + 6,
    width: flagWidth,
    height: flagHeight,
    borderWidth: 2,
    rx: 1.5,
  });

  return `<g data-part="wall-flagpole" transform="translate(${r2(x)}, ${r2(
    y
  )}) rotate(${r2(angle)})"><rect x="-3" y="${r2(-poleLength)}" width="6" height="${r2(
    poleLength
  )}" rx="2" fill="${poleColor}" stroke="${OUTLINE}" stroke-width="2" />${flagMarkup}<circle cx="0" cy="${r2(
    -poleLength - 4
  )}" r="5.5" fill="${finialColor}" stroke="${OUTLINE}" stroke-width="2" /></g>`;
}

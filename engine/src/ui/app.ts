import { TOKENS } from '../theme/tokens';
import { renderEngineDefs } from '../engine/filters';
import { escapeXml, svgEl } from '../engine/svgUtils';
import { evaluateClock } from '../engine/clock';
import {
  evaluateAndRenderScene,
  type RenderSceneOptions,
} from '../engine/renderer';
import type {
  CensorPatchVariant,
  CensoredImpactKind,
  CharacterState,
  MapNode,
  SceneDefinition,
} from '../engine/schema';
import {
  renderBackdrop,
  renderCharacter,
  renderFlag,
  renderProp,
} from '../assets';
import {
  HISTORICAL_CITIES_SUPPLEMENT,
  WORLD_CITIES,
  findCountry,
  fitCountries,
  getCitiesByCountry,
  listAllCountries,
  renderMapSvg,
  searchCities,
  searchCountries,
  type CityRecord,
  type CountryRecord,
} from '../map';
import { HistorySoundEngine } from '../audio/soundEngine';
import { normalizePlaybackSpeed } from '../audio/timeStretch';
import {
  exportSceneToVideo,
  VIDEO_RESOLUTION_PRESETS,
  type VideoExportResolution,
} from '../engine/videoExporter';
import {
  BRITAIN_WINDOW_TAX_1696_SCENE,
  EMU_WAR_1932_SCENE,
  GREAT_HEDGE_OF_INDIA_1869_SCENE,
  KETTLE_WAR_1784_SCENE,
  LOBSTER_WAR_1961_SCENE,
  MOROCCO_US_TREATY_1777_SCENE,
  NEPAL_CARRIED_CARS_1922_SCENE,
  PERSIAN_ROYAL_ROAD_500BC_SCENE,
  QILIN_GIRAFFE_1414_SCENE,
  SAMURAI_ROME_1613_SCENE,
  ST_LOUIS_MARATHON_1904_SCENE,
  WARSAW_AIRLIFT_1944_SCENE,
  WHISKY_WAR_1973_SCENE,
  ZIMMERMANN_TELEGRAM_SCENE,
} from '../scenes/index';

export const SCENE_REGISTRY: Record<string, SceneDefinition> = {
  '1': ZIMMERMANN_TELEGRAM_SCENE,
  '2': WARSAW_AIRLIFT_1944_SCENE,
  '3': GREAT_HEDGE_OF_INDIA_1869_SCENE,
  '4': KETTLE_WAR_1784_SCENE,
  '5': QILIN_GIRAFFE_1414_SCENE,
  '6': LOBSTER_WAR_1961_SCENE,
  '7': PERSIAN_ROYAL_ROAD_500BC_SCENE,
  '8': NEPAL_CARRIED_CARS_1922_SCENE,
  '9': BRITAIN_WINDOW_TAX_1696_SCENE,
  '10': MOROCCO_US_TREATY_1777_SCENE,
  '11': WHISKY_WAR_1973_SCENE,
  '12': EMU_WAR_1932_SCENE,
  '13': ST_LOUIS_MARATHON_1904_SCENE,
  '14': SAMURAI_ROME_1613_SCENE,
  zimmermann: ZIMMERMANN_TELEGRAM_SCENE,
  warsaw: WARSAW_AIRLIFT_1944_SCENE,
  'great-hedge': GREAT_HEDGE_OF_INDIA_1869_SCENE,
  india: GREAT_HEDGE_OF_INDIA_1869_SCENE,
  'kettle-war': KETTLE_WAR_1784_SCENE,
  'qilin-giraffe': QILIN_GIRAFFE_1414_SCENE,
  'lobster-war': LOBSTER_WAR_1961_SCENE,
  'persian-royal-road': PERSIAN_ROYAL_ROAD_500BC_SCENE,
  persia: PERSIAN_ROYAL_ROAD_500BC_SCENE,
  'nepal-carried-cars': NEPAL_CARRIED_CARS_1922_SCENE,
  nepal: NEPAL_CARRIED_CARS_1922_SCENE,
  'britain-window-tax': BRITAIN_WINDOW_TAX_1696_SCENE,
  'morocco-us-treaty': MOROCCO_US_TREATY_1777_SCENE,
  morocco: MOROCCO_US_TREATY_1777_SCENE,
  'whisky-war': WHISKY_WAR_1973_SCENE,
  'emu-war': EMU_WAR_1932_SCENE,
  'st-louis-marathon': ST_LOUIS_MARATHON_1904_SCENE,
  'samurai-rome': SAMURAI_ROME_1613_SCENE,
  [ZIMMERMANN_TELEGRAM_SCENE.id]: ZIMMERMANN_TELEGRAM_SCENE,
  [WARSAW_AIRLIFT_1944_SCENE.id]: WARSAW_AIRLIFT_1944_SCENE,
  [GREAT_HEDGE_OF_INDIA_1869_SCENE.id]: GREAT_HEDGE_OF_INDIA_1869_SCENE,
  [KETTLE_WAR_1784_SCENE.id]: KETTLE_WAR_1784_SCENE,
  [QILIN_GIRAFFE_1414_SCENE.id]: QILIN_GIRAFFE_1414_SCENE,
  [LOBSTER_WAR_1961_SCENE.id]: LOBSTER_WAR_1961_SCENE,
  [PERSIAN_ROYAL_ROAD_500BC_SCENE.id]: PERSIAN_ROYAL_ROAD_500BC_SCENE,
  [NEPAL_CARRIED_CARS_1922_SCENE.id]: NEPAL_CARRIED_CARS_1922_SCENE,
  [BRITAIN_WINDOW_TAX_1696_SCENE.id]: BRITAIN_WINDOW_TAX_1696_SCENE,
  [MOROCCO_US_TREATY_1777_SCENE.id]: MOROCCO_US_TREATY_1777_SCENE,
  [WHISKY_WAR_1973_SCENE.id]: WHISKY_WAR_1973_SCENE,
  [EMU_WAR_1932_SCENE.id]: EMU_WAR_1932_SCENE,
  [ST_LOUIS_MARATHON_1904_SCENE.id]: ST_LOUIS_MARATHON_1904_SCENE,
  [SAMURAI_ROME_1613_SCENE.id]: SAMURAI_ROME_1613_SCENE,
};

const SCENE_SWITCHER_ICONS: Record<string, string> = {
  [ZIMMERMANN_TELEGRAM_SCENE.id]: '📨',
  [WARSAW_AIRLIFT_1944_SCENE.id]: '✈️',
  [GREAT_HEDGE_OF_INDIA_1869_SCENE.id]: '🌿',
  [KETTLE_WAR_1784_SCENE.id]: '🍲',
  [QILIN_GIRAFFE_1414_SCENE.id]: '🦒',
  [LOBSTER_WAR_1961_SCENE.id]: '🦞',
  [PERSIAN_ROYAL_ROAD_500BC_SCENE.id]: '🐎',
  [NEPAL_CARRIED_CARS_1922_SCENE.id]: '🚗',
  [BRITAIN_WINDOW_TAX_1696_SCENE.id]: '🪟',
  [MOROCCO_US_TREATY_1777_SCENE.id]: '⛵',
  [WHISKY_WAR_1973_SCENE.id]: '🥃',
  [EMU_WAR_1932_SCENE.id]: '🐦',
  [ST_LOUIS_MARATHON_1904_SCENE.id]: '🏃',
  [SAMURAI_ROME_1613_SCENE.id]: '⛩️',
};

/**
 * Returns all unique scenes registered in `SCENE_REGISTRY`, preserving registration order.
 */
export function getUniqueRegisteredScenes(): SceneDefinition[] {
  return Array.from(new Set(Object.values(SCENE_REGISTRY)));
}

/**
 * Returns scenes shown in the Studio Scene Switcher bar.
 */
export function getSwitcherScenes(): SceneDefinition[] {
  return getUniqueRegisteredScenes();
}

function formatSceneSwitcherLabel(scene: SceneDefinition): string {
  const icon = SCENE_SWITCHER_ICONS[scene.id] ?? '🎬';
  return `${icon} ${scene.title}`;
}

export interface ParsedStudioParams {
  scene: SceneDefinition;
  footageId: string | null;
  loopBounds: { start: number; end: number } | null;
  initialTimeSec: number;
  autoplay: boolean;
  autoExport: boolean;
  autoExportResolution: VideoExportResolution;
  autoExportSpeed: number;
  enableMapRelief: boolean;
  showSafeZone: boolean;
  watermarkText: string | null;
  watermarkDisabled: boolean;
  canonicalQuery: string;
}

function resolveWatermarkOption(
  watermarkText: string | null,
  watermarkDisabled: boolean
): string | false | undefined {
  if (watermarkDisabled) return false;
  if (watermarkText && watermarkText.trim().length > 0) {
    return watermarkText.trim();
  }
  return undefined;
}

const VALID_RESOLUTIONS = new Set<VideoExportResolution>([
  '1080p',
  '720p',
  '1080p-landscape',
  '720p-landscape',
]);

/**
 * Parses URL query parameters into a deterministic studio playback configuration.
 *
 * Supported parameters:
 *   `?scene=<id|key>` — select any scene from SCENE_REGISTRY
 *   `?footage=<act-id>` — loop a single act
 *   `?t=<seconds>` — seek to a specific timestamp
 *   `?autoplay=1|0` — autoplay on mount
 *   `?auto_export=1` — trigger video export on mount
 *   `?resolution=1080p|720p|1080p-landscape|720p-landscape`
 *   `?speed=<multiplier>` — export playback speed (default: 1.25x, pitch-preserved)
 *   `?relief=1|0` — toggle #map-relief shaded terrain
 *   `?safe_zone=1|0` — toggle Shorts Safe-Zone overlay
 *   `?watermark=<text|off>` — preview/burn-in bottom-right watermark (or off/0/false to disable)
 */
export function parseStudioUrlParams(
  search: string,
  fallbackScene: SceneDefinition = ZIMMERMANN_TELEGRAM_SCENE
): ParsedStudioParams {
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
  const rawScene = params.get('scene')?.trim() ?? null;

  let resolvedScene: SceneDefinition | null = null;
  if (rawScene) {
    const byKey = SCENE_REGISTRY[rawScene];
    if (byKey) {
      resolvedScene = byKey;
    } else {
      resolvedScene =
        getUniqueRegisteredScenes().find((s) => s.id === rawScene) ?? null;
    }
  }

  const scene = resolvedScene ?? fallbackScene;
  const rawFootage = params.get('footage')?.toLowerCase().trim() ?? null;

  let footageId: string | null = null;
  let loopBounds: { start: number; end: number } | null = null;
  let initialTimeSec = 0;

  if (rawFootage && scene.acts.length > 0) {
    const actIdxMatch = rawFootage.match(/^(?:act-)?(\d+)$/);
    const matchedAct = actIdxMatch
      ? scene.acts[Math.max(0, Number(actIdxMatch[1]) - 1)]
      : scene.acts.find((a) => a.id.toLowerCase() === rawFootage);
    if (matchedAct) {
      footageId = matchedAct.id;
      loopBounds = { start: matchedAct.startTime, end: matchedAct.endTime };
      initialTimeSec = matchedAct.startTime + 0.3;
    }
  }

  const rawT = params.get('t');
  const hasExplicitT = rawT !== null && !Number.isNaN(parseFloat(rawT));
  if (hasExplicitT) {
    initialTimeSec = Math.max(0, Math.min(scene.durationSec, parseFloat(rawT!)));
  }

  const rawAutoplay = params.get('autoplay');
  let autoplay = false;
  if (rawAutoplay === '1' || rawAutoplay === 'true') {
    autoplay = true;
  } else if (rawAutoplay === '0' || rawAutoplay === 'false') {
    autoplay = false;
  } else if (!hasExplicitT && (rawScene !== null || rawFootage !== null)) {
    autoplay = true;
  }

  const rawAutoExport = params.get('auto_export');
  const autoExport = rawAutoExport === '1' || rawAutoExport === 'true';

  const rawResolution = params.get('resolution')?.toLowerCase().trim() as
    | VideoExportResolution
    | undefined;
  const autoExportResolution: VideoExportResolution =
    rawResolution && VALID_RESOLUTIONS.has(rawResolution)
      ? rawResolution
      : '1080p';

  const rawSpeed = params.get('speed');
  const parsedSpeed = rawSpeed !== null ? parseFloat(rawSpeed) : undefined;
  const autoExportSpeed = normalizePlaybackSpeed(
    parsedSpeed,
    TOKENS.timing.defaultExportSpeed
  );

  const rawRelief = params.get('relief');
  const enableMapRelief = !(rawRelief === '0' || rawRelief === 'false');

  const rawSafeZone = params.get('safe_zone');
  const showSafeZone = rawSafeZone === '1' || rawSafeZone === 'true';

  const rawWatermark = params.get('watermark');
  let watermarkText: string | null = null;
  let watermarkDisabled = false;
  if (rawWatermark !== null) {
    const trimmed = rawWatermark.trim();
    const lower = trimmed.toLowerCase();
    if (lower === 'off' || lower === '0' || lower === 'false') {
      watermarkDisabled = true;
    } else if (trimmed.length > 0) {
      watermarkText = trimmed;
    }
  }

  let canonicalQuery = footageId
    ? `?scene=${encodeURIComponent(scene.id)}&footage=${encodeURIComponent(footageId)}`
    : `?scene=${encodeURIComponent(scene.id)}`;
  if (watermarkText) {
    canonicalQuery += `&watermark=${encodeURIComponent(watermarkText)}`;
  } else if (watermarkDisabled) {
    canonicalQuery += '&watermark=off';
  }

  return {
    scene,
    footageId,
    loopBounds,
    initialTimeSec,
    autoplay,
    autoExport,
    autoExportResolution,
    autoExportSpeed,
    enableMapRelief,
    showSafeZone,
    watermarkText,
    watermarkDisabled,
    canonicalQuery,
  };
}

export type AssetCatalogState =
  | CharacterState
  | CensorPatchVariant
  | Exclude<CensoredImpactKind, 'none'>;

export interface AssetCatalogItem {
  id: string;
  title: string;
  category: 'Backdrop' | 'Character' | 'Prop' | 'Flag';
  caption: string;
  viewBox: string;
  bgColor?: string;
  states?: AssetCatalogState[];
  defaultState?: AssetCatalogState;
  renderInner: (frameIndex: number, state?: AssetCatalogState) => string;
}

export const ASSET_CATALOG_ITEMS: readonly AssetCatalogItem[] = [
  {
    id: 'cat-soldier-us',
    title: 'US Campaign Soldier',
    category: 'Character',
    caption: '3/4-angled OverSimplified torso, campaign hat, curved arms, rifle & USA patch.',
    viewBox: '-65 -140 130 160',
    states: ['idle', 'talking', 'marching', 'saluting', 'pointing'],
    defaultState: 'talking',
    renderInner: (frameIndex, state = 'talking') =>
      renderCharacter({
        kind: 'soldier',
        state: state as CharacterState,
        facingAngle: 'three_quarter_right',
        armPose: state === 'saluting' ? 'salute' : state === 'pointing' ? 'pointing_forward' : 'holding_rifle',
        expression: 'determined',
        frameIndex,
        uniformColor: TOKENS.colors.khakiOlive,
        helmetStyle: 'campaign',
        flagCode: 'USA',
        squadCount: 1,
        isSpeaking: state === 'talking',
      }),
  },
  {
    id: 'cat-soldier-pol',
    title: 'Polish Home Army Squad (3x)',
    category: 'Character',
    caption: 'Multi-angle 3-soldier squad in Polish khaki & wz.31 helmets with crossed rifles.',
    viewBox: '-95 -135 190 155',
    states: ['talking', 'saluting', 'marching', 'idle'],
    defaultState: 'talking',
    renderInner: (frameIndex, state = 'talking') =>
      renderCharacter({
        kind: 'soldier',
        state: state as CharacterState,
        expression: 'determined',
        frameIndex,
        uniformColor: TOKENS.colors.polishKhaki,
        helmetStyle: 'polish_wz31',
        flagCode: 'POL',
        squadCount: 3,
        isSpeaking: state === 'talking',
      }),
  },
  {
    id: 'cat-british-boss',
    title: 'Room 40 Chief (Head-Scratch)',
    category: 'Character',
    caption: '3/4 squinting officer with head-tilt, curved head-scratch & relaxed-out arms.',
    viewBox: '-65 -140 130 160',
    states: ['idle', 'talking', 'pointing'],
    defaultState: 'idle',
    renderInner: (frameIndex, state = 'idle') =>
      renderCharacter({
        kind: 'officer',
        state: state as CharacterState,
        facingAngle: 'three_quarter_left',
        headTilt: 12,
        leftArmPose: 'relaxed_out',
        rightArmPose: state === 'pointing' ? 'pointing_forward' : 'head_scratch',
        expression: 'squint_suspicious',
        frameIndex,
        flagCode: 'GBR',
        uniformColor: TOKENS.colors.khakiBrown,
        tieColor: TOKENS.colors.navyUniform,
        glasses: true,
        mustache: true,
        hairStyle: 'side_part',
        isSpeaking: state === 'talking',
      }),
  },
  {
    id: 'cat-british-officer',
    title: 'British Room 40 Courier',
    category: 'Character',
    caption: 'Tailored suit officer with glasses, mustache, GBR lapel pin & expressive poses.',
    viewBox: '-65 -140 130 160',
    states: ['holding_paper', 'pointing', 'talking', 'idle'],
    defaultState: 'holding_paper',
    renderInner: (frameIndex, state = 'holding_paper') =>
      renderCharacter({
        kind: 'officer',
        state: state as CharacterState,
        facingAngle: 'three_quarter_right',
        armPose: state === 'pointing' ? 'pointing_forward' : 'holding_paper',
        expression: state === 'holding_paper' ? 'panic' : 'determined',
        frameIndex,
        flagCode: 'GBR',
        uniformColor: TOKENS.colors.navyUniform,
        tieColor: TOKENS.colors.stampRed,
        glasses: true,
        mustache: true,
        hairStyle: 'side_part',
        isSpeaking: true,
      }),
  },
  {
    id: 'cat-leader',
    title: 'Historical Leader',
    category: 'Character',
    caption: 'Commander / statesman rig with peaked cap, sash, medals & curved gesture.',
    viewBox: '-65 -148 130 168',
    states: ['pointing', 'talking', 'idle', 'saluting'],
    defaultState: 'pointing',
    renderInner: (frameIndex, state = 'pointing') =>
      renderCharacter({
        kind: 'leader',
        state: state as CharacterState,
        facingAngle: 'three_quarter_left',
        armPose: state === 'saluting' ? 'salute' : state === 'pointing' ? 'pointing_up' : 'hands_on_hips',
        expression: 'smug',
        headTilt: -4,
        frameIndex,
        flagCode: 'DEU',
        uniformColor: TOKENS.colors.germanyGrey,
        helmetStyle: 'peaked_cap',
        mustache: true,
        isSpeaking: state === 'talking',
      }),
  },
  {
    id: 'cat-crowd-formation',
    title: 'Troop Formation + Scale Figure',
    category: 'Character',
    caption: 'Perspective rows of soldiers paired with a tiny scale-comparison soldier.',
    viewBox: '-140 -145 340 185',
    states: ['idle'],
    defaultState: 'idle',
    renderInner: (frameIndex, state = 'idle') =>
      renderCharacter({
        kind: 'crowd_formation',
        state: state as CharacterState,
        frameIndex,
        uniformColor: TOKENS.colors.polishKhaki,
        helmetStyle: 'polish_wz31',
        squadCount: 24,
        comparisonSoldier: true,
      }),
  },
  {
    id: 'cat-censored-impact',
    title: 'Censored Battle Impact (Character)',
    category: 'Character',
    caption: 'YouTube-safe frosted Gaussian blur / pixel mosaic impact overlay with flying headgear.',
    viewBox: '-75 -158 150 178',
    states: ['head_blur', 'mosaic_head', 'torso_blur'],
    defaultState: 'head_blur',
    renderInner: (frameIndex, state = 'head_blur') =>
      renderCharacter({
        kind: 'soldier',
        state: 'idle',
        facingAngle: 'three_quarter_right',
        armPose: 'frantic_wave',
        expression: 'panic',
        frameIndex,
        uniformColor: TOKENS.colors.khakiOlive,
        helmetStyle: 'brodie',
        flagCode: 'GBR',
        censoredImpact: state as CensoredImpactKind,
      }),
  },
  {
    id: 'cat-war-room',
    title: 'London War Room Office',
    category: 'Backdrop',
    caption: 'Sage wainscoting, filing cabinets, Morse chalkboard, wax envelopes & GBR wall flag.',
    viewBox: '0 0 540 960',
    renderInner: () =>
      renderBackdrop({
        kind: 'war_room_office',
        wallFlagCode: 'GBR',
        wallLabel: 'LONDON',
        showEnvelopes: true,
      }),
  },
  {
    id: 'cat-wooden-barracks',
    title: 'Wooden A-Frame Barracks',
    category: 'Backdrop',
    caption: 'Night timber rafters, dark-blue moon window & perspective floorboards.',
    viewBox: '0 0 540 960',
    renderInner: () =>
      renderBackdrop({
        kind: 'wooden_barracks',
        showMoon: true,
        wallLabel: 'WARSAW',
      }),
  },
  {
    id: 'cat-infographic-bg',
    title: 'Infographic Studio Backdrop',
    category: 'Backdrop',
    caption: 'Crisp white studio grid for troop counters and scale comparisons.',
    viewBox: '0 0 540 960',
    renderInner: () =>
      renderBackdrop({
        kind: 'infographic_backdrop',
        wallLabel: '28,000 VS 40,000',
      }),
  },
  {
    id: 'cat-diplomatic-hall',
    title: 'Treaty & Diplomatic Hall',
    category: 'Backdrop',
    caption: 'Wood-paneled conference hall with framed wall map & treaty desk.',
    viewBox: '0 0 540 960',
    renderInner: () =>
      renderBackdrop({
        kind: 'diplomatic_hall',
        wallFlagCode: 'USA',
        wallLabel: 'VERSAILLES',
      }),
  },
  {
    id: 'cat-battlefield',
    title: 'Outdoor Battlefield',
    category: 'Backdrop',
    caption: 'Open meadow, compacted dirt battleground, artillery smoke & weathered signpost.',
    viewBox: '0 0 540 960',
    renderInner: () =>
      renderBackdrop({
        kind: 'battlefield',
        wallFlagCode: 'USA',
        wallLabel: 'PALO ALTO',
      }),
  },
  {
    id: 'cat-bomber-plane',
    title: 'Allied Twin-Engine Bomber',
    category: 'Prop',
    caption: 'Top-down vector bomber with RAF wing roundels & spinning props.',
    viewBox: '-60 -60 120 120',
    bgColor: TOKENS.colors.oceanTeal,
    renderInner: (frameIndex) =>
      renderProp({ kind: 'bomber_plane', variant: 'allied', frameIndex }),
  },
  {
    id: 'cat-battleship',
    title: 'Dreadnought Battleship',
    category: 'Prop',
    caption: 'Top-down naval warship with dual gun turrets & animated bow wake.',
    viewBox: '-70 -45 140 90',
    bgColor: TOKENS.colors.oceanTeal,
    renderInner: (frameIndex) => renderProp({ kind: 'battleship', frameIndex }),
  },
  {
    id: 'cat-stamp-war',
    title: 'Tilted Red "WAR!" Stamp',
    category: 'Prop',
    caption: 'Urgent tilted red double-border ink stamp for declarations & climaxes.',
    viewBox: '-100 -55 200 110',
    renderInner: () =>
      renderProp({ kind: 'stamp_banner', variant: 'red_stamp', text: 'WAR!' }),
  },
  {
    id: 'cat-pill-left-weeks',
    title: 'Tilted White Pill ("LEFT WEEKS AGO")',
    category: 'Prop',
    caption: 'High-contrast white callout pill with thick dark outline & drop shadow.',
    viewBox: '-135 -45 270 90',
    bgColor: TOKENS.colors.oceanTeal,
    renderInner: () =>
      renderProp({
        kind: 'stamp_banner',
        variant: 'white_pill',
        text: 'LEFT WEEKS AGO',
      }),
  },
  {
    id: 'cat-stat-counter',
    title: 'Yellow Stat Counter ("28,000")',
    category: 'Prop',
    caption: 'Bold condensed yellow infographic figure with heavy black stroke.',
    viewBox: '-125 -55 250 110',
    renderInner: () =>
      renderProp({ kind: 'stat_counter', text: '28,000' }),
  },
  {
    id: 'cat-wax-envelope',
    title: 'Wax-Sealed Telegram Envelope',
    category: 'Prop',
    caption: 'Cream diplomatic envelope sealed with crimson wax.',
    viewBox: '-50 -40 100 80',
    renderInner: () => renderProp({ kind: 'wax_envelope' }),
  },
  {
    id: 'cat-explosion',
    title: 'Comic Explosion Starburst',
    category: 'Prop',
    caption: 'Multi-ring yellow/orange/red comic impact burst.',
    viewBox: '-55 -55 110 110',
    bgColor: TOKENS.colors.oceanTeal,
    renderInner: (frameIndex) =>
      renderProp({ kind: 'explosion_burst', frameIndex }),
  },
  {
    id: 'cat-censor-patch',
    title: 'Censor Patch (Blur / Mosaic / Bar)',
    category: 'Prop',
    caption: 'Frosted Gaussian-blur crimson splat, chunky pixel mosaic & tilted CENSORED tape bar.',
    viewBox: '-85 -55 170 110',
    states: ['blur_splat', 'mosaic_grid', 'censored_bar'],
    defaultState: 'blur_splat',
    renderInner: (_frameIndex, state = 'blur_splat') =>
      renderProp({
        kind: 'censor_patch',
        variant: state as CensorPatchVariant,
        text: 'CENSORED',
      }),
  },
  {
    id: 'cat-flags-pack',
    title: 'Nation Mini-Flags (41 Built-In)',
    category: 'Flag',
    caption: 'Crisp vector flags for USA, GBR, POL, DEU, MEX, FRA, USSR, JPN & more.',
    viewBox: '0 0 180 110',
    renderInner: () =>
      [
        renderFlag('USA', { x: 14, y: 16, width: 68, height: 38 }),
        renderFlag('GBR', { x: 96, y: 16, width: 68, height: 38 }),
        renderFlag('POL', { x: 14, y: 62, width: 68, height: 38 }),
        renderFlag('DEU', { x: 96, y: 62, width: 68, height: 38 }),
      ].join(''),
  },
];

export function renderAssetPreviewSvg(
  item: AssetCatalogItem,
  frameIndex = 0,
  stateOverride?: AssetCatalogState
): string {
  const [vx, vy, vw, vh] = item.viewBox.split(' ').map(Number);
  return svgEl(
    'svg',
    {
      xmlns: 'http://www.w3.org/2000/svg',
      viewBox: item.viewBox,
      width: '100%',
      height: '100%',
      class: 'asset-preview-svg',
    },
    [
      renderEngineDefs(),
      svgEl('rect', {
        x: vx,
        y: vy,
        width: vw,
        height: vh,
        fill: item.bgColor ?? TOKENS.colors.studioWhite,
      }),
      item.renderInner(frameIndex, stateOverride ?? item.defaultState),
    ]
  );
}

export interface HistoryStudioController {
  play: () => void;
  pause: () => void;
  seek: (timeSec: number) => void;
  applyUrlQuery: (query: string) => void;
  setOptions: (opts: Partial<RenderSceneOptions>) => void;
  getState: () => {
    sceneId: string;
    footageId: string | null;
    currentTimeSec: number;
    isPlaying: boolean;
    fps: number;
    options: RenderSceneOptions;
  };
  destroy: () => void;
}

/**
 * Mounts the dark-slate vertical 9:16 Animated History Studio into `container`.
 */
export function mountHistoryStudio(
  container: HTMLElement,
  initialScene: SceneDefinition = ZIMMERMANN_TELEGRAM_SCENE
): HistoryStudioController {
  const initialSearch =
    typeof window !== 'undefined' ? window.location.search : '';
  let studioConfig = parseStudioUrlParams(initialSearch, initialScene);

  let activeScene: SceneDefinition = studioConfig.scene;
  let currentTimeSec = studioConfig.initialTimeSec;
  let loopBounds = studioConfig.loopBounds;
  let isPlaying = false;
  let activeFps: number = activeScene.fps ?? TOKENS.timing.fps;
  let rafId: number | null = null;
  let lastPerfTime = 0;
  let lastRenderedKey = '';
  let prevQuantizedTime = -1;

  const renderOptions: RenderSceneOptions = {
    enableMapRelief: studioConfig.enableMapRelief,
    showSafeZoneOverlay: studioConfig.showSafeZone,
    watermark: resolveWatermarkOption(
      studioConfig.watermarkText,
      studioConfig.watermarkDisabled
    ),
  };

  const characterStateOverrides = new Map<string, AssetCatalogState>();
  let activeCatalogFilter: 'ALL' | AssetCatalogItem['category'] = 'ALL';

  const allCountries = listAllCountries();
  const totalCitiesCount =
    WORLD_CITIES.length + HISTORICAL_CITIES_SUPPLEMENT.length;

  let selectedAtlasCountry: CountryRecord =
    findCountry('USA') ?? allCountries[0];
  let selectedAtlasCity: CityRecord | null = null;
  let atlasQuery = '';

  const soundEngine = new HistorySoundEngine({ muted: false });

  const stageW = activeScene.width ?? TOKENS.canvas.width;
  const stageH = activeScene.height ?? TOKENS.canvas.height;

  container.innerHTML = `
    <div class="studio-shell">
      <header class="studio-header">
        <div class="studio-title-group">
          <div class="studio-logo-badge" aria-hidden="true">🗺️</div>
          <div>
            <h1 id="header-scene-title">${activeScene.title}</h1>
            <p id="header-scene-subtitle">${activeScene.subtitle ?? ''}</p>
          </div>
        </div>
        <div class="telemetry-badges">
          <span class="badge badge-accent" id="badge-url">${studioConfig.canonicalQuery}</span>
          <span class="badge" id="badge-aspect">9:16 (${stageW}×${stageH})</span>
          <span class="badge" id="badge-date">${activeScene.dateLabel ?? 'HISTORY'}</span>
          <span class="badge" id="badge-act">Act I</span>
          <span class="badge" id="badge-frame">Frame #0</span>
          <span class="badge" id="badge-fps">${activeFps} FPS</span>
        </div>
      </header>

      <!-- Scene Switcher Bar -->
      <nav class="panel-card" style="margin-bottom: 16px; padding: 10px 14px;" aria-label="Scene Switcher">
        <div class="preset-row" id="url-switcher-row">
          <span class="preset-label">🎬 History Shorts:</span>
          ${getSwitcherScenes()
            .map((scene) => {
              const query = `?scene=${encodeURIComponent(scene.id)}`;
              return `<a href="${query}" class="btn btn-sm" data-url-query="${query}" data-scene-id="${scene.id}" title="${query}">${formatSceneSwitcherLabel(scene)}</a>`;
            })
            .join('\n          ')}
        </div>
      </nav>

      <div class="studio-grid">
        <!-- Left Phone-Aspect 9:16 Stage & Transport -->
        <section class="panel-card">
          <div class="stage-chassis">
            <div class="phone-bezel">
              <div class="history-stage" id="history-stage">
                <div id="stage-svg-host" style="width:100%;height:100%;"></div>
                <div class="safe-zone-overlay ${renderOptions.showSafeZoneOverlay ? 'visible' : ''}" id="shorts-safe-zone-overlay" aria-hidden="true">
                  <div class="sz-band sz-top">Shorts Top UI (110px)</div>
                  <div class="sz-band sz-bottom">Shorts Caption / Channel Zone (150px)</div>
                  <div class="sz-band sz-right">Like / Share (90px)</div>
                  <div class="sz-band sz-left"></div>
                  <div class="sz-inner"></div>
                </div>
              </div>
            </div>
          </div>

          <div class="caption-banner">
            <div class="caption-act" id="caption-act-title"></div>
            <div class="caption-text" id="caption-act-text"></div>
          </div>

          <div class="transport-bar">
            <button class="btn btn-primary" id="btn-play-pause" type="button">▶ Play Short</button>
            <button class="btn" id="btn-restart" type="button">⏮ 0.0s</button>
            <div class="scrubber-wrap">
              <input
                type="range"
                id="timeline-scrubber"
                min="0"
                max="${activeScene.durationSec}"
                step="0.05"
                value="${currentTimeSec}"
                aria-label="History timeline scrubber"
              />
              <span class="time-readout" id="time-readout">0.0s / ${activeScene.durationSec.toFixed(1)}s</span>
            </div>
            <button class="btn" id="btn-mute" type="button">🔊 Sound On</button>
            <button class="btn" id="btn-fullscreen" type="button" title="Toggle Fullscreen Stage">⛶ Fullscreen</button>
          </div>

          <div class="export-bar" id="video-export-bar">
            <span class="preset-label">📱 Export Video:</span>
            <select id="select-video-res" class="btn btn-sm" aria-label="Video export resolution">
              <option value="1080p" selected>${VIDEO_RESOLUTION_PRESETS['1080p'].label}</option>
              <option value="720p">${VIDEO_RESOLUTION_PRESETS['720p'].label}</option>
              <option value="1080p-landscape">${VIDEO_RESOLUTION_PRESETS['1080p-landscape'].label}</option>
              <option value="720p-landscape">${VIDEO_RESOLUTION_PRESETS['720p-landscape'].label}</option>
            </select>
            <label class="badge" style="display:inline-flex;align-items:center;gap:5px;padding:3px 8px;" title="Export playback speed (0.5x–2.0x, pitch-preserved; applied only on export)">
              <span>⚡ Speed</span>
              <input
                type="number"
                id="input-video-speed"
                list="export-speed-presets"
                min="0.5"
                max="2.0"
                step="0.05"
                value="${studioConfig.autoExportSpeed}"
                aria-label="Video export speed multiplier"
                style="width:56px;background:var(--bg-deep);color:var(--text-primary);border:1px solid var(--border);border-radius:4px;padding:2px 4px;font-size:0.78rem;font-family:var(--font-mono);"
              />
              <span>x</span>
              <datalist id="export-speed-presets">
                <option value="0.75"></option>
                <option value="1.0"></option>
                <option value="1.15"></option>
                <option value="1.25"></option>
                <option value="1.35"></option>
                <option value="1.5"></option>
                <option value="1.75"></option>
                <option value="2.0"></option>
              </datalist>
            </label>
            <input
              type="text"
              id="input-watermark"
              class="atlas-input"
              placeholder="Watermark (@Handle)"
              aria-label="Watermark text"
              value="${escapeXml(studioConfig.watermarkDisabled ? 'off' : (studioConfig.watermarkText ?? ''))}"
              style="flex: 0 1 165px; min-width: 130px; padding: 5px 9px; font-size: 0.78rem;"
            />
            <button class="btn btn-primary btn-sm" id="btn-download-video" type="button">⬇ Export MP4</button>
            <button class="btn btn-sm" id="btn-cancel-video" type="button" style="display: none;">✖ Cancel</button>
            <span class="badge" id="video-export-status" style="display: none;">Ready</span>
          </div>

          <div class="preset-group">
            <div class="preset-row" id="act-buttons-row"></div>
          </div>
        </section>

        <!-- Right Sidebar: Stage Inspector & World Atlas Explorer -->
        <aside class="panel-card">
          <div class="sidebar-tabs" role="tablist">
            <button class="btn btn-sm btn-active" id="tab-inspector" data-tab="inspector" type="button" role="tab">🎛️ Stage Inspector</button>
            <button class="btn btn-sm" id="tab-atlas" data-tab="atlas" type="button" role="tab">🌍 World Atlas (${allCountries.length} / ${totalCitiesCount})</button>
          </div>

          <div class="sidebar-pane active" id="pane-inspector">
            <div class="inspector-section">
              <h2>📐 Vertical 9:16 Shorts &amp; Map Layers</h2>
              <div class="control-row">
                <label>
                  <input type="checkbox" id="chk-safe-zone" ${renderOptions.showSafeZoneOverlay ? 'checked' : ''} />
                  Shorts Safe-Zone Overlay (110/150/90/24px)
                </label>
              </div>
              <div class="control-row">
                <label>
                  <input type="checkbox" id="chk-map-relief" ${renderOptions.enableMapRelief !== false ? 'checked' : ''} />
                  Topographic Shaded Relief (#map-relief)
                </label>
              </div>
            </div>

            <div class="inspector-section">
              <h2>📡 Live Node Telemetry</h2>
              <div id="node-telemetry-list" style="font-family: var(--font-mono); font-size: 0.76rem; display: flex; flex-direction: column; gap: 4px;"></div>
            </div>
          </div>

          <div class="sidebar-pane" id="pane-atlas">
            <div class="inspector-section">
              <h2>🌍 World Atlas Explorer (Natural Earth 50m)</h2>
              <div class="atlas-search-row">
                <input
                  type="search"
                  id="atlas-search"
                  class="atlas-input"
                  placeholder="Search country, ISO, capital, or battle city (e.g. Warsaw, Columbus, GBR)..."
                  aria-label="Search world atlas countries and cities"
                />
              </div>
              <div class="atlas-preview-box" id="atlas-preview-box"></div>
              <div class="atlas-meta-card" id="atlas-meta-card"></div>
              <div class="atlas-results-list" id="atlas-results-list"></div>
            </div>
          </div>
        </aside>
      </div>

      <!-- Bottom Reusable History Asset Catalog -->
      <section class="panel-card catalog-section">
        <div class="catalog-header">
          <div>
            <h2 style="margin: 0; font-size: 1.1rem;">🏛️ Reusable Historical Asset Library</h2>
            <p class="asset-desc">Crisp vector MapLore / OverSimplified rigs, 41 flags, war room backdrops &amp; infographic props.</p>
          </div>
          <div class="preset-row" id="catalog-filter-row">
            <button class="btn btn-sm btn-active" data-cat-filter="ALL" type="button">All (${ASSET_CATALOG_ITEMS.length})</button>
            <button class="btn btn-sm" data-cat-filter="Character" type="button">Soldiers &amp; Officers</button>
            <button class="btn btn-sm" data-cat-filter="Backdrop" type="button">Backdrops</button>
            <button class="btn btn-sm" data-cat-filter="Prop" type="button">Props &amp; Stamps</button>
            <button class="btn btn-sm" data-cat-filter="Flag" type="button">Flags</button>
          </div>
        </div>
        <div class="catalog-grid" id="catalog-grid"></div>
      </section>
    </div>
  `;

  const headerTitleEl = container.querySelector<HTMLElement>('#header-scene-title')!;
  const headerSubtitleEl = container.querySelector<HTMLElement>('#header-scene-subtitle')!;
  const badgeUrlEl = container.querySelector<HTMLElement>('#badge-url')!;
  const badgeAspectEl = container.querySelector<HTMLElement>('#badge-aspect')!;
  const badgeDateEl = container.querySelector<HTMLElement>('#badge-date')!;
  const badgeActEl = container.querySelector<HTMLElement>('#badge-act')!;
  const badgeFrameEl = container.querySelector<HTMLElement>('#badge-frame')!;
  const badgeFpsEl = container.querySelector<HTMLElement>('#badge-fps')!;

  const stageEl = container.querySelector<HTMLElement>('#history-stage')!;
  const stageSvgHostEl = container.querySelector<HTMLElement>('#stage-svg-host')!;
  const safeZoneOverlayEl = container.querySelector<HTMLElement>('#shorts-safe-zone-overlay')!;

  const captionTitleEl = container.querySelector<HTMLElement>('#caption-act-title')!;
  const captionTextEl = container.querySelector<HTMLElement>('#caption-act-text')!;
  const btnPlayPause = container.querySelector<HTMLButtonElement>('#btn-play-pause')!;
  const btnRestart = container.querySelector<HTMLButtonElement>('#btn-restart')!;
  const scrubberEl = container.querySelector<HTMLInputElement>('#timeline-scrubber')!;
  const timeReadoutEl = container.querySelector<HTMLElement>('#time-readout')!;
  const btnMute = container.querySelector<HTMLButtonElement>('#btn-mute')!;
  const btnFullscreen = container.querySelector<HTMLButtonElement>('#btn-fullscreen')!;

  const selectVideoRes = container.querySelector<HTMLSelectElement>('#select-video-res')!;
  const inputVideoSpeed = container.querySelector<HTMLInputElement>('#input-video-speed')!;
  const inputWatermark = container.querySelector<HTMLInputElement>('#input-watermark')!;

  function getSelectedExportSpeed(): number {
    return normalizePlaybackSpeed(
      parseFloat(inputVideoSpeed.value),
      TOKENS.timing.defaultExportSpeed
    );
  }

  function updateExportButtonLabel(): void {
    const spd = getSelectedExportSpeed();
    const spanSec = loopBounds
      ? Math.max(0.5, loopBounds.end - loopBounds.start)
      : activeScene.durationSec;
    const outSec = spanSec / spd;
    btnDownloadVideo.textContent = `⬇ Export MP4 (${outSec.toFixed(1)}s @ ${spd}x)`;
  }
  const btnDownloadVideo = container.querySelector<HTMLButtonElement>('#btn-download-video')!;
  const btnCancelVideo = container.querySelector<HTMLButtonElement>('#btn-cancel-video')!;
  const videoExportStatusEl = container.querySelector<HTMLElement>('#video-export-status')!;
  let exportAbortController: AbortController | null = null;

  const actButtonsRowEl = container.querySelector<HTMLElement>('#act-buttons-row')!;
  const chkSafeZone = container.querySelector<HTMLInputElement>('#chk-safe-zone')!;
  const chkMapRelief = container.querySelector<HTMLInputElement>('#chk-map-relief')!;
  const telemetryListEl = container.querySelector<HTMLElement>('#node-telemetry-list')!;
  const catalogGridEl = container.querySelector<HTMLElement>('#catalog-grid')!;

  const tabInspector = container.querySelector<HTMLButtonElement>('#tab-inspector')!;
  const tabAtlas = container.querySelector<HTMLButtonElement>('#tab-atlas')!;
  const paneInspector = container.querySelector<HTMLElement>('#pane-inspector')!;
  const paneAtlas = container.querySelector<HTMLElement>('#pane-atlas')!;

  const atlasSearchInput = container.querySelector<HTMLInputElement>('#atlas-search')!;
  const atlasPreviewBox = container.querySelector<HTMLElement>('#atlas-preview-box')!;
  const atlasMetaCard = container.querySelector<HTMLElement>('#atlas-meta-card')!;
  const atlasResultsList = container.querySelector<HTMLElement>('#atlas-results-list')!;

  function renderAtlasPreview(): void {
    const c = selectedAtlasCountry;
    const city = selectedAtlasCity;
    const countryCities = getCitiesByCountry(c.isoA3);
    const capital = countryCities.find((ct) => ct.isCapital) ?? countryCities[0];

    const previewViewport = city
      ? {
          centerLat: city.lat,
          centerLon: city.lon,
          zoom: 9.0,
        }
      : fitCountries([c.isoA3], 380, 238, 26);

    const previewMapNode: MapNode = {
      id: 'atlas-explorer-map',
      type: 'map',
      zIndex: 1,
      x: 0,
      y: 0,
      viewport: previewViewport,
      oceanColor: TOKENS.colors.oceanTeal,
      defaultLandColor: TOKENS.colors.landTan,
      countryColors: {
        [c.isoA3]: TOKENS.colors.usaPink,
      },
      cities: city
        ? [
            {
              id: city.id,
              name: city.name,
              label: city.name.toUpperCase(),
              lat: city.lat,
              lon: city.lon,
              dotColor: TOKENS.colors.cityDotYellow,
              dotRadius: 6,
              labelOffsetY: -14,
              fontSize: 12,
            },
          ]
        : capital
        ? [
            {
              id: capital.id,
              name: capital.name,
              label: capital.name.toUpperCase(),
              lat: capital.lat,
              lon: capital.lon,
              dotColor: TOKENS.colors.cityDotYellow,
              dotRadius: 5.5,
              labelOffsetY: -13,
              fontSize: 11,
            },
          ]
        : [],
      regionLabels: [
        {
          id: 'atlas-country-lbl',
          text: c.isoA3,
          lat: previewViewport.centerLat,
          lon: previewViewport.centerLon,
          fontSize: 15,
        },
      ],
      shadedRelief: renderOptions.enableMapRelief !== false,
      showBorders: true,
    };

    atlasPreviewBox.innerHTML = renderMapSvg(previewMapNode, undefined, {
      width: 380,
      height: 238,
    });

    const coordsText = city
      ? `${city.lat.toFixed(3)}, ${city.lon.toFixed(3)}`
      : `${previewViewport.centerLat.toFixed(2)}, ${previewViewport.centerLon.toFixed(2)}`;

    atlasMetaCard.innerHTML = `
      <div><b>Country</b>: ${c.name} (${c.isoA3} / ${c.isoA2 || '—'})</div>
      <div><b>Region</b>: ${c.continent} · ${c.subregion}</div>
      <div><b>Capital</b>: ${capital ? capital.name : '—'} | <b>Cities</b>: ${countryCities.length}</div>
      ${
        city
          ? `<div><b>Selected City</b>: ${city.name} (${coordsText})</div>`
          : `<div><b>Center</b>: (${coordsText}) · zoom ${previewViewport.zoom.toFixed(2)}</div>`
      }
    `;
  }

  function renderAtlasResults(): void {
    const q = atlasQuery.trim();
    const matchedCountries = searchCountries(q, 10);
    const matchedCities = q ? searchCities(q, 14) : HISTORICAL_CITIES_SUPPLEMENT.slice(0, 10);

    const countryButtons = matchedCountries
      .map((c) => {
        const isActive = !selectedAtlasCity && selectedAtlasCountry.isoA3 === c.isoA3;
        return `<button class="atlas-result-item ${isActive ? 'active' : ''}" data-atlas-country="${c.isoA3}" type="button">
          <span>🌐 <b>${c.name}</b> <span style="color:var(--text-muted)">(${c.continent})</span></span>
          <span class="asset-tag">${c.isoA3}</span>
        </button>`;
      })
      .join('');

    const cityButtons = matchedCities
      .map((ct) => {
        const isActive = selectedAtlasCity?.id === ct.id;
        return `<button class="atlas-result-item ${isActive ? 'active' : ''}" data-atlas-city="${ct.id}" data-atlas-country="${ct.isoA3}" type="button">
          <span>📍 <b>${ct.name}</b> <span style="color:var(--text-muted)">· ${ct.country}</span></span>
          <span class="asset-tag">${ct.lat.toFixed(1)}, ${ct.lon.toFixed(1)}</span>
        </button>`;
      })
      .join('');

    atlasResultsList.innerHTML =
      (countryButtons || '') +
      (cityButtons || '') ||
      '<div style="color:var(--text-muted);font-size:0.82rem;padding:8px;">No matching countries or cities found.</div>';
  }

  function renderActButtons(): void {
    actButtonsRowEl.innerHTML = `
      <span class="preset-label">Beats (${activeScene.id}):</span>
      ${activeScene.acts
        .map(
          (act, idx) =>
            `<button class="btn btn-sm" data-seek="${act.startTime + 0.3}" data-act-id="${act.id}" type="button">Beat ${idx + 1}: ${act.title.split('·')[1]?.trim() ?? act.title} (${act.startTime}s)</button>`
        )
        .join('')}
    `;
    actButtonsRowEl
      .querySelectorAll<HTMLButtonElement>('[data-seek]')
      .forEach((btn) => {
        btn.addEventListener('click', () => {
          loopBounds = null;
          const target = parseFloat(btn.dataset.seek ?? '0');
          seek(target);
        });
      });
  }

  function updateUrlSwitcherHighlight(): void {
    container
      .querySelectorAll<HTMLAnchorElement>('[data-url-query]')
      .forEach((link) => {
        link.classList.toggle(
          'btn-active',
          link.dataset.sceneId === activeScene.id
        );
      });
  }

  function renderCatalogCards(frameIndex: number): void {
    const items = ASSET_CATALOG_ITEMS.filter(
      (item) =>
        activeCatalogFilter === 'ALL' || item.category === activeCatalogFilter
    );

    catalogGridEl.innerHTML = items
      .map((item) => {
        const activeState =
          characterStateOverrides.get(item.id) ?? item.defaultState;
        const pillsMarkup = item.states
          ? `<div class="state-pills">
              ${item.states
                .map(
                  (st) =>
                    `<button class="pill-btn ${
                      st === activeState ? 'active' : ''
                    }" data-asset-id="${item.id}" data-state="${st}" type="button">${st}</button>`
                )
                .join('')}
            </div>`
          : '';

        return `
          <div class="asset-card" data-card-id="${item.id}">
            <div class="asset-preview-box">
              ${renderAssetPreviewSvg(item, frameIndex, activeState)}
            </div>
            <div class="asset-meta">
              <span class="asset-title">${item.title}</span>
              <span class="asset-tag">${item.category}</span>
            </div>
            <p class="asset-desc">${item.caption}</p>
            ${pillsMarkup}
          </div>
        `;
      })
      .join('');
  }

  function updateStage(force = false): void {
    const clock = evaluateClock(
      currentTimeSec,
      activeFps,
      activeScene.durationSec
    );
    const renderKey = [
      activeScene.id,
      clock.frameIndex,
      activeFps,
      renderOptions.enableMapRelief ?? true,
      renderOptions.showSafeZoneOverlay ?? false,
      JSON.stringify(renderOptions.watermark ?? ''),
    ].join('|');

    scrubberEl.max = String(activeScene.durationSec);
    scrubberEl.value = currentTimeSec.toFixed(2);
    timeReadoutEl.textContent = `${clock.quantizedTimeSec.toFixed(1)}s / ${activeScene.durationSec.toFixed(1)}s`;

    if (!force && renderKey === lastRenderedKey) {
      return;
    }
    lastRenderedKey = renderKey;

    const { svg, frame } = evaluateAndRenderScene(
      activeScene,
      currentTimeSec,
      renderOptions
    );
    stageSvgHostEl.innerHTML = svg;
    safeZoneOverlayEl.classList.toggle(
      'visible',
      Boolean(renderOptions.showSafeZoneOverlay)
    );

    if (isPlaying) {
      soundEngine.triggerCuesForFrame(
        activeScene.audioCues,
        prevQuantizedTime,
        frame.clock.quantizedTimeSec
      );
      soundEngine.triggerClipsForFrame(
        activeScene.audioClips,
        prevQuantizedTime,
        frame.clock.quantizedTimeSec,
        () => currentTimeSec
      );
      prevQuantizedTime = frame.clock.quantizedTimeSec;
    }

    const w = activeScene.width ?? TOKENS.canvas.width;
    const h = activeScene.height ?? TOKENS.canvas.height;
    badgeUrlEl.textContent = studioConfig.canonicalQuery;
    badgeAspectEl.textContent = `${w > h ? '16:9' : '9:16'} (${w}×${h})`;
    badgeDateEl.textContent = frame.dateLabel ?? 'HISTORY';
    badgeActEl.textContent =
      frame.activeAct?.title.split('·')[0].trim() ?? 'Beat';
    badgeFrameEl.textContent = `Frame #${frame.clock.frameIndex} (Mouth #${frame.clock.mouthFrameIndex})`;
    badgeFpsEl.textContent = `${activeFps} FPS`;

    captionTitleEl.textContent = frame.activeAct?.title ?? '';
    captionTextEl.textContent = frame.caption ?? '';

    container
      .querySelectorAll<HTMLButtonElement>('[data-act-id]')
      .forEach((btn) => {
        btn.classList.toggle(
          'btn-active',
          btn.dataset.actId === frame.activeAct?.id
        );
      });

    const telemetryRows: string[] = [
      `<div>• <b>date-stamp</b>: ${frame.dateLabel ?? '—'}</div>`,
      `<div>• <b>subtitles</b>: ${frame.activeSubtitles.map((s) => `"${s.text}"`).join(', ') || 'none'}</div>`,
      `<div>• <b>map-relief</b>: ${renderOptions.enableMapRelief !== false ? 'enabled (#map-relief)' : 'off'}</div>`,
    ];

    for (const node of activeScene.nodes) {
      const st = frame.nodes[node.id];
      if (!st || !st.visible) continue;
      if (node.type === 'map') {
        telemetryRows.push(
          `<div>• <b>${node.id}</b> (map): (${st.centerLat?.toFixed(1)}, ${st.centerLon?.toFixed(1)}) z=${st.zoom?.toFixed(2)}</div>`
        );
      } else if (node.type === 'character') {
        telemetryRows.push(
          `<div>• <b>${node.id}</b> (${node.kind}): state="${st.state}" mouth=${st.isSpeaking ? `8FPS#${frame.clock.mouthFrameIndex}` : 'closed'} @ (${st.x}, ${st.y})</div>`
        );
      } else {
        telemetryRows.push(
          `<div>• <b>${node.id}</b> (${node.type}): opacity=${st.opacity.toFixed(2)} @ (${st.x}, ${st.y})</div>`
        );
      }
    }
    telemetryListEl.innerHTML = telemetryRows.join('');

    renderCatalogCards(frame.clock.frameIndex);
  }

  function syncActiveAudioAtCurrentTime(includeExactCues: boolean): void {
    if (!isPlaying) return;
    const clock = evaluateClock(
      currentTimeSec,
      activeFps,
      activeScene.durationSec
    );
    if (includeExactCues) {
      soundEngine.triggerCuesForFrame(
        activeScene.audioCues,
        clock.quantizedTimeSec - 0.01,
        clock.quantizedTimeSec
      );
    }
    soundEngine.syncClipsAtTime(
      activeScene.audioClips,
      currentTimeSec,
      () => currentTimeSec
    );
  }

  function tick(now: number): void {
    if (!isPlaying) return;
    if (lastPerfTime === 0) lastPerfTime = now;
    const dt = (now - lastPerfTime) / 1000;
    lastPerfTime = now;

    currentTimeSec += dt;
    const endBound = loopBounds ? loopBounds.end : activeScene.durationSec;
    const startBound = loopBounds ? loopBounds.start : 0;

    if (currentTimeSec >= endBound) {
      currentTimeSec = startBound;
      soundEngine.stopAllClips();
      prevQuantizedTime = startBound - 0.01;
      updateStage(true);
      syncActiveAudioAtCurrentTime(false);
    } else {
      updateStage(false);
    }

    rafId = requestAnimationFrame(tick);
  }

  function play(): void {
    if (isPlaying) return;
    isPlaying = true;
    lastPerfTime = 0;
    btnPlayPause.textContent = '⏸ Pause';
    const clock = evaluateClock(
      currentTimeSec,
      activeFps,
      activeScene.durationSec
    );
    prevQuantizedTime = clock.quantizedTimeSec;
    const resumePromise = soundEngine.resumeContext();
    if (!soundEngine.isContextSuspended()) {
      syncActiveAudioAtCurrentTime(true);
    } else {
      void resumePromise.then((running) => {
        if (running && isPlaying) {
          syncActiveAudioAtCurrentTime(true);
        }
      });
    }
    rafId = requestAnimationFrame(tick);
  }

  function pause(): void {
    isPlaying = false;
    soundEngine.stopAllClips();
    btnPlayPause.textContent = '▶ Play Short';
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function seek(timeSec: number): void {
    soundEngine.stopAllClips();
    currentTimeSec = Math.max(0, Math.min(activeScene.durationSec, timeSec));
    const clock = evaluateClock(
      currentTimeSec,
      activeFps,
      activeScene.durationSec
    );
    prevQuantizedTime = clock.quantizedTimeSec;
    updateStage(true);
    if (isPlaying) {
      const resumePromise = soundEngine.resumeContext();
      if (!soundEngine.isContextSuspended()) {
        syncActiveAudioAtCurrentTime(true);
      } else {
        void resumePromise.then((running) => {
          if (running && isPlaying) {
            syncActiveAudioAtCurrentTime(true);
          }
        });
      }
    }
  }

  function applyUrlQuery(query: string): void {
    pause();
    studioConfig = parseStudioUrlParams(query, initialScene);
    activeScene = studioConfig.scene;
    activeFps = activeScene.fps ?? TOKENS.timing.fps;
    loopBounds = studioConfig.loopBounds;
    currentTimeSec = studioConfig.initialTimeSec;
    prevQuantizedTime = -1;
    renderOptions.enableMapRelief = studioConfig.enableMapRelief;
    renderOptions.showSafeZoneOverlay = studioConfig.showSafeZone;
    renderOptions.watermark = resolveWatermarkOption(
      studioConfig.watermarkText,
      studioConfig.watermarkDisabled
    );
    chkMapRelief.checked = studioConfig.enableMapRelief;
    chkSafeZone.checked = studioConfig.showSafeZone;
    inputWatermark.value = studioConfig.watermarkDisabled
      ? 'off'
      : (studioConfig.watermarkText ?? '');
    inputVideoSpeed.value = String(studioConfig.autoExportSpeed);
    updateExportButtonLabel();

    headerTitleEl.textContent = activeScene.title;
    headerSubtitleEl.textContent = activeScene.subtitle ?? '';
    renderActButtons();
    updateUrlSwitcherHighlight();
    void soundEngine.preloadClips(activeScene.audioClips);

    if (typeof window !== 'undefined' && window.history?.replaceState) {
      window.history.replaceState(null, '', query);
    }

    updateStage(true);
    if (studioConfig.autoplay) {
      play();
    }
    if (studioConfig.autoExport) {
      setTimeout(() => {
        void runVideoExport(
          studioConfig.autoExportResolution,
          studioConfig.autoExportSpeed
        );
      }, 500);
    }
  }

  async function runVideoExport(
    resolution: VideoExportResolution,
    speed: number = TOKENS.timing.defaultExportSpeed
  ): Promise<void> {
    if (exportAbortController) return;
    pause();

    const playbackSpeed = normalizePlaybackSpeed(
      speed,
      TOKENS.timing.defaultExportSpeed
    );
    exportAbortController = new AbortController();
    btnDownloadVideo.disabled = true;
    btnCancelVideo.style.display = 'inline-flex';
    videoExportStatusEl.style.display = 'inline-block';
    const preset = VIDEO_RESOLUTION_PRESETS[resolution];
    videoExportStatusEl.textContent = `Preparing ${preset.aspectLabel} ${resolution} @ ${playbackSpeed}x export...`;

    if (typeof document !== 'undefined') {
      document.body.dataset.exportState = 'exporting';
      document.body.dataset.exportFilename = '';
      document.body.dataset.exportSavedPath = '';
    }

    const startBound = loopBounds ? loopBounds.start : 0;
    const endBound = loopBounds ? loopBounds.end : activeScene.durationSec;

    try {
      const result = await exportSceneToVideo({
        scene: activeScene,
        renderOptions: { ...renderOptions, showSafeZoneOverlay: false },
        resolution,
        fps: activeFps,
        playbackSpeed,
        startTimeSec: startBound,
        endTimeSec: endBound,
        footageId: studioConfig.footageId,
        soundEngine,
        signal: exportAbortController.signal,
        onProgress: (p) => {
          videoExportStatusEl.textContent = p.message;
          if (p.phase === 'recording') {
            currentTimeSec = p.currentTimeSec;
            updateStage(false);
          }
        },
      });

      let savedPath: string | null = null;
      try {
        const saveResp = await fetch(
          `/__studio/save-export?filename=${encodeURIComponent(result.filename)}`,
          { method: 'POST', body: result.blob }
        );
        if (saveResp.ok) {
          const json = (await saveResp.json()) as { ok: boolean; savedPath?: string };
          if (json.ok && json.savedPath) {
            savedPath = json.savedPath;
          }
        }
      } catch {
        // Not running behind studio-cli dev server
      }

      if (typeof document !== 'undefined') {
        document.body.dataset.exportState = 'done';
        document.body.dataset.exportFilename = result.filename;
        document.body.dataset.exportSavedPath = savedPath ?? '';
      }
      videoExportStatusEl.textContent = savedPath
        ? `Saved: ${savedPath}`
        : result.filename;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      videoExportStatusEl.textContent = msg;
      if (typeof document !== 'undefined') {
        document.body.dataset.exportState = 'error';
        document.body.dataset.exportError = msg;
      }
      try {
        await fetch('/__studio/export-error', { method: 'POST', body: msg });
      } catch {
        // Ignore
      }
    } finally {
      exportAbortController = null;
      btnDownloadVideo.disabled = false;
      btnCancelVideo.style.display = 'none';
    }
  }

  const handleAudioUnlockGesture = () => {
    if (!soundEngine.isContextSuspended()) return;
    void soundEngine.resumeContext().then((running) => {
      if (running && isPlaying) {
        syncActiveAudioAtCurrentTime(false);
      }
    });
  };
  if (
    typeof window !== 'undefined' &&
    typeof window.addEventListener === 'function'
  ) {
    window.addEventListener('pointerdown', handleAudioUnlockGesture, {
      passive: true,
    });
    window.addEventListener('keydown', handleAudioUnlockGesture, {
      passive: true,
    });
  }

  container
    .querySelectorAll<HTMLAnchorElement>('[data-url-query]')
    .forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const q =
          link.dataset.urlQuery ?? `?scene=${encodeURIComponent(activeScene.id)}`;
        applyUrlQuery(q);
      });
    });

  btnPlayPause.addEventListener('click', () => {
    if (isPlaying) pause();
    else play();
  });

  btnRestart.addEventListener('click', () => {
    const startBound = loopBounds ? loopBounds.start : 0;
    seek(startBound);
  });

  scrubberEl.addEventListener('input', () => {
    loopBounds = null;
    seek(parseFloat(scrubberEl.value));
  });

  btnMute.addEventListener('click', () => {
    if (!soundEngine.isMuted() && soundEngine.isContextSuspended()) {
      void soundEngine.resumeContext().then((running) => {
        if (running && isPlaying) {
          syncActiveAudioAtCurrentTime(false);
        }
      });
      return;
    }
    const muted = soundEngine.toggleMute();
    btnMute.textContent = muted ? '🔇 Muted' : '🔊 Sound On';
    if (!muted && isPlaying) {
      void soundEngine.resumeContext().then((running) => {
        if (running && isPlaying) {
          syncActiveAudioAtCurrentTime(false);
        }
      });
    }
  });

  btnFullscreen.addEventListener('click', () => {
    const isNativeFs =
      typeof document !== 'undefined' && document.fullscreenElement === stageEl;
    const isFallbackFs = stageEl.classList.contains('stage-fullscreen-fallback');
    if (isNativeFs || isFallbackFs) {
      if (isNativeFs && document.exitFullscreen) {
        void document.exitFullscreen().catch(() => {});
      }
      stageEl.classList.remove('stage-fullscreen-fallback');
    } else if (stageEl.requestFullscreen) {
      stageEl.requestFullscreen().catch(() => {
        stageEl.classList.add('stage-fullscreen-fallback');
      });
    } else {
      stageEl.classList.add('stage-fullscreen-fallback');
    }
  });

  inputVideoSpeed.addEventListener('input', () => {
    updateExportButtonLabel();
  });

  inputVideoSpeed.addEventListener('change', () => {
    inputVideoSpeed.value = String(getSelectedExportSpeed());
    updateExportButtonLabel();
  });

  btnDownloadVideo.addEventListener('click', () => {
    if (exportAbortController) return;
    const resolution = (selectVideoRes.value || '1080p') as VideoExportResolution;
    void runVideoExport(resolution, getSelectedExportSpeed());
  });

  btnCancelVideo.addEventListener('click', () => {
    if (exportAbortController) {
      exportAbortController.abort();
      exportAbortController = null;
    }
  });

  chkSafeZone.addEventListener('change', () => {
    renderOptions.showSafeZoneOverlay = chkSafeZone.checked;
    updateStage(true);
  });

  chkMapRelief.addEventListener('change', () => {
    renderOptions.enableMapRelief = chkMapRelief.checked;
    updateStage(true);
    renderAtlasPreview();
  });

  inputWatermark.addEventListener('input', () => {
    const raw = inputWatermark.value.trim();
    const lower = raw.toLowerCase();
    if (lower === 'off' || lower === '0' || lower === 'false') {
      renderOptions.watermark = false;
    } else if (raw.length > 0) {
      renderOptions.watermark = raw;
    } else {
      renderOptions.watermark = undefined;
    }
    updateStage(true);
  });

  // Sidebar Tabs (Inspector / World Atlas Explorer)
  function switchSidebarTab(tab: 'inspector' | 'atlas'): void {
    const isAtlas = tab === 'atlas';
    tabInspector.classList.toggle('btn-active', !isAtlas);
    tabAtlas.classList.toggle('btn-active', isAtlas);
    paneInspector.classList.toggle('active', !isAtlas);
    paneAtlas.classList.toggle('active', isAtlas);
  }
  tabInspector.addEventListener('click', () => switchSidebarTab('inspector'));
  tabAtlas.addEventListener('click', () => switchSidebarTab('atlas'));

  atlasSearchInput.addEventListener('input', () => {
    atlasQuery = atlasSearchInput.value;
    renderAtlasResults();
  });

  atlasResultsList.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-atlas-country]');
    if (!btn) return;
    const iso = btn.dataset.atlasCountry;
    const cityId = btn.dataset.atlasCity;
    if (iso) {
      const foundCountry = findCountry(iso);
      if (foundCountry) selectedAtlasCountry = foundCountry;
    }
    if (cityId) {
      const pool = [...HISTORICAL_CITIES_SUPPLEMENT, ...WORLD_CITIES];
      selectedAtlasCity = pool.find((ct) => ct.id === cityId) ?? null;
    } else {
      selectedAtlasCity = null;
    }
    renderAtlasPreview();
    renderAtlasResults();
  });

  container
    .querySelectorAll<HTMLButtonElement>('[data-cat-filter]')
    .forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCatalogFilter = (btn.dataset.catFilter ??
          'ALL') as typeof activeCatalogFilter;
        container
          .querySelectorAll<HTMLButtonElement>('[data-cat-filter]')
          .forEach((b) => b.classList.toggle('btn-active', b === btn));
        const clock = evaluateClock(
          currentTimeSec,
          activeFps,
          activeScene.durationSec
        );
        renderCatalogCards(clock.frameIndex);
      });
    });

  catalogGridEl.addEventListener('click', (e) => {
    const target = (e.target as HTMLElement).closest<HTMLButtonElement>('.pill-btn');
    if (!target) return;
    const assetId = target.dataset.assetId;
    const st = target.dataset.state as AssetCatalogState | undefined;
    if (assetId && st) {
      characterStateOverrides.set(assetId, st);
      const clock = evaluateClock(
        currentTimeSec,
        activeFps,
        activeScene.durationSec
      );
      renderCatalogCards(clock.frameIndex);
    }
  });

  // Initial render
  renderActButtons();
  updateUrlSwitcherHighlight();
  updateExportButtonLabel();
  renderAtlasPreview();
  renderAtlasResults();
  void soundEngine.preloadClips(activeScene.audioClips);
  updateStage(true);

  if (studioConfig.autoplay) {
    play();
  }

  if (studioConfig.autoExport) {
    setTimeout(() => {
      void runVideoExport(
        studioConfig.autoExportResolution,
        studioConfig.autoExportSpeed
      );
    }, 500);
  }

  return {
    play,
    pause,
    seek,
    applyUrlQuery,
    setOptions: (opts) => {
      Object.assign(renderOptions, opts);
      updateStage(true);
    },
    getState: () => ({
      sceneId: activeScene.id,
      footageId: studioConfig.footageId,
      currentTimeSec,
      isPlaying,
      fps: activeFps,
      options: { ...renderOptions },
    }),
    destroy: () => {
      if (
        typeof window !== 'undefined' &&
        typeof window.removeEventListener === 'function'
      ) {
        window.removeEventListener('pointerdown', handleAudioUnlockGesture);
        window.removeEventListener('keydown', handleAudioUnlockGesture);
      }
      pause();
      soundEngine.dispose();
    },
  };
}

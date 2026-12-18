import { svgEl, svgTransform } from '../../engine/svgUtils';
import type { PropRenderOptions } from './types';
import { renderBomberPlane } from './bomberPlane';
import { renderBattleship } from './battleship';
import { renderExplosionBurst } from './explosionBurst';
import { renderWaxEnvelope } from './waxEnvelope';
import { renderStampBanner } from './stampBanner';
import { renderStatCounter } from './statCounter';
import { renderCensorPatch } from './censorPatch';
import { renderThornHedge } from './thornHedge';
import { renderSaltSack } from './saltSack';
import { renderKettleWarSoupPot } from './kettleWarSoupPot';
import { renderKettleWarGuilders } from './kettleWarGuilders';
import { renderQilinGiraffeProp } from './qilinGiraffeProp';
import { renderQilinScroll } from './qilinScroll';
import { renderLobsterWarLobster } from './lobsterWarLobster';
import { renderLobsterWarKangaroo } from './lobsterWarKangaroo';
import { renderPersianRoyalRoadCourier } from './persianRoyalRoadCourier';
import { renderPersianRoyalRoadDaricPot } from './persianRoyalRoadDaricPot';
import { renderNepalCarriedCar } from './nepalCarriedCar';
import { renderNepalMountainSign } from './nepalMountainSign';
import { renderBritainWindowTaxFacade } from './britainWindowTaxFacade';
import { renderBritainWindowTaxLedger } from './britainWindowTaxLedger';
import { renderMoroccoUsTreatyBanner } from './moroccoUsTreatyBanner';
import { renderMoroccoUsTreatyShip } from './moroccoUsTreatyShip';
import { renderWhiskyWarBottle } from './whiskyWarBottle';
import { renderWhiskyWarIslandSign } from './whiskyWarIslandSign';
import { renderEmuWarEmu } from './emuWarEmu';
import { renderEmuWarTruck } from './emuWarTruck';
import { renderStLouisMarathonCar } from './stLouisMarathonCar';
import { renderStLouisMarathonTonic } from './stLouisMarathonTonic';
import { renderSamuraiRomeGalleon } from './samuraiRomeGalleon';
import { renderSamuraiRomeScroll } from './samuraiRomeScroll';

export type { PropRenderOptions } from './types';
export { renderBomberPlane } from './bomberPlane';
export { renderBattleship } from './battleship';
export { renderExplosionBurst } from './explosionBurst';
export { renderWaxEnvelope } from './waxEnvelope';
export { renderStampBanner } from './stampBanner';
export { renderStatCounter } from './statCounter';
export { renderCensorPatch } from './censorPatch';
export { renderThornHedge } from './thornHedge';
export { renderSaltSack } from './saltSack';
export { renderKettleWarSoupPot } from './kettleWarSoupPot';
export { renderKettleWarGuilders } from './kettleWarGuilders';
export { renderQilinGiraffeProp } from './qilinGiraffeProp';
export { renderQilinScroll } from './qilinScroll';
export { renderLobsterWarLobster } from './lobsterWarLobster';
export { renderLobsterWarKangaroo } from './lobsterWarKangaroo';
export { renderPersianRoyalRoadCourier } from './persianRoyalRoadCourier';
export { renderPersianRoyalRoadDaricPot } from './persianRoyalRoadDaricPot';
export { renderNepalCarriedCar } from './nepalCarriedCar';
export { renderNepalMountainSign } from './nepalMountainSign';
export { renderBritainWindowTaxFacade } from './britainWindowTaxFacade';
export { renderBritainWindowTaxLedger } from './britainWindowTaxLedger';
export { renderMoroccoUsTreatyBanner } from './moroccoUsTreatyBanner';
export { renderMoroccoUsTreatyShip } from './moroccoUsTreatyShip';
export { renderWhiskyWarBottle } from './whiskyWarBottle';
export { renderWhiskyWarIslandSign } from './whiskyWarIslandSign';
export { renderEmuWarEmu } from './emuWarEmu';
export { renderEmuWarTruck } from './emuWarTruck';
export { renderStLouisMarathonCar } from './stLouisMarathonCar';
export { renderStLouisMarathonTonic } from './stLouisMarathonTonic';
export { renderSamuraiRomeGalleon } from './samuraiRomeGalleon';
export { renderSamuraiRomeScroll } from './samuraiRomeScroll';

/**
 * Renders any declarative historical prop
 * (`'bomber_plane' | 'battleship' | 'explosion_burst' | 'wax_envelope' | 'stamp_banner' | 'stat_counter' | 'censor_patch'`).
 */
export function renderProp(options: PropRenderOptions): string {
  const { id, x, y, scale, rotate, flipX, opacity, kind } = options;

  // Strip outer transform props before calling individual renderer so transform isn't doubled
  const innerOpts: Partial<PropRenderOptions> = {
    kind: options.kind,
    text: options.text,
    variant: options.variant,
    color: options.color,
    secondaryColor: options.secondaryColor,
    flagCode: options.flagCode,
    frameIndex: options.frameIndex,
    fps: options.fps,
  };

  let inner = '';
  switch (kind) {
    case 'bomber_plane':
      inner = renderBomberPlane(innerOpts);
      break;
    case 'battleship':
      inner = renderBattleship(innerOpts);
      break;
    case 'explosion_burst':
      inner = renderExplosionBurst(innerOpts);
      break;
    case 'wax_envelope':
      inner = renderWaxEnvelope(innerOpts);
      break;
    case 'stamp_banner':
      inner = renderStampBanner(innerOpts);
      break;
    case 'stat_counter':
      inner = renderStatCounter(innerOpts);
      break;
    case 'censor_patch':
      inner = renderCensorPatch(innerOpts);
      break;
    case 'thorn_hedge':
      inner = renderThornHedge(innerOpts);
      break;
    case 'salt_sack':
      inner = renderSaltSack(innerOpts);
      break;
    case 'kettle_war_soup_pot':
      inner = renderKettleWarSoupPot(innerOpts);
      break;
    case 'kettle_war_guilders':
      inner = renderKettleWarGuilders(innerOpts);
      break;
    case 'qilin_giraffe_prop':
      inner = renderQilinGiraffeProp(innerOpts);
      break;
    case 'qilin_scroll':
      inner = renderQilinScroll(innerOpts);
      break;
    case 'lobster_war_lobster':
      inner = renderLobsterWarLobster(innerOpts);
      break;
    case 'lobster_war_kangaroo':
      inner = renderLobsterWarKangaroo(innerOpts);
      break;
    case 'persian_royal_road_courier':
      inner = renderPersianRoyalRoadCourier(innerOpts);
      break;
    case 'persian_royal_road_daric_pot':
      inner = renderPersianRoyalRoadDaricPot(innerOpts);
      break;
    case 'nepal_carried_car':
      inner = renderNepalCarriedCar(innerOpts);
      break;
    case 'nepal_mountain_sign':
      inner = renderNepalMountainSign(innerOpts);
      break;
    case 'britain_window_tax_facade':
      inner = renderBritainWindowTaxFacade(innerOpts);
      break;
    case 'britain_window_tax_ledger':
      inner = renderBritainWindowTaxLedger(innerOpts);
      break;
    case 'morocco_us_treaty_banner':
      inner = renderMoroccoUsTreatyBanner(innerOpts);
      break;
    case 'morocco_us_treaty_ship':
      inner = renderMoroccoUsTreatyShip(innerOpts);
      break;
    case 'whisky_war_bottle':
      inner = renderWhiskyWarBottle(innerOpts);
      break;
    case 'whisky_war_island_sign':
      inner = renderWhiskyWarIslandSign(innerOpts);
      break;
    case 'emu_war_emu':
      inner = renderEmuWarEmu(innerOpts);
      break;
    case 'emu_war_truck':
      inner = renderEmuWarTruck(innerOpts);
      break;
    case 'st_louis_marathon_car':
      inner = renderStLouisMarathonCar(innerOpts);
      break;
    case 'st_louis_marathon_tonic':
      inner = renderStLouisMarathonTonic(innerOpts);
      break;
    case 'samurai_rome_galleon':
      inner = renderSamuraiRomeGalleon(innerOpts);
      break;
    case 'samurai_rome_scroll':
      inner = renderSamuraiRomeScroll(innerOpts);
      break;
  }

  const transform = svgTransform({ x, y, scale, rotate, flipX });
  if (!id && !transform && opacity === undefined) {
    return inner;
  }
  return svgEl('g', { id, transform: transform || undefined, opacity }, inner);
}

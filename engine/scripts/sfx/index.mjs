import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORY_TENSION_BGM_CLIP } from './historyTensionBgm.mjs';
import { WARTIME_MARCH_BGM_CLIP } from './wartimeMarchBgm.mjs';
import { TELEGRAPH_DISPATCH_CLIP } from './telegraphDispatch.mjs';
import { BOMBER_SQUADRON_CLIP } from './bomberSquadron.mjs';
import { ARTILLERY_IMPACT_CLIP } from './artilleryImpact.mjs';
import { ZIMMERMANN_TELEGRAM_BGM_CLIP } from './zimmermannTelegramBgm.mjs';
import { WARSAW_AIRLIFT_BGM_CLIP } from './warsawAirliftBgm.mjs';
import { GREAT_HEDGE_BGM_CLIP } from './greatHedgeBgm.mjs';
import { KETTLE_WAR_BGM_CLIP } from './kettleWarBgm.mjs';
import { QILIN_GIRAFFE_BGM_CLIP } from './qilinGiraffeBgm.mjs';
import { LOBSTER_WAR_BGM_CLIP } from './lobsterWarBgm.mjs';
import { PERSIAN_ROYAL_ROAD_BGM_CLIP } from './persianRoyalRoadBgm.mjs';
import { NEPAL_CARRIED_CARS_BGM_CLIP } from './nepalCarriedCarsBgm.mjs';
import { BRITAIN_WINDOW_TAX_BGM_CLIP } from './britainWindowTaxBgm.mjs';
import { MOROCCO_US_TREATY_BGM_CLIP } from './moroccoUsTreatyBgm.mjs';
import { WHISKY_WAR_BGM_CLIP } from './whiskyWarBgm.mjs';
import { EMU_WAR_BGM_CLIP } from './emuWarBgm.mjs';
import { ST_LOUIS_MARATHON_BGM_CLIP } from './stLouisMarathonBgm.mjs';
import { SAMURAI_ROME_BGM_CLIP } from './samuraiRomeBgm.mjs';

export * from './shared.mjs';
export * from './historyTensionBgm.mjs';
export * from './wartimeMarchBgm.mjs';
export * from './telegraphDispatch.mjs';
export * from './bomberSquadron.mjs';
export * from './artilleryImpact.mjs';
export * from './zimmermannTelegramBgm.mjs';
export * from './warsawAirliftBgm.mjs';
export * from './greatHedgeBgm.mjs';
export * from './kettleWarBgm.mjs';
export * from './qilinGiraffeBgm.mjs';
export * from './lobsterWarBgm.mjs';
export * from './persianRoyalRoadBgm.mjs';
export * from './nepalCarriedCarsBgm.mjs';
export * from './britainWindowTaxBgm.mjs';
export * from './moroccoUsTreatyBgm.mjs';
export * from './whiskyWarBgm.mjs';
export * from './emuWarBgm.mjs';
export * from './stLouisMarathonBgm.mjs';
export * from './samuraiRomeBgm.mjs';

export const WAV_SFX_MODULES = [
  HISTORY_TENSION_BGM_CLIP,
  WARTIME_MARCH_BGM_CLIP,
  TELEGRAPH_DISPATCH_CLIP,
  BOMBER_SQUADRON_CLIP,
  ARTILLERY_IMPACT_CLIP,
  ZIMMERMANN_TELEGRAM_BGM_CLIP,
  WARSAW_AIRLIFT_BGM_CLIP,
  GREAT_HEDGE_BGM_CLIP,
  KETTLE_WAR_BGM_CLIP,
  QILIN_GIRAFFE_BGM_CLIP,
  LOBSTER_WAR_BGM_CLIP,
  PERSIAN_ROYAL_ROAD_BGM_CLIP,
  NEPAL_CARRIED_CARS_BGM_CLIP,
  BRITAIN_WINDOW_TAX_BGM_CLIP,
  MOROCCO_US_TREATY_BGM_CLIP,
  WHISKY_WAR_BGM_CLIP,
  EMU_WAR_BGM_CLIP,
  ST_LOUIS_MARATHON_BGM_CLIP,
  SAMURAI_ROME_BGM_CLIP,
];

export const WAV_SFX_REGISTRY = Object.fromEntries(
  WAV_SFX_MODULES.map((m) => [m.id, m])
);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const outDir = path.resolve(__dirname, '..', '..', 'public', 'audio');
  for (const mod of WAV_SFX_MODULES) {
    const saved = mod.synthesize(outDir);
    console.log(`[sfx-wav] Generated ${saved} (${mod.durationSec.toFixed(1)}s)`);
  }
}

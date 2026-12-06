import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORY_TENSION_BGM_CLIP } from './historyTensionBgm.mjs';
import { WARTIME_MARCH_BGM_CLIP } from './wartimeMarchBgm.mjs';
import { TELEGRAPH_DISPATCH_CLIP } from './telegraphDispatch.mjs';
import { BOMBER_SQUADRON_CLIP } from './bomberSquadron.mjs';
import { ARTILLERY_IMPACT_CLIP } from './artilleryImpact.mjs';
import { ZIMMERMANN_TELEGRAM_BGM_CLIP } from './zimmermannTelegramBgm.mjs';
import { WARSAW_AIRLIFT_BGM_CLIP } from './warsawAirliftBgm.mjs';

export * from './shared.mjs';
export * from './historyTensionBgm.mjs';
export * from './wartimeMarchBgm.mjs';
export * from './telegraphDispatch.mjs';
export * from './bomberSquadron.mjs';
export * from './artilleryImpact.mjs';
export * from './zimmermannTelegramBgm.mjs';
export * from './warsawAirliftBgm.mjs';

export const WAV_SFX_MODULES = [
  HISTORY_TENSION_BGM_CLIP,
  WARTIME_MARCH_BGM_CLIP,
  TELEGRAPH_DISPATCH_CLIP,
  BOMBER_SQUADRON_CLIP,
  ARTILLERY_IMPACT_CLIP,
  ZIMMERMANN_TELEGRAM_BGM_CLIP,
  WARSAW_AIRLIFT_BGM_CLIP,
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

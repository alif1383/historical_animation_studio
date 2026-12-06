import type { AudioCueKind } from '../../engine/schema';
import type { AudioClipCatalogEntry, ProceduralSfxModule } from './types';
import { WHOOSH_SFX } from './whoosh';
import { STAMP_SLAM_SFX } from './stampSlam';
import { POP_SFX } from './pop';
import { MORSE_BEEP_SFX } from './morseBeep';
import { PLANE_PROPELLER_SFX } from './planePropeller';
import { ARTILLERY_BOOM_SFX } from './artilleryBoom';
import { DRUM_ROLL_SFX } from './drumRoll';
import { MARCH_SNARE_SFX } from './marchSnare';
import { PAPER_RUSTLE_SFX } from './paperRustle';
import { TYPEWRITER_TICK_SFX } from './typewriterTick';
import { TENSION_PULSE_SFX } from './tensionPulse';
import { VICTORY_BRASS_SFX } from './victoryBrass';

export * from './types';
export * from './shared';
export * from '../voices';
export {
  WHOOSH_SFX,
  STAMP_SLAM_SFX,
  POP_SFX,
  MORSE_BEEP_SFX,
  PLANE_PROPELLER_SFX,
  ARTILLERY_BOOM_SFX,
  DRUM_ROLL_SFX,
  MARCH_SNARE_SFX,
  PAPER_RUSTLE_SFX,
  TYPEWRITER_TICK_SFX,
  TENSION_PULSE_SFX,
  VICTORY_BRASS_SFX,
};

export const PROCEDURAL_SFX_MODULES: readonly ProceduralSfxModule[] = [
  WHOOSH_SFX,
  STAMP_SLAM_SFX,
  POP_SFX,
  MORSE_BEEP_SFX,
  PLANE_PROPELLER_SFX,
  ARTILLERY_BOOM_SFX,
  DRUM_ROLL_SFX,
  MARCH_SNARE_SFX,
  PAPER_RUSTLE_SFX,
  TYPEWRITER_TICK_SFX,
  TENSION_PULSE_SFX,
  VICTORY_BRASS_SFX,
] as const;

export const PROCEDURAL_SFX_REGISTRY: Record<AudioCueKind, ProceduralSfxModule> = {
  whoosh: WHOOSH_SFX,
  stamp_slam: STAMP_SLAM_SFX,
  pop: POP_SFX,
  morse_beep: MORSE_BEEP_SFX,
  plane_propeller: PLANE_PROPELLER_SFX,
  artillery_boom: ARTILLERY_BOOM_SFX,
  drum_roll: DRUM_ROLL_SFX,
  march_snare: MARCH_SNARE_SFX,
  paper_rustle: PAPER_RUSTLE_SFX,
  typewriter_tick: TYPEWRITER_TICK_SFX,
  tension_pulse: TENSION_PULSE_SFX,
  victory_brass: VICTORY_BRASS_SFX,
};

export const AUDIO_CLIP_CATALOG: readonly AudioClipCatalogEntry[] = [
  {
    id: 'history-tension-bgm',
    filename: 'history-tension-bgm.wav',
    src: '/audio/history-tension-bgm.wav',
    title: 'Documentary Tension Pulse & Diplomatic Crisis Score',
    category: 'bgm',
    durationSec: 24.0,
    defaultVolume: 0.42,
    description:
      '24-second historical Shorts underscore pairing a pulsing D-minor sub-bass ostinato, crisp documentary clock ticks, rising string pads, and a dramatic snare crescendo.',
    themes: ['shorts', 'geopolitics', 'ww1', 'ww2', 'cold_war', 'espionage', 'documentary'],
    generatorModule: 'scripts/sfx/historyTensionBgm.mjs',
  },
  {
    id: 'wartime-march-bgm',
    filename: 'wartime-march-bgm.wav',
    src: '/audio/wartime-march-bgm.wav',
    title: 'Wartime Tactical March & Brass Ostinato',
    category: 'bgm',
    durationSec: 24.0,
    defaultVolume: 0.45,
    description:
      '116 BPM military field score combining disciplined snare cadence, resonant timpani downbeats, heroic brass fifths, and urgent minor-key strings.',
    themes: ['ww1', 'ww2', 'military', 'strategy', 'war_room', 'airlift', 'shorts'],
    generatorModule: 'scripts/sfx/wartimeMarchBgm.mjs',
  },
  {
    id: 'telegraph-dispatch',
    filename: 'telegraph-dispatch.wav',
    src: '/audio/telegraph-dispatch.wav',
    title: 'Intercepted Morse Telegraph & Wax-Sealed Paper Unfold',
    category: 'sfx',
    durationSec: 2.2,
    defaultVolume: 0.78,
    description:
      'CW 780 Hz wireless Morse code dispatch burst layered with mechanical telegraph relay clicks and crisp envelope paper rustle.',
    themes: ['telegram', 'ww1', 'ww2', 'espionage', 'communications', 'war_room'],
    generatorModule: 'scripts/sfx/telegraphDispatch.mjs',
  },
  {
    id: 'bomber-squadron',
    filename: 'bomber-squadron.wav',
    src: '/audio/bomber-squadron.wav',
    title: 'WW2 Propeller Bomber Squadron Overflight',
    category: 'ambient',
    durationSec: 4.0,
    defaultVolume: 0.62,
    description:
      'Multi-engine radial propeller drone with Doppler flyover pitch curve, blade-chop modulation, and deep airframe wind wash.',
    themes: ['aviation', 'ww2', 'airlift', 'bomber', 'europe'],
    generatorModule: 'scripts/sfx/bomberSquadron.mjs',
  },
  {
    id: 'artillery-impact',
    filename: 'artillery-impact.wav',
    src: '/audio/artillery-impact.wav',
    title: 'Incoming Shell Whistle & Artillery Shockwave',
    category: 'sfx',
    durationSec: 1.8,
    defaultVolume: 0.82,
    description:
      'Descending incoming artillery whistle culminating in a concussive sub-bass detonation and rolling battlefield debris rumble.',
    themes: ['combat', 'ww1', 'ww2', 'explosion', 'artillery', 'battle'],
    generatorModule: 'scripts/sfx/artilleryImpact.mjs',
  },
  {
    id: 'zimmermann-telegram-bgm',
    filename: 'zimmermann-telegram-bgm.wav',
    src: '/audio/zimmermann-telegram-bgm.wav',
    title: 'Zimmermann Telegram — 3-Act WWI Espionage & War Score',
    category: 'bgm',
    durationSec: 31.6,
    defaultVolume: 0.24,
    description:
      'Dynamic 3-section WWI Shorts soundtrack: (1) 108 BPM U.S.-Mexico border pizzicato & clockwork pulse (0.0-8.0s), (2) 122 BPM London Room 40 espionage staccato & Morse motif ducked under officer dialogue (8.0-21.0s), (3) 134 BPM transatlantic war declaration snare, timpani & brass climax (21.0-31.6s).',
    themes: ['ww1', 'espionage', 'telegram', 'zimmermann', 'shorts', 'war_room', 'geopolitics'],
    generatorModule: 'scripts/sfx/zimmermannTelegramBgm.mjs',
  },
  {
    id: 'warsaw-airlift-bgm',
    filename: 'warsaw-airlift-bgm.wav',
    src: '/audio/warsaw-airlift-bgm.wav',
    title: 'Warsaw Airlift 1944 — 3-Act WWII Resistance & Aviation Score',
    category: 'bgm',
    durationSec: 34.8,
    defaultVolume: 0.24,
    description:
      'Dynamic 3-section WWII documentary soundtrack: (1) 96 BPM somber nocturnal minor strings & distant snare ducked under Polish fighter dialogue (0.0-14.8s), (2) 118 BPM escalating troop-ratio pizzicato & clockwork pulse (14.8-21.5s), (3) 132 BPM heroic long-range aviation brass & driving snare ostinato (21.5-34.8s).',
    themes: ['ww2', 'warsaw', 'airlift', 'aviation', 'resistance', 'documentary', 'shorts'],
    generatorModule: 'scripts/sfx/warsawAirliftBgm.mjs',
  },
] as const;

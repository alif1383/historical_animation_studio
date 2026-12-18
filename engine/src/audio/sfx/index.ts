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
  {
    id: 'great-hedge-bgm',
    filename: 'great-hedge-bgm.wav',
    src: '/audio/great-hedge-bgm.wav',
    title: 'The Great Hedge of India — 4-Act Colonial Capers & Bureaucracy Score',
    category: 'bgm',
    durationSec: 59.55,
    defaultVolume: 0.23,
    description:
      'Dynamic 4-section 1860s-1879 Indian Salt Hedge documentary score: (1) 112 BPM playful D-Dorian pizzicato & clockwork pulse (0.00-8.70s), (2) 124 BPM Victorian office staccato ducked under Clerk & Hume with brass eureka flourish (8.70-24.64s), (3) 130 BPM customs-patrol snare cadence & timpani building to 14,000+ guards (24.64-37.95s), (4) dry minimal pulse under Reformer (37.95-43.55s), crisp timpani slam, and sweeping ironic brass finale fading cleanly by 59.40s.',
    themes: ['india', 'british_raj', 'colonial', 'salt_tax', 'shorts', 'bureaucracy', 'documentary'],
    generatorModule: 'scripts/sfx/greatHedgeBgm.mjs',
  },
  {
    id: 'kettle-war-bgm',
    filename: 'kettle-war-bgm.wav',
    src: '/audio/kettle-war-bgm.wav',
    title: 'The 1784 Kettle War — 4-Act Baroque Satire & Naval Score',
    category: 'bgm',
    durationSec: 54.67,
    defaultVolume: 0.23,
    description:
      'Dynamic 4-act historical comedy soundtrack: (1) 112 BPM Baroque D-minor pizzicato & clockwork blockade pulse (0.00-12.07s), (2) 122 BPM imperial Viennese march & brass flourishes (12.07-20.14s), (3) 128 BPM naval tension snare roll & cannonball timpani dropping to dry comic pizzicato under the Captain (20.14-38.87s), (4) 124 BPM mobilization into courtly treaty strings, ducked under the Dutch Envoy, ending on an ironic brass chord (38.87-54.67s).',
    themes: ['18th-century', 'baroque', 'dutch', 'austria', 'naval', 'comedy', 'shorts'],
    generatorModule: 'scripts/sfx/kettleWarBgm.mjs',
  },
  {
    id: 'qilin-giraffe-bgm',
    filename: 'qilin-giraffe-bgm.wav',
    src: '/audio/qilin-giraffe-bgm.wav',
    title: 'The 1414 Ming Unicorn Giraffe — 5-Act Maritime & Imperial Court Score',
    category: 'bgm',
    durationSec: 46.92,
    defaultVolume: 0.23,
    description:
      'Dynamic 5-section Ming Shorts soundtrack in D-major / A-pentatonic: (1) 116 BPM Indian Ocean Treasure Fleet maritime pizzicato (0.00-9.01s), (2) 120 BPM ceremonial Nanjing arrival percussion & plucked motif (9.01-16.88s), (3) 112 BPM quirky comedic qilin inspection ducked under Scholar speech with brass fanfare flourish (16.88-24.04s), (4) 108 BPM regal Ming court timpani & pads ducked under Yongle Emperor dialogue (24.04-37.12s), and (5) 128 BPM triumphant imperial brass & timpani victory finale resolving cleanly by 46.80s (37.12-46.92s).',
    themes: ['ming', 'china', 'africa', 'maritime', 'comedy', 'imperial', 'shorts'],
    generatorModule: 'scripts/sfx/qilinGiraffeBgm.mjs',
  },
  {
    id: 'lobster-war-bgm',
    filename: 'lobster-war-bgm.wav',
    src: '/audio/lobster-war-bgm.wav',
    title: 'The 1961–1963 Lobster War — 5-Act Maritime Caper & Naval Standoff Score',
    category: 'bgm',
    durationSec: 49.78,
    defaultVolume: 0.24,
    description:
      'Dynamic 5-section Cold-War maritime comedy & naval tension score: (1) 118 BPM jaunty Atlantic pizzicato & snare pickup (0.00-10.14s), (2) 110 BPM cheeky French diplomatic staccato ducked under dialogue (10.14-21.27s), (3) dry comedic pizzicato & brass kangaroo sting (21.27-30.19s), (4) 134 BPM urgent naval snare & minor brass cutting sharply on zero shots fired (30.19-41.84s), (5) warm 1964 quota treaty brass resolution fading cleanly by 49.63s.',
    themes: ['brazil', 'france', 'naval', 'maritime', 'cold_war', 'diplomacy', 'comedy', 'shorts'],
    generatorModule: 'scripts/sfx/lobsterWarBgm.mjs',
  },
  {
    id: 'persian-royal-road-bgm',
    filename: 'persian-royal-road-bgm.wav',
    src: '/audio/persian-royal-road-bgm.wav',
    title: 'The Persian Royal Road — 5-Act Achaemenid Relay & Discovery Score',
    category: 'bgm',
    durationSec: 51.7,
    defaultVolume: 0.23,
    description:
      'Dynamic 5-section Achaemenid Shorts soundtrack in D-Hijaz / D-major: (1) 122 BPM ancient Persian Royal Road plucked hook (0.00-9.29s), (2) 104 BPM comedic 90-day slog shifting to 116 BPM Susa Palace imperial decree ducked under Darius I (9.29-25.40s), (3) 134 BPM galloping horse-relay infographic snare & triplet hoof pulses (25.40-33.57s), (4) 118 BPM Aegean lyre pizzicato ducked under Herodotus with punchline sting (33.57-41.27s), and (5) 128 BPM 2024-2025 archaeology discovery brass & timpani finale resolving cleanly by 51.58s.',
    themes: ['persia', 'ancient', 'iran', 'turkey', 'greece', 'archaeology', 'comedy', 'shorts'],
    generatorModule: 'scripts/sfx/persianRoyalRoadBgm.mjs',
  },
  {
    id: 'nepal-carried-cars-bgm',
    filename: 'nepal-carried-cars-bgm.wav',
    src: '/audio/nepal-carried-cars-bgm.wav',
    title: 'When Nepal Carried Cars Over the Himalayas — 5-Act Himalayan Caper Score',
    category: 'bgm',
    durationSec: 53.65,
    defaultVolume: 0.23,
    description:
      'Dynamic 5-section 1922-1956 Nepal Himalayan Car-Carry score: (1) 120 BPM D-pentatonic Himalayan map pizzicato (0.00-10.00s), (2) 116 BPM royal palace staccato ducked under Aide & smug Rana Ruler with brass punchline (10.00-20.61s), (3) 130 BPM driving mountain porter march surging into the 32-96 Porters infographic (20.61-32.98s), (4) sparse deadpan comedic pizzicato under Exhausted Porter (32.98-41.27s), and (5) warm 1956 Tribhuvan Highway D-major brass finale fading cleanly by 53.50s.',
    themes: ['nepal', 'himalayas', 'cars', '1920s', 'comedy', 'geography', 'shorts'],
    generatorModule: 'scripts/sfx/nepalCarriedCarsBgm.mjs',
  },
  {
    id: 'britain-window-tax-bgm',
    filename: 'britain-window-tax-bgm.wav',
    src: '/audio/britain-window-tax-bgm.wav',
    title: "Britain's Bizarre 1696 Window Tax — 5-Act Baroque Satire & Parliament Score",
    category: 'bgm',
    durationSec: 53.6,
    defaultVolume: 0.23,
    description:
      'Dynamic 5-section Georgian Shorts score: (1) 120 BPM Baroque D-minor map hook pizzicato (0.00-7.68s), (2) 116 BPM King William III Parliament strings & brass (7.68-17.02s), (3) cheeky street caper staccato ducked under Tax Collector & Homeowner with brick-slam sting (17.02-29.09s), (4) 126 BPM urgent London/Bath/Edinburgh documentary snare drive (29.09-37.61s), and (5) July 1851 repeal fanfare dropping into sly scholar staccato and bold 1863 myth-busted D-major brass finale fading cleanly by 53.45s.',
    themes: ['britain', 'georgian', 'tax', '1696', 'parliament', 'comedy', 'shorts'],
    generatorModule: 'scripts/sfx/britainWindowTaxBgm.mjs',
  },
  {
    id: 'morocco-us-treaty-bgm',
    filename: 'morocco-us-treaty-bgm.wav',
    src: '/audio/morocco-us-treaty-bgm.wav',
    title: 'How Morocco Forced America Into Its Oldest Friendship — 5-Act Maritime Diplomacy Score',
    category: 'bgm',
    durationSec: 51.98,
    defaultVolume: 0.23,
    description:
      'Dynamic 5-section Atlantic & Marrakesh diplomacy score: (1) bright 1777 ports-open pizzicato, (2) regal Marrakesh court staccato ducked under Sultan Mohammed III, (3) mischievous 1784 Betsey naval capture cadence, (4) frantic Continental Congress snare & ticks, and (5) warm 1786 Treaty of Peace and Friendship brass resolution.',
    themes: ['morocco', 'usa', 'diplomacy', '1777', 'maritime', 'treaty', 'comedy', 'shorts'],
    generatorModule: 'scripts/sfx/moroccoUsTreatyBgm.mjs',
  },
  {
    id: 'whisky-war-bgm',
    filename: 'whisky-war-bgm.wav',
    src: '/audio/whisky-war-bgm.wav',
    title: 'The 49-Year Whisky War — 5-Act Arctic Caper & Diplomacy Score',
    category: 'bgm',
    durationSec: 49.3,
    defaultVolume: 0.23,
    description:
      'Dynamic 5-section 1973-2022 Canada vs. Denmark Whisky War soundtrack: (1) 122 BPM crisp Arctic pizzicato & 1973 deadlock tension (0.00-15.80s), (2) 126 BPM jaunty Canadian landing march ducked under soldier dialogue (15.80-22.11s), (3) dry mischievous pizzicato under Danish Minister takeover (22.11-31.27s), (4) 136 BPM comic back-and-forth flag-swap tug-of-war into 0-Shots brass punch (31.27-40.35s), and (5) warm 2022 Ottawa treaty & D-major land-border brass finale fading cleanly by 49.16s.',
    themes: ['canada', 'denmark', 'greenland', 'arctic', 'diplomacy', 'comedy', 'shorts'],
    generatorModule: 'scripts/sfx/whiskyWarBgm.mjs',
  },
  {
    id: 'emu-war-bgm',
    filename: 'emu-war-bgm.wav',
    src: '/audio/emu-war-bgm.wav',
    title: 'The 1932 Great Emu War — 5-Act Outback Caper & Comedy March Score',
    category: 'bgm',
    durationSec: 47.65,
    defaultVolume: 0.23,
    description:
      'Dynamic 5-section 1932 Australian Emu War soundtrack: (1) 124 BPM sun-baked outback map pizzicato & Campion crisis build (0.00-15.70s), (2) 118 BPM pompous Canberra war-room march ducked under Sir George Pearce (15.70-23.40s), (3) 136 BPM Walgoolan dam ambush gallop dropping into comic silence & low brass groan when the Lewis gun jams at 27.11s (23.40-30.55s), (4) 116 BPM dry deadpan pulse under Major Meredith tank quote (30.55-38.43s), and (5) 128 BPM scoreboard & triumphant D-major Emu Victory brass finale fading cleanly by 47.51s.',
    themes: ['australia', 'emu_war', '1932', 'military', 'comedy', 'shorts'],
    generatorModule: 'scripts/sfx/emuWarBgm.mjs',
  },
  {
    id: 'st-louis-marathon-bgm',
    filename: 'st-louis-marathon-bgm.wav',
    src: '/audio/st-louis-marathon-bgm.wav',
    title: 'The Chaotic 1904 Olympic Marathon — 6-Act Ragtime Caper & Reform Score',
    category: 'bgm',
    durationSec: 50.2,
    defaultVolume: 0.23,
    description:
      'Dynamic 6-section 1904 St. Louis Olympic Marathon comedy score: jaunty brass-era ragtime pizzicato, scorching dehydration tick pulse, comic Judge disqualification sting, Carvajal trot, dry deadpan doctor staccato, and Olympic anti-doping brass finale.',
    themes: ['olympics', '1904', 'st-louis', 'marathon', 'usa', 'cuba', 'comedy', 'shorts'],
    generatorModule: 'scripts/sfx/stLouisMarathonBgm.mjs',
  },
  {
    id: 'samurai-rome-bgm',
    filename: 'samurai-rome-bgm.wav',
    src: '/audio/samurai-rome-bgm.wav',
    title: 'The Samurai Who Sailed to Mexico and Rome — 5-Act Oceanic & Comedic Score',
    category: 'bgm',
    durationSec: 47.8,
    defaultVolume: 0.23,
    description:
      'Dynamic 5-section 1613-1620 Keicho Embassy score: (1) 122 BPM Japanese pentatonic pizzicato & taiko hook (0.00-9.03s), (2) 118 BPM Sendai Castle decree march (9.03-18.56s), (3) 134 BPM Pacific/Mexico/Atlantic maritime gallop (18.56-29.09s), (4) dry comic Roman courtier pizzicato blooming into regal papal D-major brass (29.09-38.21s), and (5) 1620 sakoku gate-slam & dry deadpan samurai punchline cadence fading cleanly by 47.68s.',
    themes: ['japan', 'samurai', 'mexico', 'spain', 'rome', 'maritime', 'comedy', 'shorts'],
    generatorModule: 'scripts/sfx/samuraiRomeBgm.mjs',
  },
] as const;

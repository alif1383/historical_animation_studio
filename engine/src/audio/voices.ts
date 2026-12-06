import type {
  CharacterVoicePresetCatalogEntry,
  VoiceAgeGroup,
  VoiceCatalogEntry,
  VoiceEnergy,
  VoiceGender,
  VoicePitch,
  VoiceRoughness,
} from './sfx/types';

/**
 * Master catalog of all 30 Google AI Studio (Gemini TTS) prebuilt voices with
 * classification metadata tailored for historical documentaries, animated maps,
 * military briefings, and 9:16 YouTube Shorts narration.
 */
export const VOICE_CATALOG: readonly VoiceCatalogEntry[] = [
  {
    voiceName: 'Zephyr',
    gender: 'female',
    ageGroup: 'young_adult',
    pitch: 'medium_high',
    tone: 'Bright',
    roughness: 'crystalline',
    energy: 'upbeat_playful',
    accentAffinity:
      'Crisp neutral American; adapts well to fast-paced YouTube Shorts explainers, spirited British aviation dispatchers, and upbeat cultural narration.',
    description:
      'Bright, nimble, bell-clear voice with brisk rhythmic agility. Ideal for rapid-fire Shorts hooks, resistance couriers, and lively historical explainers.',
    bestFor: 'Fast Shorts hooks, resistance couriers, spirited historical explainers',
    recommendedRoles: ['shorts_narrator', 'courier', 'explorer', 'journalist'],
    themes: ['shorts', 'aviation', 'modern', 'revolution', 'exploration'],
  },
  {
    voiceName: 'Puck',
    gender: 'male',
    ageGroup: 'child_youth',
    pitch: 'medium_high',
    tone: 'Upbeat',
    roughness: 'warm_clear',
    energy: 'upbeat_playful',
    accentAffinity:
      'Energetic general American; excels at medieval town crier proclamations, cheeky historical trivia, and punchy OverSimplified-style comedic asides.',
    description:
      'Bouncy, expressive, comic-theatrical voice brimming with kinetic timing. Perfect for medieval heralds, witty Shorts commentary, and spirited young recruits.',
    bestFor: 'Medieval heralds, witty Shorts asides, young recruits, comedic history',
    recommendedRoles: ['herald', 'shorts_narrator', 'rebel', 'courier'],
    themes: ['medieval', 'shorts', 'revolution', 'comedy', 'ancient'],
  },
  {
    voiceName: 'Charon',
    gender: 'male',
    ageGroup: 'mature_elder',
    pitch: 'low',
    tone: 'Informative',
    roughness: 'husky_textured',
    energy: 'steady_measured',
    accentAffinity:
      'Resonant mid-Atlantic or authoritative British documentary cadence; commands attention for geopolitical crises, high-command briefings, and archival storytelling.',
    description:
      'Deep, weathered, sonorous bass-baritone with natural gravitas and unhurried documentary weight. Signature voice for high-stakes wartime narration and senior generals.',
    bestFor: 'Documentary narration, senior generals, wartime gravitas, Cold War history',
    recommendedRoles: ['documentary_narrator', 'general', 'history_narrator', 'veteran'],
    themes: ['documentary', 'ww1', 'ww2', 'cold_war', 'geopolitics', 'ancient'],
  },
  {
    voiceName: 'Kore',
    gender: 'female',
    ageGroup: 'young_adult',
    pitch: 'medium',
    tone: 'Firm',
    roughness: 'warm_clear',
    energy: 'steady_measured',
    accentAffinity:
      'Clear modern American or crisp transatlantic broadcast delivery; thrives on war-correspondent dispatches, rapid timeline recaps, and resolute frontline reporting.',
    description:
      'Confident, articulate, well-grounded voice with crisp consonant definition and journalistic drive. Built for war correspondents, intelligence briefings, and sharp Shorts narration.',
    bestFor: 'War correspondents, frontline dispatches, crisp Shorts explainers',
    recommendedRoles: ['war_correspondent', 'shorts_narrator', 'codebreaker', 'commander'],
    themes: ['ww2', 'ww1', 'cold_war', 'shorts', 'documentary', 'aviation'],
  },
  {
    voiceName: 'Fenrir',
    gender: 'male',
    ageGroup: 'young_adult',
    pitch: 'medium',
    tone: 'Excitable',
    roughness: 'warm_clear',
    energy: 'bold_theatrical',
    accentAffinity:
      'Punchy, high-energy American or chivalrous British; shines in OverSimplified/MapLore Shorts hooks, fighter-pilot radio calls, and cavalry charges.',
    description:
      'Vigorous, enthusiastic, brassy baritone-tenor with urgent conviction and dynamic punch. Our premier voice for `shorts_narrator`, `pilot`, and battlefield turning points.',
    bestFor: 'High-energy Shorts narration, bomber/fighter pilots, medieval knights, battle hooks',
    recommendedRoles: ['shorts_narrator', 'pilot', 'knight', 'commander'],
    themes: ['shorts', 'aviation', 'ww2', 'ww1', 'medieval', 'battle'],
  },
  {
    voiceName: 'Leda',
    gender: 'female',
    ageGroup: 'child_youth',
    pitch: 'high',
    tone: 'Youthful',
    roughness: 'crystalline',
    energy: 'upbeat_playful',
    accentAffinity:
      'Clear youthful American or bright British; fits civilian eyewitness diaries, young messengers, and accessible educational history clips.',
    description:
      'High, clear, earnest youthful voice ideal for diary excerpts, young historical witnesses, and energetic educational trivia.',
    bestFor: 'Eyewitness diaries, young messengers, accessible trivia',
    recommendedRoles: ['messenger', 'citizen', 'student_narrator'],
    themes: ['shorts', 'education', 'ww2', 'modern'],
  },
  {
    voiceName: 'Orus',
    gender: 'male',
    ageGroup: 'adult',
    pitch: 'medium_low',
    tone: 'Firm',
    roughness: 'warm_clear',
    energy: 'steady_measured',
    accentAffinity:
      'Sturdy heartland American or grounded British infantry cadence; pairs seamlessly with frontline soldiers, congressional senators, and wartime engineers.',
    description:
      'Sturdy, dependable, grounded baritone with earnest conviction. Ideal for ordinary soldiers in the trenches, legislative senators, and resolute frontline troops.',
    bestFor: 'Frontline soldiers, senators, industrial/wartime engineers',
    recommendedRoles: ['soldier', 'senator', 'officer', 'engineer'],
    themes: ['ww1', 'ww2', 'geopolitics', 'infantry', 'documentary'],
  },
  {
    voiceName: 'Aoede',
    gender: 'female',
    ageGroup: 'adult',
    pitch: 'medium_high',
    tone: 'Breezy',
    roughness: 'smooth',
    energy: 'breezy_natural',
    accentAffinity:
      'Lyrical neutral American or polished transatlantic; excels at cultural history, Renaissance art & exploration chronicles, and narrative biographies.',
    description:
      'Airy, musical, effortlessly expressive storyteller voice with engaging cadence. Great for biographical profiles, maritime exploration, and smooth narrative transitions.',
    bestFor: 'Cultural history, biographies, maritime/renaissance chronicles',
    recommendedRoles: ['historian', 'explorer', 'biographer', 'narrator'],
    themes: ['renaissance', 'exploration', 'ancient', 'documentary', 'culture'],
  },
  {
    voiceName: 'Callirrhoe',
    gender: 'female',
    ageGroup: 'young_adult',
    pitch: 'medium',
    tone: 'Easy-going',
    roughness: 'smooth',
    energy: 'breezy_natural',
    accentAffinity:
      'Relaxed modern American or maritime Atlantic cadence; fits naval navigators, cartographers, and conversational map walkthroughs.',
    description:
      'Mellow, unhurried, clear voice with steady conversational poise. Ideal for maritime navigators, trade-route explainers, and calm map commentary.',
    bestFor: 'Maritime navigators, trade-route explainers, conversational map narration',
    recommendedRoles: ['navigator', 'cartographer', 'explorer'],
    themes: ['naval', 'exploration', 'geopolitics', 'map', 'shorts'],
  },
  {
    voiceName: 'Autonoe',
    gender: 'female',
    ageGroup: 'adult',
    pitch: 'medium_high',
    tone: 'Bright',
    roughness: 'crystalline',
    energy: 'upbeat_playful',
    accentAffinity:
      'Crisp, polished American or sparkling British RP; ideal for age-of-discovery expeditions, scientific breakthroughs, and upbeat timeline storytelling.',
    description:
      'Sparkling, articulate, sunlit voice with crisp diction and forward momentum. Great for explorers, inventors, and engaging historical explainers.',
    bestFor: 'Age-of-discovery explorers, inventors, crisp historical explainers',
    recommendedRoles: ['explorer', 'inventor', 'history_narrator'],
    themes: ['exploration', 'science', 'industrial', 'shorts', 'documentary'],
  },
  {
    voiceName: 'Enceladus',
    gender: 'male',
    ageGroup: 'adult',
    pitch: 'medium_low',
    tone: 'Breathy',
    roughness: 'breathy',
    energy: 'soothing_calm',
    accentAffinity:
      'Hushed continental European or cold-blooded realpolitik whisper; excels at secret treaties, backchannel diplomacy, and midnight intelligence plots.',
    description:
      'Intimate, low, velvet-breathy baritone suited to scheming chancellors, midnight sabotage briefings, and tense espionage sequences.',
    bestFor: 'Secret diplomacy, scheming chancellors, espionage tension',
    recommendedRoles: ['chancellor', 'spy', 'strategist'],
    themes: ['espionage', 'cold_war', 'ww1', 'geopolitics', 'diplomacy'],
  },
  {
    voiceName: 'Iapetus',
    gender: 'male',
    ageGroup: 'mature_elder',
    pitch: 'medium',
    tone: 'Clear',
    roughness: 'warm_clear',
    energy: 'steady_measured',
    accentAffinity:
      'Crisp classical British RP or measured transatlantic; shines as British war-room intelligence officers, Admiralty planners, and classical statesmen.',
    description:
      'Precise, resonant, articulate voice with crisp British-style poise and analytical clarity. Ideal for `british_officer` war-room briefings and intercepted telegram reveals.',
    bestFor: 'British officers, war-room briefings, Admiralty planners, clear exposition',
    recommendedRoles: ['british_officer', 'officer', 'strategist', 'scholar'],
    themes: ['ww1', 'ww2', 'diplomacy', 'naval', 'documentary'],
  },
  {
    voiceName: 'Umbriel',
    gender: 'male',
    ageGroup: 'adult',
    pitch: 'medium_low',
    tone: 'Easy-going',
    roughness: 'smooth',
    energy: 'soothing_calm',
    accentAffinity:
      'Quiet, understated mid-Atlantic or guarded Cold War intelligence officer cadence; delivers covert facts with ice-cool restraint.',
    description:
      'Low-key, velvety, unruffled baritone built for covert spies, cipher interceptors, and late-night Cold War intelligence reports.',
    bestFor: 'Covert spies, intelligence operatives, Cold War suspense',
    recommendedRoles: ['spy', 'codebreaker', 'intelligence_officer'],
    themes: ['espionage', 'cold_war', 'ww1', 'ww2', 'mystery'],
  },
  {
    voiceName: 'Algieba',
    gender: 'male',
    ageGroup: 'mature_elder',
    pitch: 'medium_low',
    tone: 'Smooth',
    roughness: 'smooth',
    energy: 'soothing_calm',
    accentAffinity:
      'Cultured mid-Atlantic or refined European diplomatic RP; ideal for foreign ministers, treaty negotiators, and aristocratic envoys.',
    description:
      'Silky, polished, measured baritone with refined control and diplomatic poise. The signature choice for `diplomat` envoys and high-level treaty negotiations.',
    bestFor: 'Diplomats, foreign ministers, treaty negotiations, aristocratic envoys',
    recommendedRoles: ['diplomat', 'ambassador', 'statesman'],
    themes: ['diplomacy', 'geopolitics', 'ww1', 'cold_war', 'treaty'],
  },
  {
    voiceName: 'Despina',
    gender: 'female',
    ageGroup: 'adult',
    pitch: 'medium',
    tone: 'Smooth',
    roughness: 'smooth',
    energy: 'soothing_calm',
    accentAffinity:
      'Poised royal British RP or stately European court cadence; excels at reigning queens, high-stakes ambassadors, and ceremonial declarations.',
    description:
      'Graceful, liquid-smooth mezzo voice combining sovereign poise with steely resolve. The signature choice for reigning queens and formal diplomatic envoys.',
    bestFor: 'Reigning queens, ambassadors, royal court decrees',
    recommendedRoles: ['queen', 'ambassador', 'empress'],
    themes: ['royal', 'medieval', 'diplomacy', 'ancient', 'empire'],
  },
  {
    voiceName: 'Erinome',
    gender: 'female',
    ageGroup: 'adult',
    pitch: 'medium',
    tone: 'Clear',
    roughness: 'crystalline',
    energy: 'steady_measured',
    accentAffinity:
      'Articulate standard American or Oxbridge academic British; tailored for archival historians, Bletchley Park codebreakers, and infographic breakdowns.',
    description:
      'Pristine, poised, highly intelligible voice with scholarly precision. Ideal for `historian`, `codebreaker`, and complex numerical/infographic explanations.',
    bestFor: 'Academic historians, codebreakers, infographic & statistical narration',
    recommendedRoles: ['historian', 'codebreaker', 'analyst'],
    themes: ['documentary', 'infographic', 'ww2', 'cold_war', 'geopolitics'],
  },
  {
    voiceName: 'Algenib',
    gender: 'male',
    ageGroup: 'mature_elder',
    pitch: 'low',
    tone: 'Gravelly',
    roughness: 'gravelly',
    energy: 'bold_theatrical',
    accentAffinity:
      'Gruff battle-hardened drill sergeant, salty sea-dog captain, or rugged frontier commander.',
    description:
      'Deep, gravelly, battle-worn bass-baritone loaded with grit and authority. Built for veteran sergeants, trench veterans, and rugged commanders.',
    bestFor: 'Veteran sergeants, grizzled soldiers, rugged sea captains',
    recommendedRoles: ['sergeant', 'soldier', 'pirate_captain'],
    themes: ['ww1', 'ww2', 'combat', 'naval', 'medieval'],
  },
  {
    voiceName: 'Rasalgethi',
    gender: 'male',
    ageGroup: 'mature_elder',
    pitch: 'medium',
    tone: 'Informative',
    roughness: 'husky_textured',
    energy: 'steady_measured',
    accentAffinity:
      'Oratorical British parliamentary cadence or classical Greco-Roman scholar; suits prime ministers, wartime speeches, and ancient philosophers.',
    description:
      'Textured, scholarly, oratorical voice with commanding cadence and historical weight. Great for `prime_minister` wartime addresses and classical `scholar` chronicles.',
    bestFor: 'Prime ministers, wartime parliament speeches, ancient/classical scholars',
    recommendedRoles: ['prime_minister', 'scholar', 'chronicler', 'philosopher'],
    themes: ['ww2', 'ww1', 'ancient', 'diplomacy', 'documentary'],
  },
  {
    voiceName: 'Laomedeia',
    gender: 'female',
    ageGroup: 'young_adult',
    pitch: 'high',
    tone: 'Upbeat',
    roughness: 'crystalline',
    energy: 'upbeat_playful',
    accentAffinity:
      'Sparkling, quick-witted American or bright British; pairs well with rapid historical fun-facts and celebratory post-war cultural vignettes.',
    description:
      'Effervescent, bell-bright, agile voice that keeps momentum high across fast trivia beats and bright cultural transitions.',
    bestFor: 'Fast trivia beats, cultural milestones, celebratory announcements',
    recommendedRoles: ['shorts_host', 'announcer', 'courier'],
    themes: ['shorts', 'culture', 'victory', 'modern'],
  },
  {
    voiceName: 'Achernar',
    gender: 'female',
    ageGroup: 'young_adult',
    pitch: 'medium_high',
    tone: 'Soft',
    roughness: 'breathy',
    energy: 'soothing_calm',
    accentAffinity:
      'Quiet, reflective neutral/transatlantic; fits solemn memorials, wartime letters home, and reflective epilogues.',
    description:
      'Feather-soft, serene, reflective voice suited to solemn historical epilogues, letters from the front, and humanitarian moments.',
    bestFor: 'Solemn epilogues, letters from the front, humanitarian narration',
    recommendedRoles: ['memorial_narrator', 'nurse', 'letter_reader'],
    themes: ['ww1', 'ww2', 'documentary', 'humanitarian'],
  },
  {
    voiceName: 'Alnilam',
    gender: 'male',
    ageGroup: 'adult',
    pitch: 'medium_low',
    tone: 'Firm',
    roughness: 'warm_clear',
    energy: 'steady_measured',
    accentAffinity:
      'Crisp, decisive American or Allied military command cadence; projects tactical certainty for generals and field commanders.',
    description:
      'Solid, upright, commanding baritone with disciplined military cadence. The signature choice for `american_general` and decisive battlefield `commander` roles.',
    bestFor: 'American generals, field commanders, tactical map briefings',
    recommendedRoles: ['american_general', 'commander', 'officer'],
    themes: ['ww1', 'ww2', 'military', 'geopolitics', 'strategy'],
  },
  {
    voiceName: 'Schedar',
    gender: 'male',
    ageGroup: 'adult',
    pitch: 'medium',
    tone: 'Even',
    roughness: 'warm_clear',
    energy: 'steady_measured',
    accentAffinity:
      'Balanced, authoritative documentary American or classic BBC/History Channel explainer style; crisp, steady, and effortlessly clear.',
    description:
      'Balanced, even-keeled, authoritative baritone with natural pacing and zero strain. Animated History Studio’s default `history_narrator` voice.',
    bestFor: 'Default historical narrator, geopolitical explainers, map walkthroughs',
    recommendedRoles: ['history_narrator', 'narrator', 'documentary_narrator'],
    themes: ['shorts', 'documentary', 'geopolitics', 'ww1', 'ww2', 'cold_war', 'ancient'],
  },
  {
    voiceName: 'Gacrux',
    gender: 'female',
    ageGroup: 'mature_elder',
    pitch: 'medium_low',
    tone: 'Mature',
    roughness: 'husky_textured',
    energy: 'steady_measured',
    accentAffinity:
      'Rich theatrical British RP, ancient Mediterranean oracle, or stately elder stateswoman.',
    description:
      'Deep, resonant, dignified alto with seasoned gravitas and ancient authority. Ideal for ancient pharaohs, empresses, and mythic/classical historical narration.',
    bestFor: 'Ancient pharaohs, elder stateswomen, classical antiquity narration',
    recommendedRoles: ['pharaoh', 'empress', 'elder_stateswoman'],
    themes: ['ancient', 'empire', 'royal', 'documentary'],
  },
  {
    voiceName: 'Pulcherrima',
    gender: 'female',
    ageGroup: 'adult',
    pitch: 'medium_high',
    tone: 'Forward',
    roughness: 'warm_clear',
    energy: 'bold_theatrical',
    accentAffinity:
      'Fiery revolutionary orator, impassioned street-corner agitator, or bold theatrical proclamation.',
    description:
      'Projecting, stage-forward, fiery dramatic voice with sharp rhetorical punch. Built for `revolutionary` leaders and dramatic political turning points.',
    bestFor: 'Revolutionaries, impassioned speeches, dramatic turning points',
    recommendedRoles: ['revolutionary', 'orator', 'rebel'],
    themes: ['revolution', 'geopolitics', 'modern', 'shorts'],
  },
  {
    voiceName: 'Achird',
    gender: 'male',
    ageGroup: 'young_adult',
    pitch: 'medium',
    tone: 'Friendly',
    roughness: 'warm_clear',
    energy: 'breezy_natural',
    accentAffinity:
      'Approachable conversational American or clear modern explainer style; great for relatable Shorts side-comments and everyday citizens.',
    description:
      'Open, approachable, conversational tenor-baritone ideal for relatable historical framing, everyday citizens, and brisk explainer dialogue.',
    bestFor: 'Relatable Shorts framing, everyday historical citizens, conversational explainers',
    recommendedRoles: ['citizen', 'shorts_narrator', 'soldier'],
    themes: ['shorts', 'modern', 'documentary'],
  },
  {
    voiceName: 'Zubenelgenubi',
    gender: 'male',
    ageGroup: 'young_adult',
    pitch: 'medium_low',
    tone: 'Casual',
    roughness: 'husky_textured',
    energy: 'breezy_natural',
    accentAffinity:
      'Gritty modern/independent American or rough-around-the-edges partisan fighter.',
    description:
      'Relaxed yet gritty, street-level voice with textured realism. Great for guerrilla `rebel` fighters, frontier scouts, and informal Shorts commentary.',
    bestFor: 'Rebels, partisan fighters, frontier scouts, informal Shorts commentary',
    recommendedRoles: ['rebel', 'partisan', 'scout'],
    themes: ['revolution', 'ww2', 'cold_war', 'shorts'],
  },
  {
    voiceName: 'Vindemiatrix',
    gender: 'female',
    ageGroup: 'mature_elder',
    pitch: 'medium_low',
    tone: 'Gentle',
    roughness: 'smooth',
    energy: 'soothing_calm',
    accentAffinity:
      'Warm, reflective elder witness or poised museum archivist cadence.',
    description:
      'Velvety, tender, deeply grounded voice suited to retrospective survivor testimony, museum archive intros, and poignant historical closures.',
    bestFor: 'Retrospective witnesses, poignant historical closures, archival testimony',
    recommendedRoles: ['witness', 'archivist', 'elder_stateswoman'],
    themes: ['documentary', 'ww2', 'ww1', 'humanitarian'],
  },
  {
    voiceName: 'Sadachbia',
    gender: 'male',
    ageGroup: 'adult',
    pitch: 'medium_high',
    tone: 'Lively',
    roughness: 'warm_clear',
    energy: 'bold_theatrical',
    accentAffinity:
      'Classic 1940s mid-Atlantic Movietone newsreel announcer! Booming, clipped, urgent wartime radio broadcast cadence.',
    description:
      'Exuberant, projecting, rapid-fire mid-Atlantic broadcaster voice. The unmistakable signature for `newsreel_announcer` wartime dispatches and breaking headlines.',
    bestFor: '1940s newsreel announcers, urgent wartime radio bulletins, bold intros',
    recommendedRoles: ['newsreel_announcer', 'broadcaster', 'herald'],
    themes: ['ww2', 'ww1', 'aviation', 'shorts', 'newsreel'],
  },
  {
    voiceName: 'Sadaltager',
    gender: 'male',
    ageGroup: 'mature_elder',
    pitch: 'medium_low',
    tone: 'Knowledgeable',
    roughness: 'warm_clear',
    energy: 'steady_measured',
    accentAffinity:
      'Regal British RP, imperial Roman senator, or towering head-of-state baritone; commands immediate authority.',
    description:
      'Noble, authoritative, warmly resonant baritone blending imperial dignity with strategic command. Built for `emperor`, `king`, `admiral`, and `president`.',
    bestFor: 'Emperors, kings, naval admirals, heads of state',
    recommendedRoles: ['emperor', 'king', 'admiral', 'president'],
    themes: ['ancient', 'medieval', 'royal', 'naval', 'empire', 'ww2'],
  },
  {
    voiceName: 'Sulafat',
    gender: 'female',
    ageGroup: 'adult',
    pitch: 'medium',
    tone: 'Warm',
    roughness: 'warm_clear',
    energy: 'soothing_calm',
    accentAffinity:
      'Warm, empathetic documentary American or clear British broadcast style; balances human emotion with historical clarity.',
    description:
      'Rich, golden, engaging mezzo-soprano ideal for human-interest documentary threads, diplomatic letters, and resonant historical storytelling.',
    bestFor: 'Human-centered documentary threads, diplomatic letters, warm narration',
    recommendedRoles: ['documentary_narrator', 'historian', 'diplomat'],
    themes: ['documentary', 'diplomacy', 'ww1', 'ww2', 'culture'],
  },
] as const;

type RawPresetDef = {
  readonly voice: string;
  readonly style: string;
  readonly description: string;
  readonly themes: readonly string[];
};

const RAW_CHARACTER_VOICE_PRESETS: Record<string, RawPresetDef> = {
  history_narrator: {
    voice: 'Schedar',
    style:
      'Crisp, authoritative, engaging historical documentary narrator with clear pacing and dramatic control',
    description:
      'Default master narrator for Animated History Studio scenes; balances map clarity with gripping historical momentum.',
    themes: ['shorts', 'documentary', 'geopolitics', 'ww1', 'ww2', 'cold_war', 'ancient'],
  },
  shorts_narrator: {
    voice: 'Fenrir',
    style:
      'Fast-paced, energetic, punchy YouTube Shorts history explainer with sharp comedic and dramatic timing',
    description:
      'High-retention vertical 9:16 Shorts narrator ideal for 2-second hooks, rapid map cuts, and OverSimplified-style escalation.',
    themes: ['shorts', 'ww1', 'ww2', 'aviation', 'medieval', 'geopolitics'],
  },
  documentary_narrator: {
    voice: 'Charon',
    style:
      'Deep, resonant, unhurried documentary narrator with gravitas, authority, and sober historical weight',
    description:
      'Classic deep-baritone documentary voice for solemn turning points, treaties, and strategic assessments.',
    themes: ['documentary', 'ww1', 'ww2', 'cold_war', 'ancient', 'geopolitics'],
  },
  narrator: {
    voice: 'Schedar',
    style:
      'Crisp, authoritative, engaging historical documentary narrator with clear pacing and dramatic control',
    description:
      'Compatibility alias for `history_narrator`; routes default narration to Schedar.',
    themes: ['shorts', 'documentary', 'geopolitics', 'ww1', 'ww2'],
  },
  british_officer: {
    voice: 'Iapetus',
    style:
      'Crisp, composed British RP war-room intelligence officer delivering urgent decoded dispatches with stiff upper-lip restraint',
    description:
      'Matches the British Room 40 / war-room officer (`zimmermannTelegram`); ideal for London intelligence briefings.',
    themes: ['ww1', 'ww2', 'diplomacy', 'espionage', 'naval'],
  },
  american_general: {
    voice: 'Alnilam',
    style:
      'Firm, decisive, commanding American general issuing strategic directives with steady baritone conviction',
    description:
      'Senior U.S. military commander for border expeditions, European theater mobilization, and Pacific strategy.',
    themes: ['ww1', 'ww2', 'military', 'geopolitics', 'strategy'],
  },
  diplomat: {
    voice: 'Algieba',
    style:
      'Smooth, cultured, calculating foreign-ministry diplomat weighing alliances and secret proposals',
    description:
      'Foreign minister or ambassador drafting cables, secret offers, and peace treaties.',
    themes: ['diplomacy', 'geopolitics', 'ww1', 'cold_war', 'treaty'],
  },
  soldier: {
    voice: 'Orus',
    style:
      'Grounded, earnest frontline infantry soldier speaking with gritty realism and quiet resolve',
    description:
      'Matches the `soldier` rig across trenches, barracks, and field camps.',
    themes: ['ww1', 'ww2', 'infantry', 'combat', 'military'],
  },
  spy: {
    voice: 'Umbriel',
    style:
      'Hushed, guarded, ice-cool intelligence operative whispering intercepted ciphers and covert secrets',
    description:
      'Covert agent, cipher courier, or Cold War intelligence handler.',
    themes: ['espionage', 'cold_war', 'ww1', 'ww2', 'diplomacy'],
  },
  newsreel_announcer: {
    voice: 'Sadachbia',
    style:
      'Punchy, booming 1940s mid-Atlantic newsreel announcer delivering urgent wartime headlines at brisk tempo',
    description:
      'Classic Movietone/radio bulletin voice for `"WAR!"` declarations and breaking battlefield updates.',
    themes: ['ww1', 'ww2', 'aviation', 'newsreel', 'shorts'],
  },
  emperor: {
    voice: 'Sadaltager',
    style:
      'Commanding, imperial, towering sovereign speaking with grand dynastic authority and gravitas',
    description:
      'Roman Caesar, Byzantine autocrat, or continental emperor issuing imperial edicts.',
    themes: ['ancient', 'empire', 'royal', 'medieval'],
  },
  revolutionary: {
    voice: 'Pulcherrima',
    style:
      'Fiery, impassioned, theatrical revolutionary orator rallying crowds with urgent conviction',
    description:
      'Political firebrand leading uprisings, independence movements, or street protests.',
    themes: ['revolution', 'geopolitics', 'modern', 'shorts'],
  },
  historian: {
    voice: 'Erinome',
    style:
      'Articulate, analytical, clear archival historian unpacking troop numbers, maps, and cause-and-effect',
    description:
      'Ideal for white-backdrop troop infographics (e.g. 28,000 vs 40,000) and analytical breakdowns.',
    themes: ['documentary', 'infographic', 'geopolitics', 'ww2', 'cold_war'],
  },
  commander: {
    voice: 'Alnilam',
    style:
      'Resolute, tactical battlefield commander giving sharp operational orders over map tables',
    description:
      'Frontline corps or theater commander directing offensives and airlift routes.',
    themes: ['ww1', 'ww2', 'military', 'strategy', 'aviation'],
  },
  pilot: {
    voice: 'Fenrir',
    style:
      'Sharp, high-adrenaline bomber/fighter pilot calling flight headings over radial engine noise',
    description:
      'Allied or Axis aircrew flying supply corridors (`warsawAirlift1944`) and air raids.',
    themes: ['aviation', 'ww2', 'airlift', 'shorts'],
  },
  admiral: {
    voice: 'Sadaltager',
    style:
      'Authoritative, steady naval fleet admiral commanding Atlantic convoys and blockades',
    description:
      'Senior naval strategist overseeing battleships, U-boats, and amphibious landings.',
    themes: ['naval', 'ww1', 'ww2', 'empire', 'strategy'],
  },
  war_correspondent: {
    voice: 'Kore',
    style:
      'Crisp, urgent frontline war correspondent filing live radio dispatches under pressure',
    description:
      'Journalist reporting from London, Warsaw, Normandy, or Pacific forward airfields.',
    themes: ['ww2', 'ww1', 'cold_war', 'shorts', 'documentary'],
  },
  king: {
    voice: 'Sadaltager',
    style:
      'Regal, noble, steady medieval or constitutional monarch addressing subjects and knights',
    description:
      'Sovereign ruler presiding over feudal campaigns, charters, and wartime broadcasts.',
    themes: ['medieval', 'royal', 'ww1', 'ww2', 'ancient'],
  },
  queen: {
    voice: 'Despina',
    style:
      'Poised, sovereign, dignified reigning queen delivering royal decrees with steel and grace',
    description:
      'Reigning monarch shaping diplomacy, exploration charters, and wartime morale.',
    themes: ['royal', 'medieval', 'diplomacy', 'empire'],
  },
  prime_minister: {
    voice: 'Rasalgethi',
    style:
      'Rousing, gravelly-textured parliamentary prime minister delivering defiant wartime oratory',
    description:
      'Wartime British/Commonwealth leader rallying parliament and Allied coalitions.',
    themes: ['ww2', 'ww1', 'diplomacy', 'geopolitics', 'documentary'],
  },
  senator: {
    voice: 'Orus',
    style:
      'Measured, persuasive legislative senator debating war resolutions and foreign treaties',
    description:
      'Congressional or Roman senator arguing policy on the legislative floor.',
    themes: ['geopolitics', 'ww1', 'ancient', 'diplomacy'],
  },
  scholar: {
    voice: 'Rasalgethi',
    style:
      'Inquisitive, learned classical scholar and chronicler recounting ancient manuscripts and maps',
    description:
      'Ancient philosopher, medieval monk-chronicler, or Renaissance cartographer.',
    themes: ['ancient', 'medieval', 'renaissance', 'documentary'],
  },
  explorer: {
    voice: 'Autonoe',
    style:
      'Spirited, observant age-of-discovery explorer recounting uncharted seas and distant coasts',
    description:
      'Expedition leader charting new continents, passes, and trade corridors.',
    themes: ['exploration', 'naval', 'renaissance', 'shorts'],
  },
  navigator: {
    voice: 'Callirrhoe',
    style:
      'Steady, clear maritime navigator reading compass bearings, trade winds, and sea charts',
    description:
      'Ship pilot or air-route navigator plotting long-range courses across oceans.',
    themes: ['naval', 'exploration', 'aviation', 'map'],
  },
  rebel: {
    voice: 'Zubenelgenubi',
    style:
      'Gritty, defiant resistance fighter or partisan speaking with raw urgency from behind enemy lines',
    description:
      'Underground resistance fighter, partisan courier, or insurgent leader.',
    themes: ['ww2', 'revolution', 'cold_war', 'shorts'],
  },
  herald: {
    voice: 'Puck',
    style:
      'Projecting, theatrical medieval royal herald proclaiming decrees across crowded town squares',
    description:
      'Ancient or medieval messenger announcing treaties, battles, and royal summons.',
    themes: ['medieval', 'ancient', 'royal', 'shorts'],
  },
  sergeant: {
    voice: 'Algenib',
    style:
      'Gruff, gravelly veteran drill sergeant barking orders to recruits in muddy trenches and barracks',
    description:
      'No-nonsense NCO whipping infantry squads into shape before deployment.',
    themes: ['ww1', 'ww2', 'combat', 'infantry'],
  },
  general: {
    voice: 'Charon',
    style:
      'Deep, stoic theater general analyzing encirclements, logistics, and casualty ratios',
    description:
      'Senior strategic commander overseeing continental fronts.',
    themes: ['ww1', 'ww2', 'strategy', 'documentary'],
  },
  knight: {
    voice: 'Fenrir',
    style:
      'Bold, chivalrous medieval knight rallying men-at-arms before a siege or field battle',
    description:
      'Armored medieval cavalryman or crusader commander.',
    themes: ['medieval', 'combat', 'royal'],
  },
  president: {
    voice: 'Sadaltager',
    style:
      'Grave, measured, presidential head-of-state addressing the nation during a global crisis',
    description:
      'Wartime or Cold War president asking Congress for a declaration of war or treaty.',
    themes: ['ww1', 'ww2', 'cold_war', 'geopolitics', 'diplomacy'],
  },
  chancellor: {
    voice: 'Enceladus',
    style:
      'Calculating, low, cold realpolitik chancellor weighing secret cables and continental gambits',
    description:
      'Continental foreign chancellor orchestrating secret pacts and diplomatic gambits.',
    themes: ['ww1', 'ww2', 'geopolitics', 'diplomacy', 'espionage'],
  },
  codebreaker: {
    voice: 'Erinome',
    style:
      'Focused, sharp cryptanalyst excited by cracking an intercepted diplomatic or naval cipher',
    description:
      'Room 40 or Bletchley Park cryptographer decoding enemy transmissions.',
    themes: ['ww1', 'ww2', 'espionage', 'communications'],
  },
  ambassador: {
    voice: 'Despina',
    style:
      'Poised, formal embassy envoy delivering ultimatums and peace terms with measured elegance',
    description:
      'High-ranking diplomatic representative at wartime conferences.',
    themes: ['diplomacy', 'geopolitics', 'treaty', 'cold_war'],
  },
  pharaoh: {
    voice: 'Gacrux',
    style:
      'Resonant, timeless ancient ruler speaking with ceremonial majesty and monumental calm',
    description:
      'Ancient Egyptian, Mesopotamian, or classical Mediterranean monarch.',
    themes: ['ancient', 'empire', 'royal'],
  },
};

const VOICE_MAP: Record<string, VoiceCatalogEntry> = Object.fromEntries(
  VOICE_CATALOG.map((v) => [v.voiceName, v])
);

export const CHARACTER_VOICE_PRESETS: Record<string, CharacterVoicePresetCatalogEntry> =
  Object.fromEntries(
    Object.entries(RAW_CHARACTER_VOICE_PRESETS).map(([character, preset]) => {
      const baseVoice = VOICE_MAP[preset.voice] ?? VOICE_MAP['Schedar'];
      const entry: CharacterVoicePresetCatalogEntry = {
        character,
        voice: preset.voice,
        gender: baseVoice.gender,
        ageGroup: baseVoice.ageGroup,
        pitch: baseVoice.pitch,
        roughness: baseVoice.roughness,
        accentAffinity: baseVoice.accentAffinity,
        style: preset.style,
        description: preset.description,
        themes: preset.themes,
      };
      return [character, entry];
    })
  );

export const CHARACTER_VOICE_PRESET_CATALOG: readonly CharacterVoicePresetCatalogEntry[] =
  Object.values(CHARACTER_VOICE_PRESETS);

export interface VoiceCatalogFilterOptions {
  gender?: VoiceGender | string;
  age?: VoiceAgeGroup | string;
  pitch?: VoicePitch | string;
  roughness?: VoiceRoughness | string;
  energy?: VoiceEnergy | string;
  accent?: string;
  theme?: string;
  character?: string;
  search?: string;
}

export function filterVoiceCatalog(opts: VoiceCatalogFilterOptions = {}): {
  voices: VoiceCatalogEntry[];
  characterPresets: CharacterVoicePresetCatalogEntry[];
} {
  const genderFilter = opts.gender ? String(opts.gender).trim().toLowerCase() : '';
  const ageFilter = opts.age ? String(opts.age).trim().toLowerCase() : '';
  const pitchFilter = opts.pitch ? String(opts.pitch).trim().toLowerCase() : '';
  const roughnessFilter = opts.roughness
    ? String(opts.roughness).trim().toLowerCase()
    : '';
  const energyFilter = opts.energy ? String(opts.energy).trim().toLowerCase() : '';
  const accentFilter = opts.accent ? String(opts.accent).trim().toLowerCase() : '';
  const themeFilter = opts.theme ? String(opts.theme).trim().toLowerCase() : '';
  const charFilter = opts.character
    ? String(opts.character).trim().toLowerCase()
    : '';
  const searchFilter = opts.search ? String(opts.search).trim().toLowerCase() : '';

  const voices = VOICE_CATALOG.filter((v) => {
    if (genderFilter && v.gender.toLowerCase() !== genderFilter) return false;
    if (ageFilter && !v.ageGroup.toLowerCase().includes(ageFilter)) return false;
    if (pitchFilter && !v.pitch.toLowerCase().includes(pitchFilter)) return false;
    if (roughnessFilter && !v.roughness.toLowerCase().includes(roughnessFilter))
      return false;
    if (energyFilter && !v.energy.toLowerCase().includes(energyFilter)) return false;
    if (accentFilter && !v.accentAffinity.toLowerCase().includes(accentFilter))
      return false;
    if (themeFilter && !v.themes.some((t) => t.toLowerCase().includes(themeFilter)))
      return false;
    if (
      charFilter &&
      !v.recommendedRoles.some((r) => r.toLowerCase().includes(charFilter)) &&
      CHARACTER_VOICE_PRESETS[charFilter]?.voice !== v.voiceName
    ) {
      return false;
    }
    if (searchFilter) {
      const haystack = [
        v.voiceName,
        v.gender,
        v.ageGroup,
        v.pitch,
        v.tone,
        v.roughness,
        v.energy,
        v.accentAffinity,
        v.description,
        v.bestFor,
        v.recommendedRoles.join(' '),
        v.themes.join(' '),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(searchFilter)) return false;
    }
    return true;
  });

  const characterPresets = CHARACTER_VOICE_PRESET_CATALOG.filter((p) => {
    if (genderFilter && p.gender.toLowerCase() !== genderFilter) return false;
    if (ageFilter && !p.ageGroup.toLowerCase().includes(ageFilter)) return false;
    if (pitchFilter && !p.pitch.toLowerCase().includes(pitchFilter)) return false;
    if (roughnessFilter && !p.roughness.toLowerCase().includes(roughnessFilter))
      return false;
    if (accentFilter && !p.accentAffinity.toLowerCase().includes(accentFilter))
      return false;
    if (themeFilter && !p.themes.some((t) => t.toLowerCase().includes(themeFilter)))
      return false;
    if (charFilter && !p.character.toLowerCase().includes(charFilter)) return false;
    if (searchFilter) {
      const haystack = [
        p.character,
        p.voice,
        p.gender,
        p.ageGroup,
        p.roughness,
        p.accentAffinity,
        p.style,
        p.description,
        p.themes.join(' '),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(searchFilter)) return false;
    }
    return true;
  });

  return { voices, characterPresets };
}

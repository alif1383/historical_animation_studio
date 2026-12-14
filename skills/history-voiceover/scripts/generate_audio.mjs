#!/usr/bin/env node
/**
 * generate_audio.mjs — Zero-dependency Node/agy-node Audio & Google AI Studio
 * Gemini TTS Voiceover CLI for Animated History Studio.
 *
 * Works on any machine with only Antigravity (`agy-node`) installed — zero Python
 * or npm packages required!
 *
 * Subcommands:
 *   tts          "<text>" --name <clip-name> [--voice <voice>] [--character <kind>] [--style "<style>"] [--model <model>] [--start-time 0] [--output ...]
 *   dialogue     "<Speaker1: text | Speaker2: text>" --speakers "Speaker1:Iapetus,Speaker2:Alnilam" --name <clip-name> [--style "..."] [--model <model>]
 *   voice-design "<persona prompt>" --name <voice-alias> [--character <kind>] [--output <sample.wav>]
 *   voices       [--character <kind>] [--search <query>] [--json]
 *   set-key      <GEMINI_API_KEY>
 *   check-key    [--json]
 *   sfx          <preset> --name <clip-name> [--duration 0.5] [--freq 440] [--freq-end ...]
 *   tone         <preset> (alias for sfx)
 *   info         <file> [--name <id>] [--start-time 0]
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const SAMPLE_RATE = 44100;
export const GEMINI_TTS_SAMPLE_RATE = 24000;
export const DEFAULT_GEMINI_TTS_MODEL = 'gemini-3.8-flash-tts';
export const FALLBACK_GEMINI_TTS_MODELS = [
  'gemini-3.8-flash-tts',
  'gemini-3.8-flash-lite-tts',
  'gemini-2.5-flash-preview-tts',
];

/**
 * All 30 official Google AI Studio Gemini TTS Prebuilt Voices and their full vocal classification
 * (gender, ageGroup, pitch, tone, roughness, energy, accentAffinity, description, bestFor, recommendedRoles, themes).
 */
export const GEMINI_PREBUILT_VOICES = {
  Zephyr: {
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
  Puck: {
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
  Charon: {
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
  Kore: {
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
  Fenrir: {
    gender: 'male',
    ageGroup: 'young_adult',
    pitch: 'medium',
    tone: 'Excitable',
    roughness: 'warm_clear',
    energy: 'bold_theatrical',
    accentAffinity:
      'Punchy, high-energy American or chivalrous British; shines in OverSimplified/MapLore Shorts hooks, fighter-pilot radio calls, and cavalry charges.',
    description:
      "Vigorous, enthusiastic, brassy baritone-tenor with urgent conviction and dynamic punch. Our premier voice for `shorts_narrator`, `pilot`, and battlefield turning points.",
    bestFor: 'High-energy Shorts narration, bomber/fighter pilots, medieval knights, battle hooks',
    recommendedRoles: ['shorts_narrator', 'pilot', 'knight', 'commander'],
    themes: ['shorts', 'aviation', 'ww2', 'ww1', 'medieval', 'battle'],
  },
  Leda: {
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
  Orus: {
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
  Aoede: {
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
  Callirrhoe: {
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
  Autonoe: {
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
  Enceladus: {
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
  Iapetus: {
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
  Umbriel: {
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
  Algieba: {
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
  Despina: {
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
  Erinome: {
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
  Algenib: {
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
  Rasalgethi: {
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
  Laomedeia: {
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
  Achernar: {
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
  Alnilam: {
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
  Schedar: {
    gender: 'male',
    ageGroup: 'adult',
    pitch: 'medium',
    tone: 'Even',
    roughness: 'warm_clear',
    energy: 'steady_measured',
    accentAffinity:
      'Balanced, authoritative documentary American or classic BBC/History Channel explainer style; crisp, steady, and effortlessly clear.',
    description:
      "Balanced, even-keeled, authoritative baritone with natural pacing and zero strain. Animated History Studio's default `history_narrator` voice.",
    bestFor: 'Default historical narrator, geopolitical explainers, map walkthroughs',
    recommendedRoles: ['history_narrator', 'narrator', 'documentary_narrator'],
    themes: ['shorts', 'documentary', 'geopolitics', 'ww1', 'ww2', 'cold_war', 'ancient'],
  },
  Gacrux: {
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
  Pulcherrima: {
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
  Achird: {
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
  Zubenelgenubi: {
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
  Vindemiatrix: {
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
  Sadachbia: {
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
  Sadaltager: {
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
  Sulafat: {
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
};

export const VOICE_CATALOG = Object.entries(GEMINI_PREBUILT_VOICES).map(([voiceName, meta]) => ({
  voiceName,
  ...meta,
}));

/**
 * Curated mapping of 34 Historical Studio `--character <kind>` presets
 * to Google AI Studio Gemini TTS prebuilt voices, vocal classification, and default `speech_metadata.style` directions.
 */
const RAW_CHARACTER_VOICE_PRESETS = {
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

export const CHARACTER_VOICE_PRESETS = Object.fromEntries(
  Object.entries(RAW_CHARACTER_VOICE_PRESETS).map(([character, preset]) => {
    const baseVoice = GEMINI_PREBUILT_VOICES[preset.voice] || GEMINI_PREBUILT_VOICES.Schedar;
    return [
      character,
      {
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
      },
    ];
  })
);

export const CHARACTER_VOICE_PRESET_CATALOG = Object.values(CHARACTER_VOICE_PRESETS);

/**
 * Filters `VOICE_CATALOG` and `CHARACTER_VOICE_PRESET_CATALOG` by any combination of
 * `gender`, `age`, `pitch`, `roughness`, `energy`, `accent`, `theme`, `character`, or `search`.
 */
export function filterVoiceCatalog(opts = {}) {
  const genderFilter = opts.gender ? String(opts.gender).trim().toLowerCase() : '';
  const ageFilter = opts.age ? String(opts.age).trim().toLowerCase() : '';
  const pitchFilter = opts.pitch ? String(opts.pitch).trim().toLowerCase() : '';
  const roughnessFilter = opts.roughness ? String(opts.roughness).trim().toLowerCase() : '';
  const energyFilter = opts.energy ? String(opts.energy).trim().toLowerCase() : '';
  const accentFilter = opts.accent ? String(opts.accent).trim().toLowerCase() : '';
  const themeFilter = opts.theme ? String(opts.theme).trim().toLowerCase() : '';
  const charFilter = opts.character ? String(opts.character).trim().toLowerCase() : '';
  const searchFilter = opts.search ? String(opts.search).trim().toLowerCase() : '';

  const voices = VOICE_CATALOG.filter((v) => {
    if (genderFilter && v.gender.toLowerCase() !== genderFilter) return false;
    if (ageFilter && !v.ageGroup.toLowerCase().includes(ageFilter)) return false;
    if (pitchFilter && !v.pitch.toLowerCase().includes(pitchFilter)) return false;
    if (roughnessFilter && !v.roughness.toLowerCase().includes(roughnessFilter)) return false;
    if (energyFilter && !v.energy.toLowerCase().includes(energyFilter)) return false;
    if (accentFilter && !v.accentAffinity.toLowerCase().includes(accentFilter)) return false;
    if (
      themeFilter &&
      !v.themes.some((t) => t.toLowerCase().includes(themeFilter))
    ) {
      return false;
    }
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
    if (roughnessFilter && !p.roughness.toLowerCase().includes(roughnessFilter)) return false;
    if (accentFilter && !p.accentAffinity.toLowerCase().includes(accentFilter)) return false;
    if (
      themeFilter &&
      !p.themes.some((t) => t.toLowerCase().includes(themeFilter))
    ) {
      return false;
    }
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

/**
 * Legacy & shorthand voice aliases mapped to Gemini TTS prebuilt voice names.
 */
export const VOICE_SHORTCUT_ALIASES = {
  ana: 'Leda',
  aria: 'Aoede',
  guy: 'Puck',
  sonia: 'Sulafat',
  davis: 'Schedar',
  en_us_ananeural: 'Leda',
  'en-us-ananeural': 'Leda',
  'en-us-arianeural': 'Aoede',
  'en-us-guyneural': 'Puck',
  'en-gb-sonianeural': 'Sulafat',
};

// ---------------------------------------------------------------------------
// Config & API Key Management (`~/.gemini/config/animated_history_studio/config.json`)
// with fallback read from `~/.gemini/config/animated_picture_book_studio/config.json`
// ---------------------------------------------------------------------------

export function getPluginConfigDir(overrideDir = null) {
  if (overrideDir) return path.resolve(overrideDir);
  if (process.env.HISTORY_STUDIO_CONFIG_DIR) {
    return path.resolve(process.env.HISTORY_STUDIO_CONFIG_DIR);
  }
  return path.join(os.homedir(), '.gemini', 'config', 'animated_history_studio');
}

export function getPluginConfigFilePath(overrideDir = null) {
  return path.join(getPluginConfigDir(overrideDir), 'config.json');
}

export function getLegacyPictureBookConfigFilePath() {
  return path.join(os.homedir(), '.gemini', 'config', 'animated_picture_book_studio', 'config.json');
}

function safeReadJsonFile(filePath) {
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

export function readPluginConfig(overrideDir = null) {
  const cfgPath = getPluginConfigFilePath(overrideDir);
  const historyCfg = safeReadJsonFile(cfgPath);
  if (historyCfg) return historyCfg;

  // Fall back to picture-book studio config if history config doesn't exist yet
  if (!overrideDir && !process.env.HISTORY_STUDIO_CONFIG_DIR) {
    const legacyCfg = safeReadJsonFile(getLegacyPictureBookConfigFilePath());
    if (legacyCfg) return legacyCfg;
  }
  return {};
}

export function writePluginConfig(patch, overrideDir = null) {
  const cfgDir = getPluginConfigDir(overrideDir);
  const cfgPath = getPluginConfigFilePath(overrideDir);
  fs.mkdirSync(cfgDir, { recursive: true });
  const existing = safeReadJsonFile(cfgPath) || {};
  const merged = {
    ...existing,
    ...patch,
    customVoices: {
      ...(existing.customVoices || {}),
      ...(patch.customVoices || {}),
    },
    updatedAt: new Date().toISOString(),
  };
  const tmpPath = `${cfgPath}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(merged, null, 2) + '\n', {
    encoding: 'utf8',
    mode: 0o600,
  });
  try {
    fs.renameSync(tmpPath, cfgPath);
  } catch {
    fs.copyFileSync(tmpPath, cfgPath);
    try {
      fs.unlinkSync(tmpPath);
    } catch {}
  }
  return { configPath: cfgPath, config: merged };
}

function parseDotEnvFile(envFilePath) {
  if (!fs.existsSync(envFilePath)) return {};
  try {
    const raw = fs.readFileSync(envFilePath, 'utf8');
    const out = {};
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      out[key] = val;
    }
    return out;
  } catch {
    return {};
  }
}

export function maskApiKey(key) {
  if (!key || typeof key !== 'string') return '';
  const trimmed = key.trim();
  if (trimmed.length <= 8) return '****';
  return `${trimmed.slice(0, 4)}...${trimmed.slice(-4)}`;
}

/**
 * Resolves the Google AI Studio API key across CLI flags, environment variables,
 * persistent `~/.gemini/config/animated_history_studio/config.json`, fallback
 * `~/.gemini/config/animated_picture_book_studio/config.json`, and `.env` files.
 */
export function resolveGeminiApiKey(opts = {}) {
  if (opts.apiKey && String(opts.apiKey).trim()) {
    const key = String(opts.apiKey).trim();
    return { apiKey: key, source: 'cli_flag', maskedKey: maskApiKey(key) };
  }

  const envVars = ['GEMINI_API_KEY', 'GOOGLE_API_KEY', 'GOOGLE_GENAI_API_KEY'];
  for (const envName of envVars) {
    const val = process.env[envName];
    if (val && val.trim()) {
      const key = val.trim();
      return { apiKey: key, source: `env:${envName}`, maskedKey: maskApiKey(key) };
    }
  }

  const cfgPath = getPluginConfigFilePath(opts.configDir);
  const cfg = safeReadJsonFile(cfgPath);
  if (cfg?.geminiApiKey && String(cfg.geminiApiKey).trim()) {
    const key = String(cfg.geminiApiKey).trim();
    return {
      apiKey: key,
      source: `config:${cfgPath}`,
      maskedKey: maskApiKey(key),
    };
  }

  if (!opts.configDir && !process.env.HISTORY_STUDIO_CONFIG_DIR) {
    const legacyCfgPath = getLegacyPictureBookConfigFilePath();
    const legacyCfg = safeReadJsonFile(legacyCfgPath);
    if (legacyCfg?.geminiApiKey && String(legacyCfg.geminiApiKey).trim()) {
      const key = String(legacyCfg.geminiApiKey).trim();
      return {
        apiKey: key,
        source: `config:${legacyCfgPath}`,
        maskedKey: maskApiKey(key),
      };
    }
  }

  // Check .env files in cwd, engine root, plugin root, or ~/.gemini/.env
  const envCandidates = [
    path.join(process.cwd(), '.env'),
    path.resolve(__dirname, '..', '.env'),
    path.resolve(__dirname, '..', '..', '..', '.env'),
    path.join(os.homedir(), '.gemini', '.env'),
  ];
  for (const envFile of envCandidates) {
    const parsed = parseDotEnvFile(envFile);
    for (const envName of envVars) {
      if (parsed[envName] && parsed[envName].trim()) {
        const key = parsed[envName].trim();
        return {
          apiKey: key,
          source: `dotenv:${envFile}`,
          maskedKey: maskApiKey(key),
        };
      }
    }
  }

  return { apiKey: null, source: null, maskedKey: null };
}

export function resolveVoiceAndStyle({ voice, character, style, configDir = null } = {}) {
  const cfg = readPluginConfig(configDir);
  const customVoices = cfg.customVoices || {};

  let resolvedVoice = 'Schedar';
  let resolvedStyle = '';

  if (character) {
    const charKey = String(character).trim().toLowerCase();
    const preset = CHARACTER_VOICE_PRESETS[charKey];
    if (preset) {
      resolvedVoice = preset.voice;
      resolvedStyle = preset.style;
    }
  }

  if (voice) {
    const rawVoice = String(voice).trim();
    const lowerVoice = rawVoice.toLowerCase();

    if (customVoices[rawVoice]?.voiceId) {
      resolvedVoice = customVoices[rawVoice].voiceId;
      if (!resolvedStyle && customVoices[rawVoice].style) {
        resolvedStyle = customVoices[rawVoice].style;
      }
    } else if (CHARACTER_VOICE_PRESETS[lowerVoice]) {
      resolvedVoice = CHARACTER_VOICE_PRESETS[lowerVoice].voice;
      if (!resolvedStyle) {
        resolvedStyle = CHARACTER_VOICE_PRESETS[lowerVoice].style;
      }
    } else if (VOICE_SHORTCUT_ALIASES[lowerVoice]) {
      resolvedVoice = VOICE_SHORTCUT_ALIASES[lowerVoice];
    } else {
      // Match case-insensitively against the 30 prebuilt voices
      const prebuiltMatch = Object.keys(GEMINI_PREBUILT_VOICES).find(
        (v) => v.toLowerCase() === lowerVoice
      );
      resolvedVoice = prebuiltMatch || rawVoice;
    }
  }

  if (style !== undefined && style !== null && String(style).trim() !== '') {
    resolvedStyle = String(style).trim();
  }

  return { voice: resolvedVoice, style: resolvedStyle };
}

// ---------------------------------------------------------------------------
// Google AI Studio Gemini TTS Payload Builders & WAV/PCM Decoders
// ---------------------------------------------------------------------------

export function isGemini38Model(model = DEFAULT_GEMINI_TTS_MODEL) {
  const m = String(model || '').toLowerCase();
  return m.includes('3.8') || m.includes('3-8');
}

export function isCustomVoiceIdentifier(voiceName = '') {
  const v = String(voiceName || '').trim();
  return v.startsWith('voice_') || v.startsWith('voicekey_');
}

/**
 * Builds the REST JSON request payload for `POST /v1beta/models/{model}:generateContent`
 * supporting both single-speaker and multi-speaker synthesis across Gemini 3.8 TTS
 * (`speech_metadata` + verbatim transcript + `<tags>`) and Gemini 2.5/3.1 Preview TTS.
 */
export function buildGeminiTtsRequest({
  text = '',
  voice = 'Schedar',
  style = '',
  model = DEFAULT_GEMINI_TTS_MODEL,
  languageCode = '',
  turns = null,
  speakers = null,
} = {}) {
  const use38Schema = isGemini38Model(model);

  // Multi-speaker dialogue mode
  if (Array.isArray(turns) && turns.length > 0 && speakers && Object.keys(speakers).length > 0) {
    const speakerVoiceConfigs = Object.entries(speakers).map(([speakerName, rawVoice]) => {
      const resolved = resolveVoiceAndStyle({ voice: rawVoice }).voice;
      return {
        speaker: speakerName,
        voiceConfig: isCustomVoiceIdentifier(resolved)
          ? { voice: resolved }
          : { prebuiltVoiceConfig: { voiceName: resolved } },
      };
    });

    const speechConfig = {
      multiSpeakerVoiceConfig: { speakerVoiceConfigs },
      ...(languageCode ? { languageCode } : {}),
    };

    if (use38Schema) {
      const parts = turns.map((turn) => {
        const turnStyle = turn.style || style || '';
        return {
          text: String(turn.text || '').trim(),
          speech_metadata: {
            speaker: turn.speaker,
            ...(turnStyle ? { style: turnStyle } : {}),
          },
        };
      });
      return {
        contents: [{ parts }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig,
        },
      };
    }

    // Legacy 2.5 / 3.1 multi-speaker transcript format
    const transcriptLines = turns
      .map((t) => `${t.speaker}: ${String(t.text || '').trim()}`)
      .join('\n');
    const promptText = style
      ? `Read the following multi-speaker dialogue in a ${style} style:\n${transcriptLines}`
      : transcriptLines;

    return {
      contents: [{ parts: [{ text: promptText }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig,
      },
    };
  }

  // Single-speaker mode
  const voiceConfig = isCustomVoiceIdentifier(voice)
    ? { voice }
    : { prebuiltVoiceConfig: { voiceName: voice } };

  const speechConfig = {
    voiceConfig,
    ...(languageCode ? { languageCode } : {}),
  };

  if (use38Schema) {
    const part = {
      text: String(text || '').trim(),
      ...(style ? { speech_metadata: { style: String(style).trim() } } : {}),
    };
    return {
      contents: [{ parts: [part] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig,
      },
    };
  }

  // Legacy 2.5 / 3.1 single-speaker prompt format
  const styledText = style
    ? `Say in a ${String(style).trim()} tone: ${String(text || '').trim()}`
    : String(text || '').trim();

  return {
    contents: [{ parts: [{ text: styledText }] }],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig,
    },
  };
}

/**
 * Wraps raw 16-bit signed little-endian PCM bytes in a 44-byte RIFF/WAVE header,
 * or returns the buffer untouched if it already begins with a `'RIFF'` WAV header
 * (as returned by unary `gemini-3.8-flash-tts` responses).
 */
export function decodeGeminiAudioToWavBuffer(
  base64OrBuffer,
  mimeType = 'audio/L16;codec=pcm;rate=24000'
) {
  const rawBuf = Buffer.isBuffer(base64OrBuffer)
    ? base64OrBuffer
    : Buffer.from(String(base64OrBuffer || ''), 'base64');

  if (
    rawBuf.length >= 44 &&
    rawBuf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    rawBuf.subarray(8, 12).toString('ascii') === 'WAVE'
  ) {
    return rawBuf;
  }

  let sampleRate = GEMINI_TTS_SAMPLE_RATE;
  const rateMatch = String(mimeType || '').match(/rate=(\d+)/i);
  if (rateMatch) {
    sampleRate = Number(rateMatch[1]) || GEMINI_TTS_SAMPLE_RATE;
  }

  const channels = 1;
  const bitsPerSample = 16;
  const byteRate = sampleRate * channels * (bitsPerSample / 8);
  const blockAlign = channels * (bitsPerSample / 8);
  const dataSize = rawBuf.length;

  const header = Buffer.alloc(44);
  header.write('RIFF', 0, 4, 'ascii');
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8, 4, 'ascii');
  header.write('fmt ', 12, 4, 'ascii');
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20);  // PCM format = 1
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36, 4, 'ascii');
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, rawBuf]);
}

function generateMockGeminiPcmBase64(durationSec = 0.6, sampleRate = GEMINI_TTS_SAMPLE_RATE) {
  const n = Math.max(1, Math.floor(sampleRate * durationSec));
  const pcm = Buffer.alloc(n * 2);
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const sample = Math.sin(2 * Math.PI * 392.0 * t) * 0.5;
    pcm.writeInt16LE(Math.round(sample * 32767), i * 2);
  }
  return pcm.toString('base64');
}

/**
 * Calls Google AI Studio's Gemini TTS REST API (`POST /v1beta/models/{model}:generateContent`)
 * with automatic model fallback and returns `{ wavBuffer, modelUsed, mimeType }`.
 */
export async function synthesizeGeminiSpeech({
  apiKey,
  text = '',
  voice = 'Schedar',
  style = '',
  model = DEFAULT_GEMINI_TTS_MODEL,
  languageCode = '',
  turns = null,
  speakers = null,
  baseUrl = process.env.GEMINI_API_BASE_URL || 'https://generativelanguage.googleapis.com',
} = {}) {
  if (process.env.GEMINI_TTS_MOCK === '1') {
    const mockB64 = process.env.GEMINI_TTS_MOCK_PCM_BASE64 || generateMockGeminiPcmBase64(0.8);
    const wavBuffer = decodeGeminiAudioToWavBuffer(mockB64, 'audio/L16;codec=pcm;rate=24000');
    return {
      wavBuffer,
      modelUsed: model || DEFAULT_GEMINI_TTS_MODEL,
      mimeType: 'audio/L16;codec=pcm;rate=24000',
    };
  }

  if (!apiKey) {
    throw new Error('Missing Google AI Studio API key (GEMINI_API_KEY).');
  }

  const candidateModels = model
    ? [model, ...FALLBACK_GEMINI_TTS_MODELS.filter((m) => m !== model)]
    : [...FALLBACK_GEMINI_TTS_MODELS];

  let lastError = null;
  const cleanBaseUrl = String(baseUrl)
    .replace(/\/+$/, '')
    .replace(/\/v1beta$/i, '');

  const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504]);
  const maxAttemptsPerModel = 3;

  for (const candidateModel of candidateModels) {
    const payload = buildGeminiTtsRequest({
      text,
      voice,
      style,
      model: candidateModel,
      languageCode,
      turns,
      speakers,
    });

    const endpoint = `${cleanBaseUrl}/v1beta/models/${encodeURIComponent(candidateModel)}:generateContent`;
    for (let attempt = 1; attempt <= maxAttemptsPerModel; attempt++) {
      try {
        const resp = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify(payload),
        });

        if (!resp.ok) {
          const errText = await resp.text();
          lastError = new Error(
            `Gemini TTS API HTTP ${resp.status} (${candidateModel}): ${errText.slice(0, 400)}`
          );
          // Retry transient rate limits / server hiccups with jittered exponential backoff
          if (RETRYABLE_STATUSES.has(resp.status) && attempt < maxAttemptsPerModel) {
            const retryAfterSec = Number(resp.headers?.get?.('retry-after'));
            const waitMs =
              Number.isFinite(retryAfterSec) && retryAfterSec > 0 && retryAfterSec <= 15
                ? retryAfterSec * 1000
                : 800 * 2 ** (attempt - 1) + Math.floor(Math.random() * 400);
            await new Promise((resolve) => setTimeout(resolve, waitMs));
            continue;
          }
          // If 404 or model not supported, try next model in fallback chain
          if (resp.status === 404 || resp.status === 400) {
            break;
          }
          throw lastError;
        }

        const json = await resp.json();
        const parts = json?.candidates?.[0]?.content?.parts || [];
        const audioPart = parts.find(
          (p) => p?.inlineData?.data || p?.inline_data?.data
        );
        const inlineData = audioPart?.inlineData || audioPart?.inline_data;

        if (!inlineData?.data) {
          throw new Error(
            `Gemini TTS response from ${candidateModel} did not contain inline audio data.`
          );
        }

        const mimeType = inlineData.mimeType || inlineData.mime_type || 'audio/wav';
        const wavBuffer = decodeGeminiAudioToWavBuffer(inlineData.data, mimeType);
        return {
          wavBuffer,
          modelUsed: candidateModel,
          mimeType,
        };
      } catch (err) {
        lastError = err;
        break;
      }
    }
  }

  throw lastError || new Error('Failed to synthesize speech via Google AI Studio Gemini TTS.');
}

/**
 * Calls Google AI Studio's Voice Design API (`POST /v1beta/voices`) to create a custom
 * prompted voice persona (`type: "prompted"`), returning `{ voiceId, displayName, sampleWavBuffer }`.
 */
export async function createGeminiDesignedVoice({
  apiKey,
  prompt,
  displayName = 'Custom Animated History Voice',
  languageCode = 'en-US',
  baseUrl = process.env.GEMINI_API_BASE_URL || 'https://generativelanguage.googleapis.com',
} = {}) {
  if (process.env.GEMINI_TTS_MOCK === '1') {
    const slug = String(displayName)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
    const wavBuffer = decodeGeminiAudioToWavBuffer(
      generateMockGeminiPcmBase64(0.6),
      'audio/L16;codec=pcm;rate=24000'
    );
    return {
      voiceId: `voice_mock_${slug || 'custom'}`,
      displayName,
      prompt,
      sampleWavBuffer: wavBuffer,
    };
  }

  if (!apiKey) {
    throw new Error('Missing Google AI Studio API key (GEMINI_API_KEY).');
  }

  const cleanBaseUrl = String(baseUrl)
    .replace(/\/+$/, '')
    .replace(/\/v1beta$/i, '');
  const endpoint = `${cleanBaseUrl}/v1beta/voices`;
  const body = {
    type: 'prompted',
    prompt: String(prompt || '').trim(),
    display_name: displayName,
    language_code: languageCode,
    store: true,
  };

  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify(body),
  });

  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`Gemini Voices API HTTP ${resp.status}: ${errText.slice(0, 400)}`);
  }

  const data = await resp.json();
  const voiceId = data.id || data.name || data.key;
  const sampleB64 = data.sample_audio?.data || data.sampleAudio?.data || data.sample_audio;
  const sampleMime =
    data.sample_audio?.mime_type || data.sampleAudio?.mimeType || 'audio/wav';
  const sampleWavBuffer =
    typeof sampleB64 === 'string' && sampleB64.length > 0
      ? decodeGeminiAudioToWavBuffer(sampleB64, sampleMime)
      : null;

  return {
    voiceId,
    displayName: data.display_name || displayName,
    prompt,
    sampleWavBuffer,
  };
}

/**
 * Parses dialogue script strings (`"Speaker1: Line 1 | Speaker2: Line 2"` or multiline)
 * or a JSON array of `{ speaker, text, style? }` objects.
 */
export function parseDialogueTurns(input) {
  if (!input) return [];
  if (Array.isArray(input)) return input;
  const raw = String(input).trim();
  if (raw.startsWith('[')) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // Fall through to text parser
    }
  }

  const segments = raw.includes('|')
    ? raw.split('|')
    : raw.split(/\r?\n/);

  const turns = [];
  for (const seg of segments) {
    const line = seg.trim();
    if (!line) continue;
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const speaker = line.slice(0, colonIdx).trim();
    const text = line.slice(colonIdx + 1).trim();
    if (speaker && text) {
      turns.push({ speaker, text });
    }
  }
  return turns;
}

/**
 * Parses `--speakers "Narrator:Schedar,Officer:Iapetus"` or JSON object into `{ Speaker: Voice }`.
 */
export function parseSpeakerMap(input, turns = []) {
  const map = {};
  if (input && typeof input === 'object' && !Array.isArray(input)) {
    return { ...input };
  }
  if (typeof input === 'string' && input.trim()) {
    const raw = input.trim();
    if (raw.startsWith('{')) {
      try {
        return JSON.parse(raw);
      } catch {
        // Fall through
      }
    }
    for (const pair of raw.split(',')) {
      const [spk, v] = pair.split(':').map((s) => s.trim());
      if (spk && v) {
        map[spk] = resolveVoiceAndStyle({ voice: v }).voice;
      }
    }
  }

  // Auto-assign voices for any speaker in `turns` not explicitly listed in `--speakers`
  const fallbackVoices = ['Schedar', 'Iapetus', 'Alnilam', 'Fenrir', 'Charon', 'Kore'];
  let idx = 0;
  for (const t of turns) {
    if (t.speaker && !map[t.speaker]) {
      const preset = CHARACTER_VOICE_PRESETS[t.speaker.toLowerCase()];
      map[t.speaker] = preset ? preset.voice : fallbackVoices[idx++ % fallbackVoices.length];
    }
  }
  return map;
}

// ---------------------------------------------------------------------------
// Audio Directory & Procedural WAV SFX Helpers
// ---------------------------------------------------------------------------

export function resolveDefaultAudioDir(overrideOutputDir = null) {
  if (overrideOutputDir) {
    return path.resolve(overrideOutputDir);
  }
  const cwd = process.cwd();
  if (fs.existsSync(path.join(cwd, 'src', 'engine', 'schema.ts'))) {
    return path.join(cwd, 'public', 'audio');
  }
  const candidateEngine = path.resolve(__dirname, '..');
  if (fs.existsSync(path.join(candidateEngine, 'src', 'engine', 'schema.ts'))) {
    return path.join(candidateEngine, 'public', 'audio');
  }
  const pluginEngine = path.resolve(__dirname, '..', '..', '..', 'engine');
  return path.join(pluginEngine, 'public', 'audio');
}

export function writeWav(filePath, samples, sampleRate = SAMPLE_RATE) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  let peak = 0;
  for (let i = 0; i < samples.length; i++) {
    const a = Math.abs(samples[i]);
    if (a > peak) peak = a;
  }
  const scale = 32767 / Math.max(peak, 1e-6);
  const dataSize = samples.length * 2;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write('RIFF', 0, 4, 'ascii');
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8, 4, 'ascii');
  buf.write('fmt ', 12, 4, 'ascii');
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20);  // PCM format = 1
  buf.writeUInt16LE(1, 22);  // Mono = 1 channel
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28); // Byte rate
  buf.writeUInt16LE(2, 32);  // Block align
  buf.writeUInt16LE(16, 34); // Bits per sample
  buf.write('data', 36, 4, 'ascii');
  buf.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-32768, Math.min(32767, Math.round(samples[i] * scale)));
    buf.writeInt16LE(clamped, 44 + i * 2);
  }
  fs.writeFileSync(filePath, buf);
  return filePath;
}

function envelope(t, dur, attack = 0.01, release = 0.05) {
  if (t < attack) return t / Math.max(1e-6, attack);
  if (t > dur - release) return Math.max(0, (dur - t) / Math.max(1e-6, release));
  return 1.0;
}

function sine(freq, t) {
  return Math.sin(2 * Math.PI * freq * t);
}

function noise() {
  return Math.random() * 2 - 1;
}

export const SFX_PRESETS = {
  whoosh({ dur = 0.36, freq = 520 }) {
    const n = Math.floor(SAMPLE_RATE * dur);
    const out = new Float64Array(n);
    let lp = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SAMPLE_RATE;
      const frac = t / Math.max(1e-4, dur);
      const env = Math.sin(frac * Math.PI);
      const alpha = Math.min(0.45, (freq / 4000) * (0.4 + 0.9 * Math.sin(frac * Math.PI)));
      lp = lp * (1 - alpha) + noise() * alpha;
      out[i] = lp * env * 1.4;
    }
    return out;
  },
  stamp_slam({ dur = 0.34, freq = 110 }) {
    const n = Math.floor(SAMPLE_RATE * dur);
    const out = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / SAMPLE_RATE;
      const f = Math.max(36, freq * Math.exp(-t * 14));
      const thud = sine(f, t) * Math.exp(-t * 11) * 0.85;
      const slap = t < 0.06 ? noise() * Math.exp(-t * 55) * 0.55 : 0;
      out[i] = thud + slap;
    }
    return out;
  },
  pop({ dur = 0.16, freq = 480 }) {
    const n = Math.floor(SAMPLE_RATE * dur);
    const out = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / SAMPLE_RATE;
      const frac = t / Math.max(1e-4, dur);
      const f = freq * (0.55 + 1.3 * frac);
      out[i] = sine(f, t) * Math.exp(-t * 18) * 0.75;
    }
    return out;
  },
  morse_beep({ dur = 0.44, freq = 780 }) {
    const n = Math.floor(SAMPLE_RATE * dur);
    const out = new Float64Array(n);
    const unit = dur / 7;
    const pips = [
      [0, unit * 0.9],
      [unit * 1.6, unit * 2.5],
      [unit * 4.8, unit * 1.1],
    ];
    for (const [start, len] of pips) {
      const s0 = Math.floor(start * SAMPLE_RATE);
      const count = Math.floor(len * SAMPLE_RATE);
      for (let j = 0; j < count; j++) {
        const idx = s0 + j;
        if (idx >= n) break;
        const lt = j / SAMPLE_RATE;
        out[idx] += sine(freq, lt) * envelope(lt, len, 0.005, 0.005) * 0.65;
      }
    }
    return out;
  },
  plane_propeller({ dur = 0.95, freq = 115 }) {
    const n = Math.floor(SAMPLE_RATE * dur);
    const out = new Float64Array(n);
    let lp = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SAMPLE_RATE;
      const env = Math.sin((t / Math.max(1e-4, dur)) * Math.PI);
      const chop = 0.62 + 0.38 * sine(16, t);
      const eng = (sine(freq, t) * 0.5 + sine(freq * 2, t) * 0.25) * chop;
      lp = lp * 0.92 + noise() * 0.08;
      out[i] = (eng * 0.5 + lp * chop * 0.6) * env;
    }
    return out;
  },
  artillery_boom({ dur = 0.85, freq = 90 }) {
    const n = Math.floor(SAMPLE_RATE * dur);
    const out = new Float64Array(n);
    let lp = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SAMPLE_RATE;
      const f = Math.max(30, freq * Math.exp(-t * 8));
      const sub = sine(f, t) * Math.exp(-t * 4.2) * 0.7;
      const crack = t < 0.08 ? noise() * Math.exp(-t * 36) * 0.5 : 0;
      lp = lp * 0.93 + noise() * 0.07;
      out[i] = sub + crack + lp * Math.exp(-t * 2.4) * 1.1;
    }
    return out;
  },
  drum_roll({ dur = 0.72, freq = 220 }) {
    const n = Math.floor(SAMPLE_RATE * dur);
    const out = new Float64Array(n);
    const hits = Math.max(6, Math.floor(dur * 16));
    let onset = 0;
    for (let h = 0; h < hits; h++) {
      if (onset >= dur) break;
      const hitSamples = Math.floor(0.045 * SAMPLE_RATE);
      const frac = h / Math.max(1, hits - 1);
      const gain = 0.3 + 0.6 * frac;
      for (let j = 0; j < hitSamples; j++) {
        const si = Math.floor(onset * SAMPLE_RATE) + j;
        if (si >= n) break;
        const t = j / SAMPLE_RATE;
        out[si] += (noise() * 0.7 + sine(freq, t) * 0.3) * Math.exp(-t * 70) * gain;
      }
      onset += (dur * 0.85 / hits) * (1.2 - 0.45 * frac);
    }
    return out;
  },
  march_snare({ dur = 0.62, freq = 190 }) {
    const n = Math.floor(SAMPLE_RATE * dur);
    const out = new Float64Array(n);
    const beats = [0, dur * 0.28, dur * 0.56, dur * 0.74];
    for (let b = 0; b < beats.length; b++) {
      const s0 = Math.floor(beats[b] * SAMPLE_RATE);
      const count = Math.floor(0.09 * SAMPLE_RATE);
      const accent = b % 2 === 0 ? 0.8 : 0.55;
      for (let j = 0; j < count; j++) {
        const idx = s0 + j;
        if (idx >= n) break;
        const lt = j / SAMPLE_RATE;
        const body = b % 2 === 0 ? sine(freq * 0.55, lt) * 0.5 : 0;
        out[idx] += (noise() * 0.6 + body) * Math.exp(-lt * 45) * accent;
      }
    }
    return out;
  },
  paper_rustle({ dur = 0.32 }) {
    const n = Math.floor(SAMPLE_RATE * dur);
    const out = new Float64Array(n);
    let prev = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SAMPLE_RATE;
      const env = envelope(t, dur, 0.01, dur * 0.35);
      const raw = noise();
      const hp = raw - prev * 0.72;
      prev = raw;
      out[i] = hp * env * 0.55;
    }
    return out;
  },
  typewriter_tick({ dur = 0.28, freq = 1450 }) {
    const n = Math.floor(SAMPLE_RATE * dur);
    const out = new Float64Array(n);
    const taps = Math.max(2, Math.min(5, Math.round(dur / 0.065)));
    for (let k = 0; k < taps; k++) {
      const s0 = Math.floor((k * (dur / taps)) * SAMPLE_RATE);
      const count = Math.floor(0.03 * SAMPLE_RATE);
      for (let j = 0; j < count; j++) {
        const idx = s0 + j;
        if (idx >= n) break;
        const lt = j / SAMPLE_RATE;
        out[idx] += (noise() * 0.6 + sine(freq, lt) * 0.4) * Math.exp(-lt * 130) * 0.7;
      }
    }
    return out;
  },
  tension_pulse({ dur = 0.9, freq = 110 }) {
    const n = Math.floor(SAMPLE_RATE * dur);
    const out = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / SAMPLE_RATE;
      const env = envelope(t, dur, 0.04, dur * 0.45);
      out[i] = (sine(freq, t) * 0.7 + sine(freq * 1.5, t) * 0.35) * env * 0.65;
    }
    return out;
  },
  victory_brass({ dur = 0.9, freq = 293.66 }) {
    const n = Math.floor(SAMPLE_RATE * dur);
    const out = new Float64Array(n);
    const notes = [
      [1.0, 0],
      [1.25, dur * 0.14],
      [1.5, dur * 0.28],
    ];
    for (const [ratio, onset] of notes) {
      const s0 = Math.floor(onset * SAMPLE_RATE);
      const rem = Math.max(0.15, dur - onset);
      const count = Math.floor(rem * SAMPLE_RATE);
      for (let j = 0; j < count; j++) {
        const idx = s0 + j;
        if (idx >= n) break;
        const lt = j / SAMPLE_RATE;
        const f = freq * ratio;
        const horn = sine(f, lt) * 0.55 + sine(f * 2, lt) * 0.28 + sine(f * 3, lt) * 0.12;
        out[idx] += horn * envelope(lt, rem, 0.03, rem * 0.3) * 0.45;
      }
    }
    return out;
  },
  chord({ dur = 0.6, freq = 261.63 }) {
    const n = Math.floor(SAMPLE_RATE * dur);
    const out = new Float64Array(n);
    const fThird = (freq * 5) / 4;
    const fFifth = (freq * 3) / 2;
    for (let i = 0; i < n; i++) {
      const t = i / SAMPLE_RATE;
      const env = envelope(t, dur, 0.02, dur * 0.3);
      const val = (sine(freq, t) + sine(fThird, t) * 0.8 + sine(fFifth, t) * 0.7) / 2.5;
      out[i] = val * env * 0.6;
    }
    return out;
  },
  sweep({ dur = 0.4, freq = 200, freqEnd = 1200 }) {
    const n = Math.floor(SAMPLE_RATE * dur);
    const out = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / SAMPLE_RATE;
      const frac = t / Math.max(1e-4, dur);
      const f = freq * (1 - frac) + freqEnd * frac;
      out[i] = sine(f, t) * envelope(t, dur, 0.01, 0.05) * 0.6;
    }
    return out;
  },
  tone({ dur = 0.5, freq = 440 }) {
    const n = Math.floor(SAMPLE_RATE * dur);
    const out = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / SAMPLE_RATE;
      out[i] = sine(freq, t) * envelope(t, dur, 0.01, 0.05) * 0.6;
    }
    return out;
  },
  morse(args) {
    return SFX_PRESETS.morse_beep(args);
  },
  stamp(args) {
    return SFX_PRESETS.stamp_slam(args);
  },
  explosion(args) {
    return SFX_PRESETS.artillery_boom(args);
  },
  snare(args) {
    return SFX_PRESETS.march_snare(args);
  },
  fanfare(args) {
    return SFX_PRESETS.victory_brass(args);
  },
  paper(args) {
    return SFX_PRESETS.paper_rustle(args);
  },
  tick(args) {
    return SFX_PRESETS.typewriter_tick(args);
  },
};

export function readWavInfo(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 44 || buf.subarray(0, 4).toString('ascii') !== 'RIFF') {
    return null;
  }
  const channels = buf.readUInt16LE(22);
  const sampleRate = buf.readUInt32LE(24);
  const bitsPerSample = buf.readUInt16LE(34);
  let dataSize = buf.readUInt32LE(40);
  // Scan for 'data' chunk if non-standard chunks precede it
  if (buf.subarray(36, 40).toString('ascii') !== 'data') {
    let offset = 12;
    while (offset + 8 <= buf.length) {
      const id = buf.subarray(offset, offset + 4).toString('ascii');
      const sz = buf.readUInt32LE(offset + 4);
      if (id === 'data') {
        dataSize = sz;
        break;
      }
      offset += 8 + sz + (sz % 2);
    }
  }
  const bytesPerSample = Math.max(1, (bitsPerSample / 8) * channels);
  const frames = Math.floor(dataSize / bytesPerSample);
  const durationSec = sampleRate > 0 ? frames / sampleRate : 0;
  return { channels, sampleRate, bitsPerSample, frames, durationSec };
}

export function formatClipSnippet(filePath, name, startTime = 0, durationSec = null, label = null) {
  const fileName = path.basename(filePath);
  const src = `/audio/${fileName}`;
  const durLine =
    durationSec != null ? `  duration: ${durationSec.toFixed(2)},` : `  // duration: <auto from file>`;
  const cleanLabel = String(label || name).replace(/'/g, "\\'");
  return `{
  id: '${name}',
  src: '${src}',
  startTime: ${startTime},
${durLine}
  offsetSec: 0,
  volume: 1.0,
  label: '${cleanLabel}'
}`;
}

function printClipSnippet(filePath, name, startTime = 0, durationSec = null, label = null) {
  console.log(`\n// Ready-to-paste AudioClipCue:\n${formatClipSnippet(filePath, name, startTime, durationSec, label)}`);
}

const NON_VERBAL_VOCAL_TAGS_RE = /<\s*(?:gasp|sigh|laugh|yawn|chuckle|clear throat|cough|groan|whisper|shout)\s*>/gi;
const SHORT_PAUSE_TAG_RE = /<\s*short\s+pause\s*>/gi;

/**
 * Deterministically converts a spoken transcript + measured WAV `[startTime, durationSec]`
 * into 100% verbatim consecutive 1-3 uppercase word `SubtitleCue[]` chunks strictly bounded
 * inside `[startTime, startTime + durationSec]`.
 *
 * Strips non-verbal inline vocal tags (`<gasp>`, `<sigh>`, etc.) while preserving
 * `<short pause>` and punctuation pause budgets for accurate rhythmic timing.
 */
export function buildVerbatimSubtitleCues(
  transcript,
  startTime = 0,
  durationSec = 0,
  { idPrefix = '', maxWords = 3, maxChars = 17 } = {}
) {
  const safeStart = Number.isFinite(Number(startTime)) ? Math.max(0, Number(startTime)) : 0;
  const safeDur = Number.isFinite(Number(durationSec)) ? Math.max(0, Number(durationSec)) : 0;
  if (safeDur <= 0) return [];

  const PAUSE_SENTINEL = '__SHORT_PAUSE__';
  const normalized = String(transcript || '')
    .replace(SHORT_PAUSE_TAG_RE, ` ${PAUSE_SENTINEL} `)
    .replace(NON_VERBAL_VOCAL_TAGS_RE, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized) return [];

  const rawTokens = normalized.split(' ').filter(Boolean);
  const wordTokens = [];
  let pendingLeadingPause = 0;

  for (const tok of rawTokens) {
    if (tok === PAUSE_SENTINEL) {
      if (wordTokens.length > 0) {
        wordTokens[wordTokens.length - 1].pauseAfter += 2.6;
        wordTokens[wordTokens.length - 1].forceBreakAfter = true;
      } else {
        pendingLeadingPause += 2.0;
      }
      continue;
    }
    const upper = tok.toUpperCase();
    const punctBreak = /[.!?,;:—–]$/.test(upper);
    const punctPause = /[.!?]$/.test(upper) ? 2.4 : /[,;:—–]$/.test(upper) ? 1.2 : 0;
    const spokenChars = Math.max(1, upper.replace(/[^A-Z0-9]/g, '').length);
    wordTokens.push({
      text: upper,
      weight: spokenChars + 1.4,
      pauseBefore: pendingLeadingPause,
      pauseAfter: punctPause,
      forceBreakAfter: punctBreak,
    });
    pendingLeadingPause = 0;
  }

  if (wordTokens.length === 0) return [];

  // Group into consecutive 1..maxWords chunks respecting maxChars and clause boundaries
  const chunks = [];
  let cur = [];
  let curChars = 0;

  const flushChunk = () => {
    if (cur.length === 0) return;
    const text = cur.map((w) => w.text).join(' ');
    const weight = cur.reduce((acc, w) => acc + w.weight + w.pauseBefore + w.pauseAfter, 0);
    chunks.push({ text, weight });
    cur = [];
    curChars = 0;
  };

  for (const wt of wordTokens) {
    const nextChars = cur.length === 0 ? wt.text.length : curChars + 1 + wt.text.length;
    if (cur.length > 0 && (cur.length >= maxWords || nextChars > maxChars)) {
      flushChunk();
    }
    cur.push(wt);
    curChars = cur.length === 1 ? wt.text.length : curChars + 1 + wt.text.length;
    if (wt.forceBreakAfter) {
      flushChunk();
    }
  }
  flushChunk();

  // Merge trailing tiny 1-word orphan if it fits cleanly within maxWords & maxChars and previous had no hard stop
  const totalWeight = chunks.reduce((acc, c) => acc + c.weight, 0) || chunks.length;
  const clipEnd = Number((safeStart + safeDur).toFixed(2));
  const cues = [];
  let accWeight = 0;

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const t0 =
      i === 0
        ? Number(safeStart.toFixed(2))
        : cues[i - 1].endTime;
    accWeight += chunk.weight;
    let t1 =
      i === chunks.length - 1
        ? clipEnd
        : Number((safeStart + (accWeight / totalWeight) * safeDur).toFixed(2));
    if (t1 <= t0) {
      t1 = Math.min(clipEnd, Number((t0 + 0.04).toFixed(2)));
    }
    if (t1 > clipEnd) t1 = clipEnd;
    const cue = {
      startTime: t0,
      endTime: t1,
      text: chunk.text,
    };
    if (idPrefix) {
      cue.id = `${idPrefix}-s${i + 1}`;
    }
    cues.push(cue);
  }

  return cues;
}

export function formatSubtitlesSnippet(cues) {
  if (!Array.isArray(cues) || cues.length === 0) return '[]';
  const lines = cues.map((c) => {
    const escaped = String(c.text).replace(/'/g, "\\'");
    const idPart = c.id ? `id: '${c.id}', ` : '';
    return `  { ${idPart}startTime: ${c.startTime}, endTime: ${c.endTime}, text: '${escaped}' },`;
  });
  return `[\n${lines.join('\n')}\n]`;
}

function writeFallbackSpeechWav(outPath, text) {
  let synthesized = false;
  if (process.platform === 'win32') {
    const psScript = `Add-Type -AssemblyName System.Speech; $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.SetOutputToWaveFile('${outPath.replace(/'/g, "''")}'); $s.Speak('${text.replace(/'/g, "''")}'); $s.Dispose()`;
    const res = spawnSync('powershell.exe', ['-NoProfile', '-Command', psScript], {
      encoding: 'utf8',
    });
    if (res.status === 0 && fs.existsSync(outPath)) {
      synthesized = true;
      return { provider: 'windows-system-speech', outPath };
    }
  }

  if (!synthesized) {
    const words = String(text || 'History')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    const dur = Math.max(1.2, words.length * 0.32);
    const n = Math.floor(SAMPLE_RATE * dur);
    const samples = new Float64Array(n);
    const notes = [220.0, 246.94, 261.63, 293.66, 261.63, 246.94];
    for (let w = 0; w < words.length; w++) {
      const f = notes[w % notes.length];
      const wStart = w * 0.32;
      const wDur = 0.24;
      for (let j = 0; j < Math.floor(wDur * SAMPLE_RATE); j++) {
        const idx = Math.floor(wStart * SAMPLE_RATE) + j;
        if (idx >= n) break;
        const t = j / SAMPLE_RATE;
        samples[idx] =
          (sine(f, t) * 0.6 + sine(f * 2, t) * 0.2) * envelope(t, wDur, 0.02, 0.06);
      }
    }
    writeWav(outPath, samples);
  }
  return { provider: 'melodic-fallback', outPath };
}

export function parseArgs(argv) {
  const opts = { positional: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--name' || a === '-n') opts.name = argv[++i];
    else if (a === '--duration' || a === '-d') opts.duration = Number(argv[++i]);
    else if (a === '--freq' || a === '-f') opts.freq = Number(argv[++i]);
    else if (a === '--freq-end') opts.freqEnd = Number(argv[++i]);
    else if (a === '--output' || a === '--out' || a === '-o') opts.output = argv[++i];
    else if (a === '--in' || a === '-i') opts.input = argv[++i];
    else if (a === '--preset') opts.preset = argv[++i];
    else if (a === '--output-dir') opts.outputDir = argv[++i];
    else if (a === '--start-time') opts.startTime = Number(argv[++i]);
    else if (a === '--voice' || a === '-v') opts.voice = argv[++i];
    else if (a === '--character' || a === '-c') opts.character = argv[++i];
    else if (a === '--style' || a === '--prompt' || a === '-s') opts.style = argv[++i];
    else if (a === '--styles') opts.styles = argv[++i];
    else if (a === '--sample-text') opts.sampleText = argv[++i];
    else if (a === '--model' || a === '-m') opts.model = argv[++i];
    else if (a === '--language' || a === '--lang') opts.language = argv[++i];
    else if (a === '--speakers') opts.speakers = argv[++i];
    else if (a === '--turns' || a === '--turns-json' || a === '--text') opts.turns = argv[++i];
    else if (a === '--api-key' || a === '--key' || a === '-k') opts.apiKey = argv[++i];
    else if (a === '--config-dir') opts.configDir = argv[++i];
    else if (a === '--search') opts.search = argv[++i];
    else if (a === '--gender' || a === '-g') opts.gender = argv[++i];
    else if (a === '--age' || a === '--age-group') opts.age = argv[++i];
    else if (a === '--roughness' || a === '--texture') opts.roughness = argv[++i];
    else if (a === '--energy') opts.energy = argv[++i];
    else if (a === '--accent') opts.accent = argv[++i];
    else if (a === '--theme' || a === '-t') opts.theme = argv[++i];
    else if (a === '--rate') opts.rate = argv[++i];
    else if (a === '--pitch') opts.pitch = argv[++i];
    else if (a === '--offline' || a === '--fallback' || a === '--os-fallback') opts.offline = true;
    else if (a === '--subtitles') opts.subtitles = true;
    else if (a === '--json') opts.json = true;
    else opts.positional.push(a);
  }
  return opts;
}

function printApiKeyInstructions() {
  console.error(
    [
      '[gemini-tts] No Google AI Studio API key is provided.',
      'Because no API key is configured, we cannot use Google AI Studio Generate Speech (Gemini TTS) and cannot generate studio-quality historical voiceovers.',
      '',
      'Good news — a FREE Google AI Studio API key unlocks all 30 prebuilt voices & 34 historical character presets at $0 cost (no credit card or billing required):',
      '  1. Get a free API key at: https://aistudio.google.com/apikey (or click "Get API key" in https://aistudio.google.com/generate-speech)',
      '  2. Save it once for all future Antigravity sessions by running:',
      '       agy-node scripts/generate_audio.mjs set-key "<YOUR_GEMINI_API_KEY>"',
      '     (Or set the GEMINI_API_KEY environment variable.)',
      '',
      'Note: You could try using the local OS synthesizer by explicitly passing --os-fallback (or --offline),',
      'but this is NOT recommended because OS synthesizers sound robotic and lack documentary/character acting.',
    ].join('\n')
  );
}

export async function runCli(argv = process.argv.slice(2)) {
  const opts = parseArgs(argv);
  const cmd = opts.positional[0];
  const defaultAudioDir = resolveDefaultAudioDir(opts.outputDir);

  // 1. set-key
  if (cmd === 'set-key') {
    const rawKey = opts.positional[1] || opts.apiKey;
    if (!rawKey || !String(rawKey).trim()) {
      console.error('Usage: generate_audio.mjs set-key <GEMINI_API_KEY>');
      return 1;
    }
    const cleanKey = String(rawKey).trim();
    const { configPath } = writePluginConfig({ geminiApiKey: cleanKey }, opts.configDir);
    if (opts.json) {
      console.log(
        JSON.stringify(
          {
            ok: true,
            configured: true,
            maskedKey: maskApiKey(cleanKey),
            configPath,
          },
          null,
          2
        )
      );
    } else {
      console.log(`[gemini-tts] Saved Google AI Studio API key (${maskApiKey(cleanKey)}) to ${configPath}`);
    }
    return 0;
  }

  // 2. check-key
  if (cmd === 'check-key') {
    const resolved = resolveGeminiApiKey({ apiKey: opts.apiKey, configDir: opts.configDir });
    const configured = Boolean(resolved.apiKey);
    if (opts.json) {
      console.log(
        JSON.stringify(
          {
            configured,
            source: resolved.source,
            maskedKey: resolved.maskedKey,
            getKeyUrl: 'https://aistudio.google.com/apikey',
            speechPlaygroundUrl: 'https://aistudio.google.com/generate-speech',
          },
          null,
          2
        )
      );
    } else if (configured) {
      console.log(
        `[gemini-tts] API key configured (${resolved.maskedKey}, source: ${resolved.source})`
      );
    } else {
      printApiKeyInstructions();
    }
    return configured ? 0 : 1;
  }

  // 3. voices
  if (cmd === 'voices') {
    const cfg = readPluginConfig(opts.configDir);
    const customVoices = cfg.customVoices || {};
    if (opts.character) {
      const charKey = String(opts.character).toLowerCase();
      const preset = CHARACTER_VOICE_PRESETS[charKey];
      if (!preset) {
        console.error(
          `Unknown character '${opts.character}'. Available: ${Object.keys(CHARACTER_VOICE_PRESETS).join(', ')}`
        );
        return 1;
      }
      console.log(JSON.stringify({ character: charKey, ...preset }, null, 2));
      return 0;
    }

    const { voices: filteredCatalog, characterPresets: filteredPresetList } = filterVoiceCatalog({
      gender: opts.gender,
      age: opts.age,
      pitch: opts.pitch,
      roughness: opts.roughness,
      energy: opts.energy,
      accent: opts.accent,
      theme: opts.theme,
      search: opts.search,
    });
    const prebuiltEntries = filteredCatalog.map((v) => [v.voiceName, v]);
    const filteredCharacterPresets = Object.fromEntries(
      filteredPresetList.map((p) => [p.character, p])
    );

    if (opts.json) {
      console.log(
        JSON.stringify(
          {
            defaultModel: DEFAULT_GEMINI_TTS_MODEL,
            prebuiltVoices: Object.fromEntries(prebuiltEntries),
            voiceCatalog: filteredCatalog,
            characterPresets: filteredCharacterPresets,
            customVoices,
          },
          null,
          2
        )
      );
      return 0;
    }

    console.log(
      `=== Google AI Studio Gemini TTS — Voice Catalog (${prebuiltEntries.length} matching voices) ===`
    );
    console.log(
      '  Voice           | Gender | Age Group    | Pitch       | Tone         | Roughness       | Energy            | Best For & Themes'
    );
    console.log('  ' + '-'.repeat(130));
    for (const [name, meta] of prebuiltEntries) {
      console.log(
        `  ${name.padEnd(15)} | ${meta.gender.padEnd(6)} | ${meta.ageGroup.padEnd(12)} | ${meta.pitch.padEnd(11)} | ${meta.tone.padEnd(12)} | ${meta.roughness.padEnd(15)} | ${meta.energy.padEnd(17)} | ${meta.bestFor} [Themes: ${(meta.themes || []).join(', ')}]`
      );
    }
    console.log(
      `\n=== Animated History Studio Voice Presets (${Object.keys(filteredCharacterPresets).length} matching --character <kind>) ===`
    );
    for (const [charKind, preset] of Object.entries(filteredCharacterPresets)) {
      console.log(
        `  ${charKind.padEnd(20)} -> ${preset.voice.padEnd(13)} | ${preset.gender}/${preset.ageGroup}/${preset.roughness} | ${preset.style}`
      );
    }
    if (Object.keys(customVoices).length > 0) {
      console.log('\n=== Saved Custom Designed Voices ===');
      for (const [alias, info] of Object.entries(customVoices)) {
        console.log(`  ${alias.padEnd(20)} -> ${info.voiceId} (${info.prompt || ''})`);
      }
    }
    return 0;
  }

  // 4. voice-design
  if (cmd === 'voice-design') {
    const prompt = opts.positional[1] || opts.style || '';
    const alias = opts.name || opts.character || 'custom-voice';
    const { apiKey } = resolveGeminiApiKey({ apiKey: opts.apiKey, configDir: opts.configDir });

    if (opts.character && !prompt) {
      const resolved = resolveVoiceAndStyle({
        character: opts.character,
        voice: opts.voice,
        style: opts.style,
        configDir: opts.configDir,
      });
      const out = {
        character: opts.character,
        voiceName: resolved.voice,
        stylePrompt: resolved.style,
        sampleCommand: `agy-node scripts/generate_audio.mjs tts "In January 1917, a secret telegram changed history." --character ${opts.character} --name ${alias}`,
      };
      console.log(JSON.stringify(out, null, 2));
      return 0;
    }

    if (!prompt) {
      console.error(
        'Usage: generate_audio.mjs voice-design "<natural language voice description>" --name <voice-alias> [--output <sample.wav>]'
      );
      return 1;
    }

    if ((apiKey || process.env.GEMINI_TTS_MOCK === '1') && !opts.offline) {
      try {
        const designed = await createGeminiDesignedVoice({
          apiKey,
          prompt,
          displayName: alias,
          languageCode: opts.language || 'en-US',
        });
        writePluginConfig(
          {
            customVoices: {
              [alias]: {
                voiceId: designed.voiceId,
                displayName: designed.displayName,
                prompt,
              },
            },
          },
          opts.configDir
        );

        let sampleSavedPath = null;
        if (designed.sampleWavBuffer) {
          sampleSavedPath = opts.output
            ? path.resolve(opts.output)
            : path.join(defaultAudioDir, `${alias}-sample.wav`);
          fs.mkdirSync(path.dirname(sampleSavedPath), { recursive: true });
          fs.writeFileSync(sampleSavedPath, designed.sampleWavBuffer);
        }

        if (opts.json) {
          console.log(
            JSON.stringify(
              {
                ok: true,
                alias,
                voiceId: designed.voiceId,
                displayName: designed.displayName,
                prompt,
                sampleSavedPath,
              },
              null,
              2
            )
          );
        } else {
          console.log(
            `[voice-design] Created custom voice '${alias}' -> ID: ${designed.voiceId}`
          );
          if (sampleSavedPath) {
            console.log(`[voice-design] Saved preview sample: ${sampleSavedPath}`);
          }
          console.log(
            `[voice-design] Use with: agy-node scripts/generate_audio.mjs tts "<text>" --voice ${designed.voiceId} --name <clip-name>`
          );
        }
        return 0;
      } catch (err) {
        console.error(
          `[voice-design] API call failed (${err instanceof Error ? err.message : String(err)}). Falling back to preset recommendation.`
        );
      }
    }

    const fallbackResolved = resolveVoiceAndStyle({
      character: opts.character || 'history_narrator',
      voice: opts.voice,
      style: prompt,
      configDir: opts.configDir,
    });
    console.log(
      JSON.stringify(
        {
          ok: true,
          mode: 'preset_recommendation',
          alias,
          voiceName: fallbackResolved.voice,
          stylePrompt: fallbackResolved.style,
        },
        null,
        2
      )
    );
    return 0;
  }

  // 5. sfx / tone
  if (cmd === 'sfx' || cmd === 'tone') {
    const preset = opts.positional[1] || 'tone';
    const fn = SFX_PRESETS[preset];
    if (!fn) {
      console.error(`Unknown SFX preset '${preset}'. Available: ${Object.keys(SFX_PRESETS).join(', ')}`);
      return 1;
    }
    const dur = opts.duration || 0.5;
    const freq = opts.freq || 440;
    const freqEnd = opts.freqEnd || freq * 4;
    const name = opts.name || preset;
    const outPath = opts.output
      ? path.resolve(opts.output)
      : path.join(defaultAudioDir, `${name}.wav`);

    const samples = fn({ dur, freq, freqEnd });
    writeWav(outPath, samples);
    console.log(`[sfx] Saved: ${outPath} (${dur.toFixed(2)}s, ${SAMPLE_RATE} Hz, 16-bit mono)`);
    printClipSnippet(outPath, name, opts.startTime || 0, dur);
    return 0;
  }

  // 6. tts (Single-Speaker Narration / Character Voice)
  if (cmd === 'tts') {
    const text = opts.positional[1] || opts.turns || 'Hello from Animated History Studio';
    const name = opts.name || 'tts-output';
    const outPath = opts.output
      ? path.resolve(opts.output)
      : path.join(defaultAudioDir, `${name}.wav`);

    const { voice, style } = resolveVoiceAndStyle({
      voice: opts.voice,
      character: opts.character,
      style: opts.style,
      configDir: opts.configDir,
    });
    const model = opts.model || DEFAULT_GEMINI_TTS_MODEL;
    const { apiKey } = resolveGeminiApiKey({ apiKey: opts.apiKey, configDir: opts.configDir });

    if (!opts.offline && !apiKey && process.env.GEMINI_TTS_MOCK !== '1') {
      printApiKeyInstructions();
      return 1;
    }

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    let providerUsed = 'fallback';
    if (!opts.offline && (apiKey || process.env.GEMINI_TTS_MOCK === '1')) {
      try {
        const result = await synthesizeGeminiSpeech({
          apiKey,
          text,
          voice,
          style,
          model,
          languageCode: opts.language || '',
        });
        fs.writeFileSync(outPath, result.wavBuffer);
        providerUsed = `gemini-tts:${result.modelUsed}:${voice}`;
        if (!opts.json) {
          console.log(
            `[tts:gemini] Synthesized with ${result.modelUsed} (voice: ${voice}${style ? `, style: "${style}"` : ''})`
          );
        }
      } catch (err) {
        if (opts.json) {
          console.log(
            JSON.stringify({ ok: false, error: err instanceof Error ? err.message : String(err) }, null, 2)
          );
        } else {
          console.error(
            `[tts:gemini] Error calling Google AI Studio Gemini TTS (${err instanceof Error ? err.message : String(err)}).`
          );
        }
        return 1;
      }
    } else {
      if (!opts.json) {
        console.warn(
          '[tts:os-fallback] Generating speech using local OS/fallback synthesizer (--os-fallback). Note: OS synthesis is not recommended compared to free Google AI Studio voices.'
        );
      }
      const fb = writeFallbackSpeechWav(outPath, text);
      providerUsed = fb.provider;
    }

    const info = readWavInfo(outPath);
    const startSec = Number.isFinite(opts.startTime) ? opts.startTime : 0;
    const durationSec = info ? Number(info.durationSec.toFixed(3)) : 0;
    const label = opts.character ? `${opts.character}: ${text.slice(0, 40)}` : name;
    const subtitles =
      opts.subtitles || opts.json
        ? buildVerbatimSubtitleCues(text, startSec, durationSec, { idPrefix: name })
        : [];

    if (opts.json) {
      console.log(
        JSON.stringify(
          {
            ok: true,
            filePath: outPath,
            src: `/audio/${path.basename(outPath)}`,
            name,
            provider: providerUsed,
            startTime: startSec,
            durationSec,
            clip: {
              id: name,
              src: `/audio/${path.basename(outPath)}`,
              startTime: startSec,
              duration: Number(durationSec.toFixed(2)),
              offsetSec: 0,
              volume: 1.0,
              label,
            },
            subtitles,
          },
          null,
          2
        )
      );
      return 0;
    }

    console.log(`[tts] Saved: ${outPath} (provider: ${providerUsed})`);
    printClipSnippet(outPath, name, startSec, info ? info.durationSec : null, label);
    if (opts.subtitles && subtitles.length > 0) {
      console.log(`\n// Ready-to-paste verbatim SubtitleCue[]:\n${formatSubtitlesSnippet(subtitles)}`);
    }
    return 0;
  }

  // 7. dialogue (Multi-Speaker Character Conversation)
  if (cmd === 'dialogue') {
    const rawScript = opts.positional[1] || opts.turns || '';
    const turns = parseDialogueTurns(rawScript);
    if (turns.length === 0) {
      console.error(
        'Usage: generate_audio.mjs dialogue "Officer: Line 1 | General: Line 2" --speakers "Officer:Iapetus,General:Alnilam" --name <clip-name>'
      );
      return 1;
    }
    const speakers = parseSpeakerMap(opts.speakers, turns);
    const name = opts.name || 'dialogue-output';
    const outPath = opts.output
      ? path.resolve(opts.output)
      : path.join(defaultAudioDir, `${name}.wav`);

    const model = opts.model || DEFAULT_GEMINI_TTS_MODEL;
    const { apiKey } = resolveGeminiApiKey({ apiKey: opts.apiKey, configDir: opts.configDir });

    if (!opts.offline && !apiKey && process.env.GEMINI_TTS_MOCK !== '1') {
      printApiKeyInstructions();
      return 1;
    }

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    let providerUsed = 'fallback';
    if (!opts.offline && (apiKey || process.env.GEMINI_TTS_MOCK === '1')) {
      try {
        const result = await synthesizeGeminiSpeech({
          apiKey,
          turns,
          speakers,
          style: opts.style || '',
          model,
          languageCode: opts.language || '',
        });
        fs.writeFileSync(outPath, result.wavBuffer);
        providerUsed = `gemini-tts-dialogue:${result.modelUsed}`;
        console.log(
          `[dialogue:gemini] Synthesized ${turns.length} turns with ${result.modelUsed} (speakers: ${JSON.stringify(speakers)})`
        );
      } catch (err) {
        console.error(
          `[dialogue:gemini] Error calling Google AI Studio Gemini TTS (${err instanceof Error ? err.message : String(err)}).`
        );
        return 1;
      }
    } else {
      console.warn(
        '[dialogue:os-fallback] Generating dialogue using local OS/fallback synthesizer (--os-fallback). Note: OS synthesis is not recommended compared to free Google AI Studio voices.'
      );
      const combinedText = turns.map((t) => t.text).join(' ');
      const fb = writeFallbackSpeechWav(outPath, combinedText);
      providerUsed = fb.provider;
    }

    const info = readWavInfo(outPath);
    console.log(`[dialogue] Saved: ${outPath} (provider: ${providerUsed})`);
    printClipSnippet(outPath, name, opts.startTime || 0, info ? info.durationSec : null);
    return 0;
  }

  // 8. info
  if (cmd === 'info') {
    const file = opts.positional[1];
    if (!file || !fs.existsSync(file)) {
      if (opts.json) {
        console.log(JSON.stringify({ ok: false, error: `File not found: ${file}` }, null, 2));
      } else {
        console.error(`File not found: ${file}`);
      }
      return 1;
    }
    const info = readWavInfo(file);
    const name = opts.name || path.basename(file, path.extname(file));
    const startSec = Number.isFinite(opts.startTime) ? opts.startTime : 0;
    const durationSec = info ? Number(info.durationSec.toFixed(3)) : 0;
    const subtitles =
      opts.turns && info
        ? buildVerbatimSubtitleCues(opts.turns, startSec, durationSec, { idPrefix: name })
        : [];

    if (opts.json) {
      console.log(
        JSON.stringify(
          {
            ok: true,
            filePath: path.resolve(file),
            src: `/audio/${path.basename(file)}`,
            name,
            startTime: startSec,
            durationSec,
            wavInfo: info,
            clip: {
              id: name,
              src: `/audio/${path.basename(file)}`,
              startTime: startSec,
              duration: Number(durationSec.toFixed(2)),
              offsetSec: 0,
              volume: 1.0,
              label: name,
            },
            subtitles,
          },
          null,
          2
        )
      );
      return 0;
    }

    if (info) {
      console.log(`Format   : WAV`);
      console.log(`Channels : ${info.channels}`);
      console.log(`SampleRate: ${info.sampleRate} Hz`);
      console.log(`Duration : ${info.durationSec.toFixed(3)}s`);
    } else {
      const size = fs.statSync(file).size;
      console.log(`FileSize : ${size} bytes`);
    }
    printClipSnippet(file, name, startSec, info ? info.durationSec : null);
    if (subtitles.length > 0) {
      console.log(`\n// Ready-to-paste verbatim SubtitleCue[]:\n${formatSubtitlesSnippet(subtitles)}`);
    }
    return 0;
  }

  console.error(
    'Usage: generate_audio.mjs <tts|dialogue|voice-design|voices|set-key|check-key|sfx|tone|info> ...'
  );
  return 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  runCli().then((code) => {
    if (code !== 0) process.exit(code);
  });
}

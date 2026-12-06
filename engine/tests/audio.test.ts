import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  AUDIO_CLIP_CATALOG,
  CHARACTER_VOICE_PRESET_CATALOG,
  CHARACTER_VOICE_PRESETS,
  HistorySoundEngine,
  PROCEDURAL_SFX_MODULES,
  PROCEDURAL_SFX_REGISTRY,
  VOICE_CATALOG,
  filterVoiceCatalog,
} from '../src/audio/soundEngine';
import type { AudioCueKind } from '../src/engine/schema';
import { WARSAW_AIRLIFT_1944_SCENE, ZIMMERMANN_TELEGRAM_SCENE } from '../src/scenes';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENGINE_ROOT = path.resolve(__dirname, '..');
const PLUGIN_ROOT = path.resolve(ENGINE_ROOT, '..');

describe('Audio Engine, 12 SFX Modules, 30 Voices & CLI', () => {
  it('registers all 12 procedural SFX modules matching AudioCueKind', () => {
    const expectedKinds: AudioCueKind[] = [
      'whoosh',
      'stamp_slam',
      'pop',
      'morse_beep',
      'plane_propeller',
      'artillery_boom',
      'drum_roll',
      'march_snare',
      'paper_rustle',
      'typewriter_tick',
      'tension_pulse',
      'victory_brass',
    ];

    expect(PROCEDURAL_SFX_MODULES).toHaveLength(12);
    for (const kind of expectedKinds) {
      const mod = PROCEDURAL_SFX_REGISTRY[kind];
      expect(mod, `Missing SFX module for ${kind}`).toBeDefined();
      expect(typeof mod.synthesize).toBe('function');
      expect(mod.kind).toBe(kind);
    }
  });

  it('ships 30 Gemini prebuilt voices and 30+ historical voice presets with working filters', () => {
    expect(VOICE_CATALOG).toHaveLength(30);
    expect(CHARACTER_VOICE_PRESET_CATALOG.length).toBeGreaterThanOrEqual(30);

    for (const presetName of [
      'history_narrator',
      'shorts_narrator',
      'documentary_narrator',
      'british_officer',
      'american_general',
      'diplomat',
      'soldier',
      'spy',
      'newsreel_announcer',
      'pilot',
    ]) {
      expect(CHARACTER_VOICE_PRESETS[presetName], `Missing preset ${presetName}`).toBeDefined();
    }

    const ww2Female = filterVoiceCatalog({ gender: 'female', theme: 'ww2' });
    expect(ww2Female.voices.length).toBeGreaterThan(0);
    expect(ww2Female.voices.every((v) => v.gender === 'female')).toBe(true);
  });

  it('instantiates HistorySoundEngine cleanly in headless Node and tracks mute/cue windows', () => {
    const engine = new HistorySoundEngine({ muted: false, masterVolume: 0.3 });
    expect(engine.isMuted()).toBe(false);
    expect(engine.toggleMute()).toBe(true);
    expect(engine.isMuted()).toBe(true);
    engine.setMuted(false);

    // Gracefully no-ops in Node where AudioContext is unavailable
    expect(() =>
      engine.triggerCuesForFrame(
        [
          { time: 0.5, freq: 220, duration: 0.2, kind: 'whoosh' },
          { time: 1.0, freq: 880, duration: 0.15, kind: 'morse_beep' },
        ],
        0.4,
        0.6
      )
    ).not.toThrow();
    expect(engine.createRecordingStream()).toBeNull();
    engine.dispose();

    // Bundled WAV tracks in public/audio exist (7 catalog tracks: 5 starter + 2 multi-section BGM)
    expect(AUDIO_CLIP_CATALOG.length).toBeGreaterThanOrEqual(7);
    for (const entry of AUDIO_CLIP_CATALOG) {
      const wavPath = path.join(ENGINE_ROOT, 'public', 'audio', entry.filename);
      expect(fs.existsSync(wavPath), `Missing WAV file ${wavPath}`).toBe(true);
    }
  });

  it('verifies showcase scene audioClips resolve to non-empty WAVs with zero spoken overlap or act bleed', () => {
    for (const scene of [ZIMMERMANN_TELEGRAM_SCENE, WARSAW_AIRLIFT_1944_SCENE]) {
      const clips = scene.audioClips ?? [];
      expect(clips.length).toBe(5); // 1 full-scene BGM + 4 Gemini TTS voice clips

      for (const clip of clips) {
        const rel = clip.src.replace(/^\/+/, '');
        const absPath = path.join(ENGINE_ROOT, 'public', rel);
        expect(fs.existsSync(absPath), `Missing scene audio clip ${absPath}`).toBe(true);
        expect(fs.statSync(absPath).size).toBeGreaterThan(1024);
        expect(clip.startTime + (clip.duration ?? 0)).toBeLessThanOrEqual(scene.durationSec + 0.01);
      }

      const voiceClips = clips
        .filter((c) => (c.id ?? '').startsWith('vo-'))
        .sort((a, b) => a.startTime - b.startTime);
      expect(voiceClips).toHaveLength(4);

      for (let i = 1; i < voiceClips.length; i++) {
        const prev = voiceClips[i - 1];
        const curr = voiceClips[i];
        const prevEnd = prev.startTime + (prev.duration ?? 0);
        expect(curr.startTime).toBeGreaterThanOrEqual(prevEnd - 1e-6);
      }

      // Every voice clip fits inside a single StoryAct without bleeding past act.endTime
      for (const vo of voiceClips) {
        const act = scene.acts.find((a) => vo.startTime >= a.startTime && vo.startTime < a.endTime);
        expect(act, `No enclosing act for ${vo.id}`).toBeDefined();
        expect(vo.startTime + (vo.duration ?? 0)).toBeLessThanOrEqual(act!.endTime + 1e-6);
      }
    }
  });

  it('runs generate_audio.mjs CLI (voices --json & check-key) cleanly', () => {
    const scriptPath = path.join(ENGINE_ROOT, 'scripts', 'generate_audio.mjs');
    expect(fs.existsSync(scriptPath)).toBe(true);

    // Verify mirrored copies in skills/ when running inside the plugin repository
    if (fs.existsSync(path.join(PLUGIN_ROOT, 'plugin.json'))) {
      expect(fs.existsSync(path.join(PLUGIN_ROOT, 'skills', 'history-voiceover', 'scripts', 'generate_audio.mjs'))).toBe(true);
      expect(fs.existsSync(path.join(PLUGIN_ROOT, 'skills', 'history-audio', 'scripts', 'generate_audio.mjs'))).toBe(true);
    }

    const voicesRes = spawnSync(process.execPath, [scriptPath, 'voices', '--json'], {
      cwd: ENGINE_ROOT,
      encoding: 'utf8',
    });
    expect(voicesRes.status).toBe(0);
    const parsed = JSON.parse(voicesRes.stdout);
    expect(parsed.voiceCatalog).toHaveLength(30);
    expect(Object.keys(parsed.characterPresets).length).toBeGreaterThanOrEqual(30);

    const checkKeyRes = spawnSync(process.execPath, [scriptPath, 'check-key', '--json'], {
      cwd: ENGINE_ROOT,
      encoding: 'utf8',
    });
    expect([0, 1]).toContain(checkKeyRes.status);
    const keyInfo = JSON.parse(checkKeyRes.stdout);
    expect(typeof keyInfo.configured).toBe('boolean');
  });
});

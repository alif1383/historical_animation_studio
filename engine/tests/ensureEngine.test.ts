import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENGINE_ROOT = path.resolve(__dirname, '..');
const PLUGIN_ROOT = path.resolve(ENGINE_ROOT, '..');
const ENSURE_SCRIPT = path.join(PLUGIN_ROOT, 'scripts', 'ensure_engine.mjs');
const HAS_ENSURE_SCRIPT = fs.existsSync(ENSURE_SCRIPT);

const ensureMod = HAS_ENSURE_SCRIPT
  ? await import(pathToFileURL(ENSURE_SCRIPT).href)
  : null;

const genAudioMod = await import(
  pathToFileURL(path.join(ENGINE_ROOT, 'scripts', 'generate_audio.mjs')).href
);

function makeMinimalEngineFixture(dir: string, marker = 'base'): void {
  const write = (rel: string, content: string) => {
    const full = path.join(dir, ...rel.split('/'));
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, 'utf8');
  };

  write('src/engine/schema.ts', `// schema ${marker}\nexport type SceneId = string;\n`);
  write('src/scenes/index.ts', `// scenes barrel ${marker}\nexport const SHOWCASE_SCENES = [];\n`);
  write('src/ui/app.ts', `// ui app ${marker}\nexport const SCENE_REGISTRY = {};\n`);
  write('src/assets/index.ts', `export * from './characters/index';\n`);
  write('src/assets/characters/index.ts', `export const CHARACTER_SPEECH_ANCHORS = {};\n`);
  write('public/audio/base.wav', 'RIFFbase');
  write('docs/ARCHITECTURE.md', `# Architecture ${marker}\n`);
  write('exports/preexisting.mp4', 'BASE-MP4');
  write('dist/bundle.js', '/* dist should not be seeded */');
}

describe('Multi-Video Isolated Slots (--slot) & Non-Destructive Merge (--collect-from)', () => {
  it('sanitizes slot slugs safely and derives isolated slot scratch paths', () => {
    if (!ensureMod) return;

    expect(ensureMod.sanitizeSlotSlug('Emu War 1932!')).toBe('emu-war-1932');
    expect(ensureMod.sanitizeSlotSlug('../escape/path_test')).toBe('escape-path_test');
    expect(() => ensureMod.sanitizeSlotSlug('../../..')).toThrow();

    const defaultDir = ensureMod.getDefaultScratchEngineDir();
    const slotDir = ensureMod.getDefaultScratchEngineDir('Pig War 1859');
    expect(path.basename(defaultDir)).toBe('animated-history-studio');
    expect(slotDir).toContain('animated-history-studio-slots');
    expect(path.basename(slotDir)).toBe('pig-war-1859');
    expect(slotDir).not.toBe(defaultDir);
  });

  it('creates an isolated slot seeded from an open workspace without mutating it or copying exports/dist', () => {
    if (!ensureMod) return;

    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'ahs-slot-test-'));
    try {
      const mainWorkspace = path.join(tmpRoot, 'main-workspace');
      const slotDir = path.join(tmpRoot, 'slot-emu-war');
      makeMinimalEngineFixture(mainWorkspace, 'main');
      fs.writeFileSync(
        path.join(mainWorkspace, 'src', 'scenes', 'customExisting.ts'),
        'export const CUSTOM_EXISTING = true;\n',
        'utf8'
      );

      const first = ensureMod.resolveEngine({
        workspace: mainWorkspace,
        slot: 'emu-war-1932',
        scratchDir: slotDir,
      });

      expect(first.engine_dir).toBe(path.resolve(slotDir));
      expect(first.source).toBe('scaffolded_to_isolated_slot');
      expect(first.slot).toBe('emu-war-1932');
      expect(first.seed_dir).toBe(path.resolve(mainWorkspace));
      expect(first.vendor_ready).toBe(true);
      expect(fs.existsSync(path.join(slotDir, 'src', 'scenes', 'customExisting.ts'))).toBe(true);
      expect(fs.existsSync(path.join(slotDir, 'exports', 'preexisting.mp4'))).toBe(false);
      expect(fs.existsSync(path.join(slotDir, 'dist', 'bundle.js'))).toBe(false);

      // Re-resolving without --scaffold preserves slot work
      fs.writeFileSync(
        path.join(slotDir, 'src', 'scenes', 'emuWar.ts'),
        'export const EMU_WAR = true;\n',
        'utf8'
      );
      const second = ensureMod.resolveEngine({
        workspace: mainWorkspace,
        slot: 'emu-war-1932',
        scratchDir: slotDir,
      });
      expect(second.source).toBe('isolated_slot');
      expect(fs.existsSync(path.join(slotDir, 'src', 'scenes', 'emuWar.ts'))).toBe(true);
      expect(fs.existsSync(path.join(mainWorkspace, 'src', 'scenes', 'emuWar.ts'))).toBe(false);
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  it('collects leaf files & MP4 exports across multiple slots without overwriting shared barrels or conflicts', () => {
    if (!ensureMod) return;

    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'ahs-collect-test-'));
    try {
      const mainWorkspace = path.join(tmpRoot, 'main');
      const slotA = path.join(tmpRoot, 'slot-a');
      const slotB = path.join(tmpRoot, 'slot-b');
      makeMinimalEngineFixture(mainWorkspace, 'main');
      makeMinimalEngineFixture(slotA, 'main');
      makeMinimalEngineFixture(slotB, 'main');

      // Slot A unique leaf outputs + shared barrel edits + conflicting audio file
      fs.writeFileSync(path.join(slotA, 'src', 'scenes', 'emuWar.ts'), 'export const A = 1;\n');
      fs.mkdirSync(path.join(slotA, 'src', 'assets', 'characters'), { recursive: true });
      fs.writeFileSync(path.join(slotA, 'src', 'assets', 'characters', 'emu.ts'), 'export const EMU = 1;\n');
      fs.mkdirSync(path.join(slotA, 'scripts', 'sfx'), { recursive: true });
      fs.writeFileSync(path.join(slotA, 'scripts', 'sfx', 'emuBgm.mjs'), 'export const id = "emu-bgm";\n');
      fs.writeFileSync(path.join(slotA, 'public', 'audio', 'emu_line1.wav'), 'RIFF-EMU');
      fs.writeFileSync(path.join(slotA, 'public', 'audio', 'shared_collision.wav'), 'RIFF-FROM-A');
      fs.writeFileSync(path.join(slotA, 'exports', 'history-emu-war-1080p-9x16.mp4'), 'MP4-A');
      fs.writeFileSync(path.join(slotA, 'src', 'scenes', 'index.ts'), '// scenes + A\n');
      fs.writeFileSync(path.join(slotA, 'src', 'ui', 'app.ts'), '// ui + A\n');
      fs.writeFileSync(path.join(slotA, 'docs', 'ARCHITECTURE.md'), '# Architecture + A\n');

      // Slot B unique leaf outputs + shared barrel edits + conflicting audio file
      fs.writeFileSync(path.join(slotB, 'src', 'scenes', 'pigWar.ts'), 'export const B = 2;\n');
      fs.writeFileSync(path.join(slotB, 'public', 'audio', 'pig_line1.wav'), 'RIFF-PIG');
      fs.writeFileSync(path.join(slotB, 'public', 'audio', 'shared_collision.wav'), 'RIFF-FROM-B');
      fs.writeFileSync(path.join(slotB, 'exports', 'history-pig-war-1080p-9x16.mp4'), 'MP4-B');
      fs.writeFileSync(path.join(slotB, 'src', 'scenes', 'index.ts'), '// scenes + B\n');
      fs.writeFileSync(path.join(slotB, 'src', 'engine', 'schema.ts'), '// schema + B\n');

      // Run via CLI repeatable --collect-from --json
      const cli = spawnSync(
        process.execPath,
        [
          ENSURE_SCRIPT,
          '--workspace',
          mainWorkspace,
          '--collect-from',
          slotA,
          '--collect-from',
          slotB,
          '--json',
        ],
        { encoding: 'utf8' }
      );
      expect(cli.status).toBe(0);
      const summary = JSON.parse(cli.stdout);

      // Unique leaf files & MP4s copied from both slots
      const copiedRels = summary.copied.map((c: { relPath: string }) => c.relPath).sort();
      expect(copiedRels).toContain('src/scenes/emuWar.ts');
      expect(copiedRels).toContain('src/scenes/pigWar.ts');
      expect(copiedRels).toContain('src/assets/characters/emu.ts');
      expect(copiedRels).toContain('scripts/sfx/emuBgm.mjs');
      expect(copiedRels).toContain('public/audio/emu_line1.wav');
      expect(copiedRels).toContain('public/audio/pig_line1.wav');
      expect(copiedRels).toContain('exports/history-emu-war-1080p-9x16.mp4');
      expect(copiedRels).toContain('exports/history-pig-war-1080p-9x16.mp4');
      expect(summary.skipped_identical_count).toBeGreaterThan(0);

      // Shared barrels & docs are NEVER overwritten and are listed in shared_files_to_wire
      expect(fs.readFileSync(path.join(mainWorkspace, 'src', 'scenes', 'index.ts'), 'utf8')).toContain(
        'scenes barrel main'
      );
      expect(fs.readFileSync(path.join(mainWorkspace, 'src', 'ui', 'app.ts'), 'utf8')).toContain(
        'ui app main'
      );
      expect(fs.readFileSync(path.join(mainWorkspace, 'docs', 'ARCHITECTURE.md'), 'utf8')).toContain(
        '# Architecture main'
      );

      const wireMap = new Map<string, { sources: Array<{ from: string }> }>(
        summary.shared_files_to_wire.map((w: { relPath: string; sources: Array<{ from: string }> }) => [
          w.relPath,
          w,
        ])
      );
      expect(wireMap.get('src/scenes/index.ts')?.sources).toHaveLength(2);
      expect(wireMap.get('src/ui/app.ts')?.sources).toHaveLength(1);
      expect(wireMap.get('src/engine/schema.ts')?.sources).toHaveLength(1);
      expect(wireMap.get('docs/ARCHITECTURE.md')?.sources).toHaveLength(1);

      // Non-barrel collision recorded without overwriting slot A's file
      expect(summary.conflicts).toHaveLength(1);
      expect(summary.conflicts[0].relPath).toBe('public/audio/shared_collision.wav');
      expect(
        fs.readFileSync(path.join(mainWorkspace, 'public', 'audio', 'shared_collision.wav'), 'utf8')
      ).toBe('RIFF-FROM-A');
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  it('writes generate_audio plugin config atomically without leaving temp files', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ahs-cfg-test-'));
    try {
      const { configPath } = genAudioMod.writePluginConfig({ testFlag: true }, tmpDir);
      expect(fs.existsSync(configPath)).toBe(true);
      const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      expect(parsed.testFlag).toBe(true);
      const leftoverTmps = fs.readdirSync(tmpDir).filter((name: string) => name.endsWith('.tmp'));
      expect(leftoverTmps).toHaveLength(0);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

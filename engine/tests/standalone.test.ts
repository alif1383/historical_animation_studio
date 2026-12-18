import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getUniqueRegisteredScenes, SCENE_REGISTRY } from '../src/ui/app';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENGINE_ROOT = path.resolve(__dirname, '..');
const PLUGIN_ROOT = path.resolve(ENGINE_ROOT, '..');
const IN_PLUGIN_REPO = fs.existsSync(path.join(PLUGIN_ROOT, 'plugin.json'));

describe('Standalone Runtime, Plugin Manifest & Bundled Vendor Tooling', () => {
  it('registers both showcase scenes in SCENE_REGISTRY and plugin.json has valid metadata', () => {
    const unique = getUniqueRegisteredScenes();
    expect(unique.map((s) => s.id)).toEqual([
      'zimmermann-telegram',
      'warsaw-airlift-1944',
      'great-hedge-of-india-1869',
      'kettle-war-1784',
      'qilin-giraffe-1414',
      'lobster-war-1961',
      'persian-royal-road-500bc',
      'nepal-carried-cars-1922',
      'britain-window-tax-1696',
      'morocco-us-treaty-1777',
      'whisky-war-1973',
      'emu-war-1932',
      'st-louis-marathon-1904',
      'samurai-rome-1613',
    ]);
    expect(SCENE_REGISTRY['zimmermann']).toBeDefined();
    expect(SCENE_REGISTRY['warsaw']).toBeDefined();
    expect(SCENE_REGISTRY['great-hedge']).toBeDefined();
    expect(SCENE_REGISTRY['kettle-war']).toBeDefined();
    expect(SCENE_REGISTRY['qilin-giraffe']).toBeDefined();
    expect(SCENE_REGISTRY['lobster-war']).toBeDefined();
    expect(SCENE_REGISTRY['persian-royal-road']).toBeDefined();
    expect(SCENE_REGISTRY['nepal-carried-cars']).toBeDefined();
    expect(SCENE_REGISTRY['britain-window-tax']).toBeDefined();
    expect(SCENE_REGISTRY['morocco-us-treaty']).toBeDefined();
    expect(SCENE_REGISTRY['whisky-war']).toBeDefined();
    expect(SCENE_REGISTRY['emu-war']).toBeDefined();
    expect(SCENE_REGISTRY['st-louis-marathon']).toBeDefined();
    expect(SCENE_REGISTRY['samurai-rome']).toBeDefined();

    if (IN_PLUGIN_REPO) {
      const pluginJsonPath = path.join(PLUGIN_ROOT, 'plugin.json');
      const pluginJson = JSON.parse(fs.readFileSync(pluginJsonPath, 'utf8'));
      expect(pluginJson.name).toBe('animated-history-studio');
      expect(pluginJson.displayName).toBe('Animated History Studio');
      expect(pluginJson.logo).toBe('assets/logo.svg');
      expect(Array.isArray(pluginJson.suggestedPrompts)).toBe(true);
      expect(pluginJson.suggestedPrompts).toHaveLength(3);
    }
  });

  it('verifies ensure_engine.mjs --in-place --json reports vendor_ready:true', () => {
    const ensureScript = path.join(PLUGIN_ROOT, 'scripts', 'ensure_engine.mjs');
    if (!fs.existsSync(ensureScript)) {
      // In a scaffolded standalone workspace, verify bundled vendor/ files directly
      expect(fs.existsSync(path.join(ENGINE_ROOT, 'vendor', 'typescript', 'lib', 'tsc.js'))).toBe(true);
      expect(fs.existsSync(path.join(ENGINE_ROOT, 'vendor', 'mp4-muxer', 'mp4-muxer.mjs'))).toBe(true);
      expect(fs.existsSync(path.join(ENGINE_ROOT, 'vendor', 'isomorphic-git', 'index.mjs'))).toBe(true);
      return;
    }
    const res = spawnSync(process.execPath, [ensureScript, '--in-place', '--json'], {
      cwd: ENGINE_ROOT,
      encoding: 'utf8',
    });
    expect(res.status).toBe(0);
    const info = JSON.parse(res.stdout);
    expect(info.vendor_ready).toBe(true);
    expect(info.source).toBe('bundled_engine_in_place');
  });

  it('verifies vcs.mjs check reports valid git backend and isomorphic-git fallback', () => {
    const vcsScript = path.join(ENGINE_ROOT, 'scripts', 'vcs.mjs');
    const res = spawnSync(process.execPath, [vcsScript, 'check', '--dir', ENGINE_ROOT], {
      cwd: ENGINE_ROOT,
      encoding: 'utf8',
    });
    expect(res.status).toBe(0);
    const info = JSON.parse(res.stdout);
    expect(typeof info.backend).toBe('string');
    expect(typeof info.nativeGitAvailable).toBe('boolean');

    const isoRes = spawnSync(
      process.execPath,
      [vcsScript, 'check', '--force-isomorphic', '--dir', ENGINE_ROOT],
      { cwd: ENGINE_ROOT, encoding: 'utf8' }
    );
    expect(isoRes.status).toBe(0);
    const isoInfo = JSON.parse(isoRes.stdout);
    expect(isoInfo.backend).toBe('isomorphic-git');
  });
});

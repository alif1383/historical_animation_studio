#!/usr/bin/env node
/**
 * ensure_engine.mjs — 100% Standalone Zero-Dependency Engine Scaffolder, Syncer & Asset Promoter.
 *
 * Runs on Antigravity's built-in `agy-node` (or standard `node`) with ZERO
 * external dependencies (no `pnpm`, `npm`, `python`, or `git` required).
 *
 * Resolution Order (Option A — Isolated Per-Conversation Scratch Default):
 * 1. Existing History Studio Workspace:
 *    If `--workspace <dir>` (or `process.cwd()`) already contains
 *    `src/engine/schema.ts` (and is not `<plugin-root>/engine`), sync any
 *    missing `vendor/` or `scripts/` files from `<plugin-root>/engine/`
 *    without overwriting existing user scenes/characters/exports, and use
 *    that workspace directly (`source: 'workspace'`).
 * 2. Explicit New Project Scaffold (`--workspace <dir> --scaffold`):
 *    If `--scaffold` is explicitly passed with a target `--workspace <dir>`,
 *    copy the full `<plugin-root>/engine/` into `<dir>`
 *    (`source: 'scaffolded_from_bundled_engine'`).
 * 3. In-Place Plugin Mode (`--in-place`):
 *    If `--in-place` is explicitly passed, use `<plugin-root>/engine/` directly.
 * 4. Default — Per-Conversation Scratch Workspace (`<appDataDir>/brain/<conversation-id>/scratch/animated-history-studio`):
 *    When a conversation is started without any project/workspace open (or the
 *    open folder is not a History Studio project), automatically copy the full
 *    `<plugin-root>/engine/` into `<appDataDir>/brain/<conversation-id>/scratch/animated-history-studio`
 *    so each conversation has its own 100% isolated workspace.
 * 5. Isolated Multi-Video Slot Mode (`--slot <slug>`):
 *    Creates or reuses an isolated per-video engine directory under
 *    `<appDataDir>/brain/<conversation-id>/scratch/animated-history-studio-slots/<slug>`
 *    (or explicit `--scratch <dir>`), seeded from `--workspace <dir>` when it is
 *    already a valid engine root, or from `<plugin-root>/engine/` otherwise.
 *    This lets N parallel `history-video-director` subagents build and export
 *    independent videos simultaneously with zero file collisions.
 * 6. Non-Destructive Multi-Video Collection (`--collect-from <slotDir>` repeatable):
 *    Collects new leaf files (`src/`, `public/`, `scripts/sfx/`, `tests/`,
 *    `exports/`, `docs/`) from one or more isolated slot workspaces back into
 *    `--workspace <mainWorkspace>` without overwriting existing differing files.
 *    Modified shared barrels/registries/docs are reported in
 *    `shared_files_to_wire[]` and unexpected differing non-barrel files in
 *    `conflicts[]` for clean orchestrator integration.
 * 7. Asset Promotion Mode (`--promote-from <workspace>`):
 *    Promotes created characters, props, scenes, audio files, SFX modules, map
 *    data, docs, and tests back into `<plugin-root>/engine/` and syncs docs
 *    into `skills/history-audio`, `skills/history-voiceover`, and `skills/history-map`.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = path.resolve(__dirname, '..');

function isEngineRoot(dir) {
  return Boolean(dir) && fs.existsSync(path.join(dir, 'src', 'engine', 'schema.ts'));
}

const BUNDLED_ENGINE_DIR = isEngineRoot(path.join(PLUGIN_ROOT, 'engine'))
  ? path.join(PLUGIN_ROOT, 'engine')
  : PLUGIN_ROOT;

const SKIP_DIRS = new Set(['node_modules', 'dist', 'exports', '.git', '__pycache__']);
const COLLECT_SKIP_DIRS = new Set(['node_modules', 'dist', '.git', 'vendor', '__pycache__']);
export const COLLECT_SUBDIRS = [
  'src',
  'public',
  path.join('scripts', 'sfx'),
  'tests',
  'exports',
  'docs',
];
export const SHARED_INTEGRATION_FILES = new Set([
  'src/engine/schema.ts',
  'src/scenes/index.ts',
  'src/ui/app.ts',
  'src/main.ts',
  'src/theme/tokens.ts',
  'src/assets/index.ts',
  'src/assets/characters/index.ts',
  'src/assets/characters/types.ts',
  'src/assets/characters/shared.ts',
  'src/assets/backdrops/index.ts',
  'src/assets/backdrops/types.ts',
  'src/assets/props/index.ts',
  'src/assets/props/types.ts',
  'src/assets/flags.ts',
  'src/audio/sfx/index.ts',
  'src/audio/voices.ts',
  'scripts/sfx/index.mjs',
  'src/map/data/worldCities.ts',
  'src/map/mapRenderer.ts',
  'tests/audio.test.ts',
]);
const PROMOTE_SUBDIRS = [
  'src',
  'public',
  'docs',
  'tests',
  'scripts',
];
const ALWAYS_UPDATE_FILES = new Set([
  'package.json',
  'tsconfig.json',
]);

function hasModularAssets(dir) {
  return (
    fs.existsSync(path.join(dir, 'src', 'assets', 'characters', 'historicalSoldier.ts')) ||
    fs.existsSync(path.join(dir, 'src', 'assets', 'flags.ts'))
  );
}

function hasVendorBundle(dir) {
  return (
    fs.existsSync(path.join(dir, 'vendor', 'typescript', 'lib', 'typescript.js')) &&
    fs.existsSync(path.join(dir, 'vendor', 'mp4-muxer', 'mp4-muxer.mjs')) &&
    fs.existsSync(path.join(dir, 'vendor', 'isomorphic-git', 'index.mjs')) &&
    fs.existsSync(path.join(dir, 'scripts', 'studio-cli.mjs'))
  );
}

export function sanitizeSlotSlug(slug) {
  const raw = String(slug || '').trim().toLowerCase();
  const cleaned = raw
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!cleaned) {
    throw new Error(
      `Invalid --slot identifier "${slug}". Provide a non-empty alphanumeric or kebab-case slug.`
    );
  }
  return cleaned;
}

export function getDefaultScratchEngineDir(slot = null) {
  const appDataDir =
    process.env.ANTIGRAVITY_APP_DATA_DIR ||
    path.join(os.homedir(), '.gemini', 'antigravity');
  const conversationId =
    process.env.ANTIGRAVITY_CONVERSATION_ID || 'default-session';
  if (slot) {
    const cleanSlot = sanitizeSlotSlug(slot);
    return path.resolve(
      appDataDir,
      'brain',
      conversationId,
      'scratch',
      'animated-history-studio-slots',
      cleanSlot
    );
  }
  return path.resolve(
    appDataDir,
    'brain',
    conversationId,
    'scratch',
    'animated-history-studio'
  );
}

function copyVendorFastSync(srcVendorDir, destVendorDir) {
  if (!fs.existsSync(srcVendorDir)) return false;
  fs.mkdirSync(destVendorDir, { recursive: true });
  for (const entry of fs.readdirSync(srcVendorDir, { withFileTypes: true })) {
    const srcPath = path.join(srcVendorDir, entry.name);
    const destPath = path.join(destVendorDir, entry.name);
    if (entry.isDirectory()) {
      copyVendorFastSync(srcPath, destPath);
    } else if (entry.isFile()) {
      if (fs.existsSync(destPath)) {
        try {
          const s = fs.statSync(srcPath);
          const d = fs.statSync(destPath);
          if (
            (s.ino && d.ino && s.ino === d.ino) ||
            (s.size === d.size && Math.abs(s.mtimeMs - d.mtimeMs) < 1000)
          ) {
            continue;
          }
          fs.unlinkSync(destPath);
        } catch {
          // Proceed to recreate
        }
      }
      try {
        // Hardlinks use 0 extra bytes on same volume and are 100% immune to recursive rmSync traversing junctions
        fs.linkSync(srcPath, destPath);
      } catch {
        // Cross-volume (EXDEV) or restricted FS: fall back cleanly to copyFileSync
        try {
          fs.copyFileSync(srcPath, destPath);
        } catch {
          // Ignore locked read-only file if identical
        }
      }
    }
  }
  return true;
}

export { copyVendorFastSync };

function copyTreeSync(srcDir, destDir, overwrite = true, copiedFiles = null, options = {}) {
  const { fastVendorFrom = null } = options;
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);

    if (entry.isDirectory()) {
      if (entry.name === 'vendor' && fastVendorFrom) {
        if (copyVendorFastSync(fastVendorFrom, destPath)) {
          continue;
        }
      }
      const forceDir = entry.name === 'vendor' || entry.name === 'scripts';
      copyTreeSync(srcPath, destPath, overwrite || forceDir, copiedFiles, options);
    } else if (entry.isFile()) {
      if (overwrite || !fs.existsSync(destPath) || ALWAYS_UPDATE_FILES.has(entry.name)) {
        try {
          fs.copyFileSync(srcPath, destPath);
          if (copiedFiles) copiedFiles.push(destPath);
        } catch {
          // Ignore read-only file lock if identical
        }
      }
    }
  }
}

function ensureExportsKeep(dir) {
  fs.mkdirSync(path.join(dir, 'exports'), { recursive: true });
}

function toPosixRelPath(rootDir, fullPath) {
  return path.relative(rootDir, fullPath).split(path.sep).join('/');
}

function isSharedIntegrationFile(relPosix) {
  return SHARED_INTEGRATION_FILES.has(relPosix) || relPosix.startsWith('docs/');
}

function filesAreIdentical(fileA, fileB) {
  const statA = fs.statSync(fileA);
  const statB = fs.statSync(fileB);
  if (statA.size !== statB.size) return false;
  return Buffer.compare(fs.readFileSync(fileA), fs.readFileSync(fileB)) === 0;
}

function walkAdditiveFiles(dir, outFiles) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (COLLECT_SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkAdditiveFiles(full, outFiles);
    } else if (entry.isFile()) {
      outFiles.push(full);
    }
  }
}

/**
 * Deterministically collects new additive files (`src/`, `public/`,
 * `scripts/sfx/`, `tests/`, `exports/`, `docs/`) from one or more isolated
 * per-video slot workspaces back into `toWorkspace` WITHOUT ever overwriting
 * existing differing files.
 *
 * - Missing in `toWorkspace`: copied cleanly into `toWorkspace` (`copied[]`).
 * - Present & byte-identical: skipped (`skipped_identical_count`).
 * - Present & differs:
 *   - Known shared barrels/registries/docs -> `shared_files_to_wire[]`
 *   - Any other file -> `conflicts[]`
 */
export function collectFromWorkspaces({
  fromWorkspaces = [],
  toWorkspace = null,
} = {}) {
  const sources = (Array.isArray(fromWorkspaces) ? fromWorkspaces : [fromWorkspaces])
    .filter(Boolean)
    .map((dir) => path.resolve(dir));

  if (sources.length === 0) {
    throw new Error('collectFromWorkspaces requires at least one --collect-from directory.');
  }

  const destRoot = path.resolve(toWorkspace || getDefaultScratchEngineDir());
  if (!isEngineRoot(destRoot)) {
    throw new Error(`Target workspace is not a valid History Studio engine directory: ${destRoot}`);
  }

  const copied = [];
  let skippedIdenticalCount = 0;
  const sharedWireMap = new Map();
  const conflicts = [];
  const normalizedSources = [];

  for (const srcRoot of sources) {
    if (!isEngineRoot(srcRoot)) {
      throw new Error(`Source slot workspace is not a valid History Studio engine directory: ${srcRoot}`);
    }
    if (srcRoot.toLowerCase() === destRoot.toLowerCase()) {
      continue;
    }
    normalizedSources.push(srcRoot);

    const candidateFiles = [];
    for (const sub of COLLECT_SUBDIRS) {
      walkAdditiveFiles(path.join(srcRoot, sub), candidateFiles);
    }

    for (const srcFile of candidateFiles) {
      const relPosix = toPosixRelPath(srcRoot, srcFile);
      const destFile = path.join(destRoot, ...relPosix.split('/'));

      if (!fs.existsSync(destFile)) {
        fs.mkdirSync(path.dirname(destFile), { recursive: true });
        fs.copyFileSync(srcFile, destFile);
        copied.push({
          from: srcRoot,
          relPath: relPosix,
          destPath: destFile,
        });
      } else if (filesAreIdentical(srcFile, destFile)) {
        skippedIdenticalCount += 1;
      } else if (isSharedIntegrationFile(relPosix)) {
        let entry = sharedWireMap.get(relPosix);
        if (!entry) {
          entry = {
            relPath: relPosix,
            targetPath: destFile,
            sources: [],
          };
          sharedWireMap.set(relPosix, entry);
        }
        entry.sources.push({ from: srcRoot, sourcePath: srcFile });
      } else {
        conflicts.push({
          relPath: relPosix,
          existingPath: destFile,
          incomingPath: srcFile,
          from: srcRoot,
        });
      }
    }
  }

  ensureExportsKeep(destRoot);

  return {
    target_workspace: destRoot,
    from_workspaces: normalizedSources,
    copied_count: copied.length,
    copied,
    skipped_identical_count: skippedIdenticalCount,
    shared_files_to_wire: Array.from(sharedWireMap.values()),
    conflicts,
  };
}

/**
 * Promotes assets (characters, backdrops, props, scenes, map extensions, audio
 * files in `public/`, modular SFX in `src/audio/` & `scripts/sfx/`, `docs/`, and
 * `tests/`) from a workspace or conversation `scratch/` directory back into
 * `<plugin-root>/engine/` and syncs catalogs/scripts to `skills/history-audio`,
 * `skills/history-voiceover`, and `skills/history-map`.
 */
export function promoteAssetsToPlugin({
  fromWorkspace,
  targetPluginRoot = PLUGIN_ROOT,
} = {}) {
  const srcRoot = path.resolve(fromWorkspace || getDefaultScratchEngineDir());
  if (!isEngineRoot(srcRoot)) {
    throw new Error(`Source workspace is not a valid History Studio engine directory: ${srcRoot}`);
  }

  const destPluginRoot = path.resolve(targetPluginRoot);
  const destEngineDir = path.join(destPluginRoot, 'engine');
  fs.mkdirSync(destEngineDir, { recursive: true });

  const promotedFiles = [];
  for (const sub of PROMOTE_SUBDIRS) {
    const srcSub = path.join(srcRoot, sub);
    const destSub = path.join(destEngineDir, sub);
    if (fs.existsSync(srcSub)) {
      copyTreeSync(srcSub, destSub, true, promotedFiles);
    }
  }

  const catalogSyncTargets = [
    { doc: 'AUDIO_CATALOG.md', skill: 'history-audio', refFile: 'audio-catalog.md' },
    { doc: 'VOICE_CATALOG.md', skill: 'history-voiceover', refFile: 'voice-catalog.md' },
    { doc: 'MAP_CATALOG.md', skill: 'history-map', refFile: 'map-catalog.md' },
  ];

  for (const item of catalogSyncTargets) {
    const srcDoc = path.join(srcRoot, 'docs', item.doc);
    const skillRefDir = path.join(destPluginRoot, 'skills', item.skill, 'references');
    if (fs.existsSync(srcDoc) && fs.existsSync(path.join(destPluginRoot, 'skills', item.skill))) {
      fs.mkdirSync(skillRefDir, { recursive: true });
      const destRef = path.join(skillRefDir, item.refFile);
      fs.copyFileSync(srcDoc, destRef);
      promotedFiles.push(destRef);
    }
  }

  const srcGenAudio = path.join(srcRoot, 'scripts', 'generate_audio.mjs');
  if (fs.existsSync(srcGenAudio)) {
    for (const skillName of ['history-audio', 'history-voiceover']) {
      const skillDir = path.join(destPluginRoot, 'skills', skillName);
      if (fs.existsSync(skillDir)) {
        const destScriptDir = path.join(skillDir, 'scripts');
        fs.mkdirSync(destScriptDir, { recursive: true });
        const destScript = path.join(destScriptDir, 'generate_audio.mjs');
        fs.copyFileSync(srcGenAudio, destScript);
        promotedFiles.push(destScript);
      }
    }
  }

  const srcYtUpload = path.join(srcRoot, 'scripts', 'youtube_upload.mjs');
  const ytSkillDir = path.join(destPluginRoot, 'skills', 'history-youtube-upload');
  if (fs.existsSync(srcYtUpload) && fs.existsSync(ytSkillDir)) {
    const destYtScriptDir = path.join(ytSkillDir, 'scripts');
    fs.mkdirSync(destYtScriptDir, { recursive: true });
    const destYtScript = path.join(destYtScriptDir, 'youtube_upload.mjs');
    fs.copyFileSync(srcYtUpload, destYtScript);
    promotedFiles.push(destYtScript);
  }

  return {
    promoted_from: srcRoot,
    promoted_to_engine: destEngineDir,
    files_synced_count: promotedFiles.length,
  };
}

export function resolveEngine({
  workspace = null,
  scaffold = false,
  inPlace = false,
  scratchDir = null,
  slot = null,
} = {}) {
  if (!isEngineRoot(BUNDLED_ENGINE_DIR)) {
    throw new Error(`Bundled engine not found at ${BUNDLED_ENGINE_DIR}`);
  }

  if (inPlace) {
    ensureExportsKeep(BUNDLED_ENGINE_DIR);
    return {
      engine_dir: BUNDLED_ENGINE_DIR,
      source: 'bundled_engine_in_place',
      bundled_engine_dir: BUNDLED_ENGINE_DIR,
      vendor_ready: hasVendorBundle(BUNDLED_ENGINE_DIR),
    };
  }

  const candidateWorkspace = workspace ? path.resolve(workspace) : path.resolve(process.cwd());
  const isCandidateBundled =
    candidateWorkspace.toLowerCase() === BUNDLED_ENGINE_DIR.toLowerCase() ||
    candidateWorkspace.toLowerCase() === PLUGIN_ROOT.toLowerCase();

  if (slot) {
    const cleanSlot = sanitizeSlotSlug(slot);
    const targetSlotDir = scratchDir
      ? path.resolve(scratchDir)
      : getDefaultScratchEngineDir(cleanSlot);
    const seedDir =
      !isCandidateBundled && isEngineRoot(candidateWorkspace)
        ? candidateWorkspace
        : BUNDLED_ENGINE_DIR;

    if (targetSlotDir.toLowerCase() === seedDir.toLowerCase()) {
      throw new Error(
        `Isolated slot directory cannot match seed workspace directory: ${targetSlotDir}`
      );
    }

    const alreadyScaffoldedInSlot = isEngineRoot(targetSlotDir);
    const bundledVendorDir = path.join(BUNDLED_ENGINE_DIR, 'vendor');
    const copyOpts = { fastVendorFrom: bundledVendorDir };
    copyTreeSync(seedDir, targetSlotDir, !alreadyScaffoldedInSlot || scaffold, null, copyOpts);
    if (seedDir !== BUNDLED_ENGINE_DIR && !hasVendorBundle(targetSlotDir)) {
      copyTreeSync(BUNDLED_ENGINE_DIR, targetSlotDir, false, null, copyOpts);
    }
    ensureExportsKeep(targetSlotDir);

    return {
      engine_dir: targetSlotDir,
      source:
        alreadyScaffoldedInSlot && !scaffold
          ? 'isolated_slot'
          : 'scaffolded_to_isolated_slot',
      slot: cleanSlot,
      seed_dir: seedDir,
      bundled_engine_dir: BUNDLED_ENGINE_DIR,
      vendor_ready: hasVendorBundle(targetSlotDir),
    };
  }

  if (!isCandidateBundled && isEngineRoot(candidateWorkspace) && !scaffold) {
    copyTreeSync(BUNDLED_ENGINE_DIR, candidateWorkspace, !hasModularAssets(candidateWorkspace));
    ensureExportsKeep(candidateWorkspace);
    return {
      engine_dir: candidateWorkspace,
      source: 'workspace',
      bundled_engine_dir: BUNDLED_ENGINE_DIR,
      vendor_ready: hasVendorBundle(candidateWorkspace),
    };
  }

  if (scaffold && workspace && !isCandidateBundled) {
    copyTreeSync(BUNDLED_ENGINE_DIR, candidateWorkspace, true);
    ensureExportsKeep(candidateWorkspace);
    return {
      engine_dir: candidateWorkspace,
      source: 'scaffolded_from_bundled_engine',
      bundled_engine_dir: BUNDLED_ENGINE_DIR,
      vendor_ready: hasVendorBundle(candidateWorkspace),
    };
  }

  const targetScratchDir = scratchDir
    ? path.resolve(scratchDir)
    : getDefaultScratchEngineDir();

  const alreadyScaffoldedInScratch = isEngineRoot(targetScratchDir);
  const scratchCopyOpts = { fastVendorFrom: path.join(BUNDLED_ENGINE_DIR, 'vendor') };
  if (alreadyScaffoldedInScratch && !scaffold) {
    copyTreeSync(BUNDLED_ENGINE_DIR, targetScratchDir, false, null, scratchCopyOpts);
  } else {
    copyTreeSync(BUNDLED_ENGINE_DIR, targetScratchDir, true, null, scratchCopyOpts);
  }
  ensureExportsKeep(targetScratchDir);

  return {
    engine_dir: targetScratchDir,
    source: alreadyScaffoldedInScratch && !scaffold
      ? 'conversation_scratch'
      : 'scaffolded_to_conversation_scratch',
    bundled_engine_dir: BUNDLED_ENGINE_DIR,
    vendor_ready: hasVendorBundle(targetScratchDir),
  };
}

function main() {
  const args = process.argv.slice(2);
  let workspace = null;
  let scaffold = false;
  let inPlace = false;
  let scratchDir = null;
  let slot = null;
  const collectFrom = [];
  let promoteFrom = null;
  let promoteTarget = null;
  let jsonOut = false;

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--workspace' && args[i + 1]) {
      workspace = args[++i];
    } else if (a === '--scratch' && args[i + 1]) {
      scratchDir = args[++i];
    } else if (a === '--slot' && args[i + 1]) {
      slot = args[++i];
    } else if (a === '--collect-from' && args[i + 1]) {
      collectFrom.push(args[++i]);
    } else if (a === '--promote-from' && args[i + 1]) {
      promoteFrom = args[++i];
    } else if (a === '--promote-target' && args[i + 1]) {
      promoteTarget = args[++i];
    } else if (a === '--scaffold') {
      scaffold = true;
    } else if (a === '--in-place') {
      inPlace = true;
    } else if (a === '--json') {
      jsonOut = true;
    }
  }

  if (collectFrom.length > 0) {
    const summary = collectFromWorkspaces({
      fromWorkspaces: collectFrom,
      toWorkspace: workspace || getDefaultScratchEngineDir(),
    });
    if (jsonOut) {
      console.log(JSON.stringify(summary, null, 2));
    } else {
      console.log(
        `Collected ${summary.copied_count} new files into ${summary.target_workspace} ` +
          `(skipped ${summary.skipped_identical_count} identical, ` +
          `${summary.shared_files_to_wire.length} shared file(s) to wire, ` +
          `${summary.conflicts.length} conflict(s))`
      );
      if (summary.shared_files_to_wire.length > 0) {
        console.log('Shared files to wire manually:');
        for (const item of summary.shared_files_to_wire) {
          console.log(`  - ${item.relPath} (modified in ${item.sources.length} slot(s))`);
        }
      }
      if (summary.conflicts.length > 0) {
        console.log('Conflicts detected (not overwritten):');
        for (const c of summary.conflicts) {
          console.log(`  - ${c.relPath} (from ${c.from})`);
        }
      }
    }
    return;
  }

  if (promoteFrom) {
    const promo = promoteAssetsToPlugin({
      fromWorkspace: promoteFrom,
      targetPluginRoot: promoteTarget || PLUGIN_ROOT,
    });
    if (jsonOut) {
      console.log(JSON.stringify(promo, null, 2));
    } else {
      console.log(
        `Promoted ${promo.files_synced_count} files from ${promo.promoted_from} to plugin engine at ${promo.promoted_to_engine}`
      );
    }
    return;
  }

  const result = resolveEngine({ workspace, scaffold, inPlace, scratchDir, slot });
  if (jsonOut) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(
      `Engine ready at: ${result.engine_dir} (source: ${result.source}, vendor_ready: ${result.vendor_ready})`
    );
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}

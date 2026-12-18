#!/usr/bin/env node
/**
 * Animated History Studio Zero-Dependency CLI (`scripts/studio-cli.mjs`)
 *
 * Runs entirely on Antigravity's built-in `agy-node` (or standard `node`)
 * using ONLY the pre-bundled pure-JS modules in `vendor/`:
 *   - `vendor/typescript/lib/tsc.js` & `typescript.js`
 *   - `vendor/mp4-muxer/mp4-muxer.mjs`
 *   - `vendor/vitest-shim/index.mjs`
 *
 * Commands:
 *   agy-node scripts/studio-cli.mjs typecheck
 *   agy-node scripts/studio-cli.mjs test [filter]
 *   agy-node scripts/studio-cli.mjs build
 *   agy-node scripts/studio-cli.mjs dev [--port 5176]
 *   agy-node scripts/studio-cli.mjs context [--theme <tag>] [--json]
 *   agy-node scripts/studio-cli.mjs lint [--scene <id> | --all] [--json]
 *   agy-node scripts/studio-cli.mjs snapshot [--scene <id>] [--grid 3x2|4x2|2x2] [--times t1,t2,...] [--no-safe-zone] [--out <png>] [--json]
 *   agy-node scripts/studio-cli.mjs export [--scene <id>] [--resolution 1080p|720p|1080p-landscape|720p-landscape] [--footage <actId>] [--watermark "<text>"]
 *   agy-node scripts/studio-cli.mjs upload [--scene <id> | --file <mp4>] [--resolution 1080p|720p] [--watermark "<text>"] [--title ...] [--privacy private|unlisted|public] [--dry-run]
 *   agy-node scripts/studio-cli.mjs youtube <check-auth|set-client|login|logout|inspect|upload> [options]
 */

import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { register, createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ENGINE_ROOT = path.resolve(__dirname, '..');
const DEFAULT_PORT = 5176;
const require = createRequire(import.meta.url);
const ts = require(path.join(ENGINE_ROOT, 'vendor', 'typescript', 'lib', 'typescript.js'));

// ---------------------------------------------------------------------------
// 1. Typecheck (`tsc --noEmit`)
// ---------------------------------------------------------------------------
function runTypecheck() {
  const tscPath = path.join(ENGINE_ROOT, 'vendor', 'typescript', 'lib', 'tsc.js');
  const tsconfigPath = path.join(ENGINE_ROOT, 'tsconfig.json');
  const res = spawnSync(process.execPath, [tscPath, '--noEmit', '-p', tsconfigPath], {
    cwd: ENGINE_ROOT,
    stdio: 'inherit',
    env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
  });
  return res.status === 0;
}

// ---------------------------------------------------------------------------
// 2. Unit & Integration Test Runner (Vitest-compatible)
// ---------------------------------------------------------------------------
function collectTestFiles(dir, filter = '', out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectTestFiles(full, filter, out);
    } else if (entry.isFile() && entry.name.endsWith('.test.ts')) {
      if (!filter || full.toLowerCase().includes(filter.toLowerCase())) {
        out.push(full);
      }
    }
  }
  return out;
}

async function runSuiteRecursive(suite, ancestorBeforeEach = [], ancestorAfterEach = []) {
  let passed = 0;
  let failed = 0;
  const failures = [];

  for (const fn of suite.beforeAll) await fn();

  const curBeforeEach = [...ancestorBeforeEach, ...suite.beforeEach];
  const curAfterEach = [...suite.afterEach, ...ancestorAfterEach];

  for (const t of suite.tests) {
    try {
      for (const bf of curBeforeEach) await bf();
      await t.fn();
      for (const af of curAfterEach) await af();
      passed++;
    } catch (err) {
      failed++;
      failures.push({ suite: suite.name, test: t.name, error: err });
    }
  }

  for (const child of suite.suites) {
    const sub = await runSuiteRecursive(child, curBeforeEach, curAfterEach);
    passed += sub.passed;
    failed += sub.failed;
    failures.push(...sub.failures);
  }

  for (const fn of suite.afterAll) await fn();

  return { passed, failed, failures };
}

let tsLoaderRegistered = false;
function ensureTsLoaderRegistered() {
  if (!tsLoaderRegistered) {
    register(pathToFileURL(path.join(__dirname, 'ts-loader-hooks.mjs')).href);
    tsLoaderRegistered = true;
  }
}

async function runTests(filterArg = '') {
  ensureTsLoaderRegistered();
  const vitestShimUrl = pathToFileURL(
    path.join(ENGINE_ROOT, 'vendor', 'vitest-shim', 'index.mjs')
  ).href;
  const { registeredSuites, resetRegisteredSuites } = await import(vitestShimUrl);

  const testFiles = collectTestFiles(path.join(ENGINE_ROOT, 'tests'), filterArg).sort();
  if (testFiles.length === 0) {
    console.error('No test files found in tests/.');
    return false;
  }

  console.log(`\n RUN  Animated History Studio Test Runner (${ENGINE_ROOT})\n`);
  const startAll = Date.now();
  let totalFilesPassed = 0;
  let totalFilesFailed = 0;
  let totalTestsPassed = 0;
  let totalTestsFailed = 0;
  const allFailures = [];

  for (const file of testFiles) {
    resetRegisteredSuites();
    const relFile = path.relative(ENGINE_ROOT, file).replace(/\\/g, '/');
    const t0 = Date.now();
    await import(pathToFileURL(file).href);

    let filePassed = 0;
    let fileFailed = 0;
    for (const suite of registeredSuites) {
      const res = await runSuiteRecursive(suite);
      filePassed += res.passed;
      fileFailed += res.failed;
      for (const f of res.failures) {
        allFailures.push({ file: relFile, ...f });
      }
    }
    const elapsed = Date.now() - t0;
    totalTestsPassed += filePassed;
    totalTestsFailed += fileFailed;

    if (fileFailed === 0) {
      totalFilesPassed++;
      console.log(` ✓ ${relFile} (${filePassed} tests) ${elapsed}ms`);
    } else {
      totalFilesFailed++;
      console.log(` ✗ ${relFile} (${filePassed} passed, ${fileFailed} failed) ${elapsed}ms`);
    }
  }

  const totalDuration = ((Date.now() - startAll) / 1000).toFixed(2);
  console.log(
    `\n Test Files  ${totalFilesPassed} passed (${totalFilesPassed + totalFilesFailed})`
  );
  console.log(`      Tests  ${totalTestsPassed} passed (${totalTestsPassed + totalTestsFailed})`);
  console.log(`   Duration  ${totalDuration}s\n`);

  if (allFailures.length > 0) {
    for (const f of allFailures) {
      console.error(`FAIL ${f.file} > ${f.suite} > ${f.test}`);
      console.error(`  ${f.error?.stack || f.error}\n`);
    }
    return false;
  }
  return true;
}

// ---------------------------------------------------------------------------
// 3. Browser Module Transpiler & Import Resolver (for `dev` and `build`)
// ---------------------------------------------------------------------------
function resolveLocalModuleFile(fromFile, specifier) {
  const baseDir = path.dirname(fromFile);
  const targetBase = specifier.startsWith('/')
    ? path.join(ENGINE_ROOT, specifier)
    : path.resolve(baseDir, specifier);

  const candidates = [
    targetBase,
    `${targetBase}.ts`,
    `${targetBase}.mjs`,
    `${targetBase}.js`,
    path.join(targetBase, 'index.ts'),
    path.join(targetBase, 'index.mjs'),
    path.join(targetBase, 'index.js'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) {
      return c;
    }
  }
  return null;
}

function rewriteBrowserImports(jsCode, sourceFilePath, forBuild = false) {
  const rewriteSpec = (spec) => {
    if (spec === 'mp4-muxer') {
      return '/__vendor/mp4-muxer.mjs';
    }
    if (spec.startsWith('./') || spec.startsWith('../') || spec.startsWith('/src/')) {
      const resolved = resolveLocalModuleFile(sourceFilePath, spec);
      if (resolved) {
        let webPath = '/' + path.relative(ENGINE_ROOT, resolved).replace(/\\/g, '/');
        if (forBuild && webPath.endsWith('.ts')) {
          webPath = webPath.slice(0, -3) + '.js';
        }
        return webPath;
      }
    }
    return spec;
  };

  return jsCode
    .replace(
      /(from\s+['"])([^'"]+)(['"])/g,
      (_m, pre, spec, post) => `${pre}${rewriteSpec(spec)}${post}`
    )
    .replace(
      /(import\s*\(\s*['"])([^'"]+)(['"]\s*\))/g,
      (_m, pre, spec, post) => `${pre}${rewriteSpec(spec)}${post}`
    );
}

function transpileTsForBrowser(filePath, forBuild = false) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const out = ts.transpileModule(raw, {
    fileName: filePath,
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      isolatedModules: true,
      sourceMap: false,
    },
  });
  return rewriteBrowserImports(out.outputText, filePath, forBuild);
}

// ---------------------------------------------------------------------------
// 4. Production Build (`build`: typecheck + emit `dist/`)
// ---------------------------------------------------------------------------
function copyDirRecursive(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function buildSrcTree(srcDir, distSrcDir) {
  fs.mkdirSync(distSrcDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    if (entry.isDirectory()) {
      buildSrcTree(srcPath, path.join(distSrcDir, entry.name));
    } else if (entry.isFile() && entry.name.endsWith('.ts') && !entry.name.endsWith('.d.ts')) {
      const jsCode = transpileTsForBrowser(srcPath, true);
      const outName = entry.name.slice(0, -3) + '.js';
      fs.writeFileSync(path.join(distSrcDir, outName), jsCode, 'utf8');
    }
  }
}

function cleanDirContents(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      cleanDirContents(full);
    } else {
      try {
        fs.unlinkSync(full);
      } catch {
        // Ignore locked file; will be overwritten if needed
      }
    }
  }
}

function runBuild() {
  console.log('[build] Running strict TypeScript check (tsc --noEmit)...');
  if (!runTypecheck()) {
    console.error('[build] TypeScript check failed.');
    return false;
  }

  const distDir = path.join(ENGINE_ROOT, 'dist');
  fs.mkdirSync(distDir, { recursive: true });
  cleanDirContents(distDir);
  fs.mkdirSync(path.join(distDir, '__vendor'), { recursive: true });

  copyDirRecursive(path.join(ENGINE_ROOT, 'public'), distDir);

  fs.copyFileSync(
    path.join(ENGINE_ROOT, 'vendor', 'mp4-muxer', 'mp4-muxer.mjs'),
    path.join(distDir, '__vendor', 'mp4-muxer.mjs')
  );

  buildSrcTree(path.join(ENGINE_ROOT, 'src'), path.join(distDir, 'src'));

  const indexHtml = fs
    .readFileSync(path.join(ENGINE_ROOT, 'index.html'), 'utf8')
    .replace('src="/src/main.ts"', 'src="/src/main.js"');
  fs.writeFileSync(path.join(distDir, 'index.html'), indexHtml, 'utf8');

  console.log(`[build] Successfully built Animated History Studio to ${distDir}`);
  return true;
}

// ---------------------------------------------------------------------------
// 5. Dev Server (`dev`: HTTP server on :5176 + TS transpiler + /__studio/*)
// ---------------------------------------------------------------------------
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
  '.mp4': 'video/mp4',
};

function createStudioHttpServer(callbacks = {}) {
  const { onExportSaved, onExportError, onSnapshotSaved, snapshotOutPath } = callbacks;
  return http.createServer((req, res) => {
    const parsedUrl = new URL(req.url || '/', 'http://localhost');
    const pathname = decodeURIComponent(parsedUrl.pathname);

    // 1. POST /__studio/save-export middleware (saves MP4 to <engine-root>/exports/)
    if (req.method === 'POST' && pathname === '/__studio/save-export') {
      const rawFilename =
        req.headers['x-export-filename'] ||
        parsedUrl.searchParams.get('filename') ||
        'export.mp4';
      const safeFilename = path
        .basename(String(rawFilename))
        .replace(/[^a-zA-Z0-9._\-]/g, '_');
      const exportsDir = path.join(ENGINE_ROOT, 'exports');
      fs.mkdirSync(exportsDir, { recursive: true });
      const savedPath = path.join(exportsDir, safeFilename);

      const chunks = [];
      req.on('data', (chunk) => chunks.push(chunk));
      req.on('end', () => {
        try {
          const buf = Buffer.concat(chunks);
          fs.writeFileSync(savedPath, buf);
          const normalizedPath = savedPath.replace(/\\/g, '/');
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              ok: true,
              savedPath: normalizedPath,
            })
          );
          if (typeof onExportSaved === 'function') {
            onExportSaved(normalizedPath, buf.length);
          }
        } catch (err) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, error: String(err) }));
          if (typeof onExportError === 'function') {
            onExportError(String(err));
          }
        }
      });
      return;
    }

    // 1b. POST /__studio/export-error notification from browser
    if (req.method === 'POST' && pathname === '/__studio/export-error') {
      const chunks = [];
      req.on('data', (chunk) => chunks.push(chunk));
      req.on('end', () => {
        const msg = Buffer.concat(chunks).toString('utf8');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true }));
        if (typeof onExportError === 'function') {
          onExportError(msg || 'Unknown browser export error');
        }
      });
      return;
    }

    // 1c. POST /__studio/generate-speech (Google AI Studio Gemini TTS proxy)
    if (req.method === 'POST' && pathname === '/__studio/generate-speech') {
      const chunks = [];
      req.on('data', (chunk) => chunks.push(chunk));
      req.on('end', async () => {
        try {
          const payload = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
          const rawFilename = String(payload.filename || 'voiceover.wav');
          const safeFilename = path
            .basename(rawFilename.endsWith('.wav') ? rawFilename : `${rawFilename}.wav`)
            .replace(/[^a-zA-Z0-9._\-]/g, '_');
          const outPath = path.join(ENGINE_ROOT, 'public', 'audio', safeFilename);
          const genMod = await import('./generate_audio.mjs');
          const cliArgs =
            payload.mode === 'multi'
              ? [
                  'dialogue',
                  '--text',
                  String(payload.text || ''),
                  '--speakers',
                  String(payload.speakers || ''),
                  '--styles',
                  String(payload.styles || ''),
                  '--model',
                  String(payload.model || 'gemini-3.8-flash-tts'),
                  '--out',
                  outPath,
                ]
              : [
                  'tts',
                  '--text',
                  String(payload.text || ''),
                  '--voice',
                  String(payload.voice || ''),
                  '--character',
                  String(payload.character || ''),
                  '--style',
                  String(payload.style || ''),
                  '--model',
                  String(payload.model || 'gemini-3.8-flash-tts'),
                  '--out',
                  outPath,
                ];
          if (payload.apiKey) {
            cliArgs.push('--api-key', String(payload.apiKey));
          }
          const result = await genMod.runCli(cliArgs);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              ok: true,
              url: `/audio/${safeFilename}`,
              savedPath: outPath.replace(/\\/g, '/'),
              durationSec: result?.durationSec ?? 0,
              source: result?.source ?? 'unknown',
            })
          );
        } catch (err) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, error: err instanceof Error ? err.message : String(err) }));
        }
      });
      return;
    }

    // 1d. GET /__studio/snapshot-page & POST /__studio/save-snapshot (1-image QA contact sheet)
    if (req.method === 'GET' && pathname === '/__studio/snapshot-page') {
      const html = `<!doctype html>
<html>
<head><meta charset="utf-8"><title>Studio Snapshot</title></head>
<body style="margin:0;background:#0F172A;">
<script type="module">
import { SCENE_REGISTRY } from '/src/ui/app.ts';
import { evaluateAndRenderScene } from '/src/engine/renderer.ts';

async function rasterizeSvg(svgMarkup, width, height) {
  const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.decoding = 'async';
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error('SVG failed to rasterize (invalid XML or attribute)'));
      img.src = url;
    });
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);
    return c;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function pickRepresentativeTimes(scene, count) {
  const dur = Math.max(0.2, Number(scene.durationSec || 10));
  const acts = Array.isArray(scene.acts) ? scene.acts : [];
  if (acts.length === 0) {
    return Array.from({ length: count }, (_, i) =>
      Number(((dur * (i + 0.5)) / count).toFixed(2))
    );
  }
  const chosen = [];
  if (acts.length >= count) {
    for (let i = 0; i < count; i++) {
      const idx = Math.min(acts.length - 1, Math.floor((i * acts.length) / count));
      const a = acts[idx];
      const mid = (Number(a.startTime || 0) + Number(a.endTime || dur)) / 2;
      chosen.push(Number(Math.min(dur - 0.05, Math.max(0.05, mid)).toFixed(2)));
    }
    return chosen;
  }
  // Allocate slots proportionally across acts (at least 1 per act)
  const slotsPerAct = acts.map(() => 1);
  let remaining = count - acts.length;
  const actDurs = acts.map((a) => Math.max(0.1, Number(a.endTime || dur) - Number(a.startTime || 0)));
  while (remaining > 0) {
    let bestIdx = 0;
    let bestRatio = -1;
    for (let i = 0; i < acts.length; i++) {
      const ratio = actDurs[i] / slotsPerAct[i];
      if (ratio > bestRatio) {
        bestRatio = ratio;
        bestIdx = i;
      }
    }
    slotsPerAct[bestIdx] += 1;
    remaining -= 1;
  }
  for (let i = 0; i < acts.length; i++) {
    const a = acts[i];
    const s = Number(a.startTime || 0);
    const e = Number(a.endTime || dur);
    const n = slotsPerAct[i];
    for (let k = 0; k < n; k++) {
      const frac = (k + 0.5) / n;
      const t = s + (e - s) * frac;
      chosen.push(Number(Math.min(dur - 0.05, Math.max(0.05, t)).toFixed(2)));
    }
  }
  return chosen.slice(0, count).sort((a, b) => a - b);
}

(async () => {
  try {
    const q = new URLSearchParams(location.search);
    const sceneKey = q.get('scene') || 'zimmermann-telegram';
    const scene = SCENE_REGISTRY[sceneKey];
    if (!scene) throw new Error('Scene not found in SCENE_REGISTRY: ' + sceneKey);

    const gridStr = (q.get('grid') || '3x2').toLowerCase();
    const gm = gridStr.match(/^(\\d+)x(\\d+)$/);
    const cols = gm ? Math.max(1, Math.min(5, Number(gm[1]))) : 3;
    const rows = gm ? Math.max(1, Math.min(4, Number(gm[2]))) : 2;
    const total = cols * rows;
    const showSafeZone = q.get('safe_zone') !== '0';

    const timesParam = q.get('times');
    const times = timesParam
      ? timesParam.split(',').map((s) => Number(s.trim())).filter((n) => Number.isFinite(n)).slice(0, total)
      : pickRepresentativeTimes(scene, total);

    const tileW = 360;
    const tileH = 640;
    const headerH = 30;
    const pad = 8;
    const outW = cols * tileW + (cols + 1) * pad;
    const outH = rows * (tileH + headerH) + (rows + 1) * pad;

    const sheet = document.createElement('canvas');
    sheet.width = outW;
    sheet.height = outH;
    const ctx = sheet.getContext('2d');
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, outW, outH);

    for (let i = 0; i < times.length; i++) {
      const t = times[i];
      const col = i % cols;
      const row = Math.floor(i / cols);
      const ox = pad + col * (tileW + pad);
      const oy = pad + row * (tileH + headerH + pad);

      const { svg, frame } = evaluateAndRenderScene(scene, t, {
        showSafeZoneOverlay: showSafeZone,
        enableMapRelief: true,
      });
      const tileCanvas = await rasterizeSvg(svg, tileW, tileH);

      ctx.fillStyle = '#1E293B';
      ctx.fillRect(ox, oy, tileW, headerH);
      ctx.fillStyle = '#FFD426';
      ctx.font = 'bold 14px system-ui, sans-serif';
      const actLabel = (frame?.activeAct?.title || '').slice(0, 28);
      ctx.fillText('t=' + t.toFixed(2) + 's  ' + actLabel, ox + 10, oy + 20);
      ctx.drawImage(tileCanvas, ox, oy + headerH, tileW, tileH);
    }

    const pngBlob = await new Promise((resolve, reject) => {
      sheet.toBlob((b) => (b ? resolve(b) : reject(new Error('Failed to encode snapshot PNG'))), 'image/png');
    });
    const resp = await fetch('/__studio/save-snapshot', {
      method: 'POST',
      headers: {
        'Content-Type': 'image/png',
        'x-snapshot-meta': JSON.stringify({ sceneId: scene.id, grid: cols + 'x' + rows, timestamps: times, width: outW, height: outH }),
      },
      body: pngBlob,
    });
    if (!resp.ok) throw new Error('Snapshot save failed HTTP ' + resp.status);
  } catch (err) {
    await fetch('/__studio/export-error', {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: err instanceof Error ? err.message : String(err),
    });
  }
})();
</script>
</body>
</html>`;
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      });
      res.end(html);
      return;
    }

    if (req.method === 'POST' && pathname === '/__studio/save-snapshot') {
      const chunks = [];
      req.on('data', (chunk) => chunks.push(chunk));
      req.on('end', () => {
        try {
          const buf = Buffer.concat(chunks);
          const targetPath = snapshotOutPath || path.join(ENGINE_ROOT, 'exports', 'snapshot.png');
          fs.mkdirSync(path.dirname(targetPath), { recursive: true });
          fs.writeFileSync(targetPath, buf);
          let meta = {};
          try {
            meta = JSON.parse(String(req.headers['x-snapshot-meta'] || '{}'));
          } catch {}
          const normalizedPath = targetPath.replace(/\\/g, '/');
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: true, savedPath: normalizedPath }));
          if (typeof onSnapshotSaved === 'function') {
            onSnapshotSaved(normalizedPath, buf.length, meta);
          }
        } catch (err) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, error: String(err) }));
          if (typeof onExportError === 'function') {
            onExportError(String(err));
          }
        }
      });
      return;
    }

    // 2. Serve bundled vendor mp4-muxer
    if (pathname === '/__vendor/mp4-muxer.mjs') {
      const muxerFile = path.join(ENGINE_ROOT, 'vendor', 'mp4-muxer', 'mp4-muxer.mjs');
      res.writeHead(200, {
        'Content-Type': 'application/javascript; charset=utf-8',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      });
      res.end(fs.readFileSync(muxerFile));
      return;
    }

    // 3. Serve index.html for root
    if (pathname === '/' || pathname === '/index.html') {
      const html = fs.readFileSync(path.join(ENGINE_ROOT, 'index.html'), 'utf8');
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      });
      res.end(html);
      return;
    }

    // 4. Serve /src/**/* TypeScript modules (transpiled on the fly)
    if (pathname.startsWith('/src/')) {
      const resolved = resolveLocalModuleFile(ENGINE_ROOT, pathname);
      if (resolved && resolved.endsWith('.ts')) {
        try {
          const js = transpileTsForBrowser(resolved, false);
          res.writeHead(200, {
            'Content-Type': 'application/javascript; charset=utf-8',
            'Cache-Control': 'no-store, no-cache, must-revalidate',
          });
          res.end(js);
          return;
        } catch (err) {
          res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end(String(err));
          return;
        }
      }
    }

    // 5. Serve static files from public/ or root exports/
    const publicCandidate = path.join(ENGINE_ROOT, 'public', pathname);
    const rootCandidate = path.join(ENGINE_ROOT, pathname);
    const staticFile =
      fs.existsSync(publicCandidate) && fs.statSync(publicCandidate).isFile()
        ? publicCandidate
        : fs.existsSync(rootCandidate) && fs.statSync(rootCandidate).isFile()
          ? rootCandidate
          : null;

    if (staticFile) {
      const ext = path.extname(staticFile).toLowerCase();
      const mime = MIME_TYPES[ext] || 'application/octet-stream';
      res.writeHead(200, {
        'Content-Type': mime,
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      });
      res.end(fs.readFileSync(staticFile));
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`Not Found: ${pathname}`);
  });
}

function startDevServer(port = DEFAULT_PORT) {
  const server = createStudioHttpServer();
  server.listen(port, '127.0.0.1', () => {
    console.log(`\n  Animated History Studio Dev Server ready!`);
    console.log(`  ➜  Local:   http://localhost:${port}/`);
    console.log(`  ➜  Engine:  ${ENGINE_ROOT}\n`);
  });
}

// ---------------------------------------------------------------------------
// 6. Headless CLI Video Export (`export --scene <id> [--resolution 1080p|720p|1080p-landscape|720p-landscape]`)
// ---------------------------------------------------------------------------
function findHeadlessBrowserBinary() {
  const envBin = process.env.HISTORY_BROWSER_BIN || process.env.PICTURE_BOOK_BROWSER_BIN;
  if (envBin && fs.existsSync(envBin)) {
    return envBin;
  }

  const localAppData = process.env.LOCALAPPDATA || '';
  const programFiles = process.env.PROGRAMFILES || 'C:\\Program Files';
  const programFilesX86 = process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)';

  const candidates = [
    path.join(programFilesX86, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    path.join(programFiles, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    localAppData ? path.join(localAppData, 'Microsoft', 'Edge', 'Application', 'msedge.exe') : '',
    path.join(programFiles, 'Google', 'Chrome', 'Application', 'chrome.exe'),
    path.join(programFilesX86, 'Google', 'Chrome', 'Application', 'chrome.exe'),
    localAppData ? path.join(localAppData, 'Google', 'Chrome', 'Application', 'chrome.exe') : '',
    path.join(programFiles, 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe'),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/microsoft-edge',
    '/usr/bin/brave-browser',
  ].filter(Boolean);

  for (const bin of candidates) {
    if (fs.existsSync(bin)) {
      return bin;
    }
  }
  return null;
}

function getArgValue(args, flag, defaultVal = '') {
  const idx = args.indexOf(flag);
  if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith('--')) {
    return args[idx + 1];
  }
  const eq = args.find((a) => a.startsWith(`${flag}=`));
  if (eq) {
    return eq.slice(flag.length + 1);
  }
  return defaultVal;
}

async function runHeadlessExportInternal(args) {
  if (args.includes('--help') || args.includes('-h')) {
    printUsage();
    return { ok: true, savedPath: null };
  }
  const sceneId = getArgValue(args, '--scene', '') || 'zimmermann-telegram';
  const resolution = getArgValue(args, '--resolution', '1080p');
  const speedArg = getArgValue(args, '--speed', '1.25');
  const speedNum = Number(speedArg);
  const speed = Number.isFinite(speedNum) && speedNum > 0 ? String(Math.max(0.5, Math.min(2.0, speedNum))) : '1.25';
  const footage = getArgValue(args, '--footage', '');
  const watermark = getArgValue(args, '--watermark', '');
  const timeoutSec = Number(getArgValue(args, '--timeout', '180')) || 180;

  const browserBin = findHeadlessBrowserBinary();
  if (!browserBin) {
    console.error(
      '[export] Could not locate a local Chromium/Edge browser binary for CLI export. ' +
        `Set HISTORY_BROWSER_BIN or use the Antigravity built-in browser subagent on http://localhost:${DEFAULT_PORT}/?scene=` +
        encodeURIComponent(sceneId) +
        '&auto_export=1&resolution=' +
        encodeURIComponent(resolution) +
        (watermark ? `&watermark=${encodeURIComponent(watermark)}` : '')
    );
    return { ok: false, savedPath: null };
  }

  let resolveExport;
  let rejectExport;
  const exportPromise = new Promise((resolve, reject) => {
    resolveExport = resolve;
    rejectExport = reject;
  });

  const server = createStudioHttpServer({
    onExportSaved: (savedPath, sizeBytes) => {
      resolveExport({ savedPath, sizeBytes });
    },
    onExportError: (errMsg) => {
      rejectExport(new Error(errMsg));
    },
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;

  const query = new URLSearchParams({
    scene: sceneId,
    auto_export: '1',
    resolution,
    speed,
  });
  if (footage) query.set('footage', footage);
  if (watermark) query.set('watermark', watermark);

  const exportUrl = `http://127.0.0.1:${port}/?${query.toString()}`;
  const tempProfile = fs.mkdtempSync(path.join(os.tmpdir(), `history-cli-export-${process.pid}-`));
  const aspectLabel = resolution.includes('landscape') ? '16:9' : '9:16';

  console.log(`[export] Rendering scene="${sceneId}" (${resolution} ${aspectLabel} @ ${speed}x) in headless mode...`);
  console.log(`[export] Browser engine: ${path.basename(browserBin)}`);

  const startTime = Date.now();
  const browserProc = spawn(
    browserBin,
    [
      '--headless=new',
      '--no-sandbox',
      '--remote-debugging-port=0',
      '--autoplay-policy=no-user-gesture-required',
      '--no-first-run',
      '--no-default-browser-check',
      `--user-data-dir=${tempProfile}`,
      exportUrl,
    ],
    { stdio: 'ignore' }
  );

  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`Timed out after ${timeoutSec}s waiting for video export.`));
    }, timeoutSec * 1000);
  });

  try {
    const { savedPath, sizeBytes } = await Promise.race([exportPromise, timeoutPromise]);
    clearTimeout(timer);
    const elapsedSec = ((Date.now() - startTime) / 1000).toFixed(1);
    const mb = (sizeBytes / (1024 * 1024)).toFixed(2);
    console.log(`[export] Export complete in ${elapsedSec}s (${mb} MB)`);
    console.log(`[export] Saved MP4: ${savedPath}`);
    console.log(`[export] Link: [${path.basename(savedPath)}](file:///${savedPath})`);
    return { ok: true, savedPath };
  } catch (err) {
    clearTimeout(timer);
    console.error(`[export] Failed: ${err instanceof Error ? err.message : String(err)}`);
    return { ok: false, savedPath: null };
  } finally {
    try {
      browserProc.kill();
    } catch {}
    server.close();
    try {
      fs.rmSync(tempProfile, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
    } catch {
      const cleanupTimer = setTimeout(() => {
        try {
          fs.rmSync(tempProfile, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
        } catch {}
      }, 300);
      cleanupTimer.unref?.();
    }
  }
}

async function runHeadlessExport(args) {
  const res = await runHeadlessExportInternal(args);
  return res.ok;
}

// ---------------------------------------------------------------------------
// 7. YouTube Shorts Upload Wrapper (`upload` & `youtube <subcommand>`)
// ---------------------------------------------------------------------------
function buildExpectedExportFilePath(sceneId, resolution = '1080p', footage = '') {
  const safeScene = sceneId.replace(/[^a-zA-Z0-9_-]/g, '-');
  const safeFootage = footage ? `-${footage.replace(/[^a-zA-Z0-9_-]/g, '-')}` : '';
  const aspectTag = resolution.includes('landscape') ? '16x9' : '9x16';
  return path.join(
    ENGINE_ROOT,
    'exports',
    `history-${safeScene}${safeFootage}-${resolution}-${aspectTag}.mp4`
  );
}

async function resolveSceneMetadata(sceneId) {
  if (!sceneId) return null;
  try {
    ensureTsLoaderRegistered();
    const scenesModule = await import(
      pathToFileURL(path.join(ENGINE_ROOT, 'src', 'scenes', 'index.ts')).href
    );
    const scenes = Array.isArray(scenesModule.SHOWCASE_SCENES)
      ? scenesModule.SHOWCASE_SCENES
      : [];
    const found = scenes.find((s) => s && s.id === sceneId);
    if (!found) return null;
    const descParts = [];
    if (found.subtitle) descParts.push(String(found.subtitle));
    if (found.dateLabel) descParts.push(`Historical Era: ${found.dateLabel}`);
    return {
      id: found.id,
      title: String(found.title || found.id),
      description: descParts.join('\n\n'),
    };
  } catch {
    return null;
  }
}

function hasFlag(args, flag) {
  return args.includes(flag) || args.some((a) => a.startsWith(`${flag}=`));
}

function inferSceneIdFromFilename(filePath) {
  const base = path.basename(filePath, path.extname(filePath));
  const match = base.match(
    /^history-(.+?)-(?:1080p|720p|1080p-landscape|720p-landscape)-(?:9x16|16x9)$/i
  );
  return match ? match[1] : '';
}

function printUsage() {
  console.log(`Animated History Studio CLI

Commands:
  studio-cli.mjs context [--theme <tag>] [--json]
  studio-cli.mjs lint [--scene <id> | --all] [--json]
  studio-cli.mjs snapshot [--scene <id>] [--grid 3x2|4x2|2x2] [--times t1,t2,...] [--no-safe-zone] [--out <png>] [--json]
  studio-cli.mjs typecheck
  studio-cli.mjs test [filter]
  studio-cli.mjs build
  studio-cli.mjs dev [--port 5176]
  studio-cli.mjs export [--scene <id>] [--resolution 1080p|720p|1080p-landscape|720p-landscape] [--speed <rate>] [--footage <actId>] [--watermark "<text>"] [--timeout <sec>]
  studio-cli.mjs upload [--scene <id> | --file <mp4>] [options]
  studio-cli.mjs youtube <check-auth|set-client|login|logout|inspect|upload> [options]

Export options:
  --scene <id>          Scene ID to export (default: zimmermann-telegram)
  --resolution <res>    1080p | 720p | 1080p-landscape | 720p-landscape (default: 1080p)
  --speed <rate>        Export playback speed multiplier 0.5-2.0, pitch-preserved (default: 1.25)
  --footage <actId>     Export only a single story act
  --watermark "<text>"  Burn in a bottom-right watermark (or "off"/"false" to disable)
  --timeout <sec>       Headless export timeout in seconds (default: 180)`);
}

function printUploadUsage() {
  console.log(`Usage:
  studio-cli.mjs upload [--scene <id> | --file <mp4>] [options]
  studio-cli.mjs youtube <check-auth|set-client|login|logout|inspect|upload> [options]

Wrapper options (upload):
  --file <mp4>          Path to an existing .mp4 file
  --scene <id>          Scene ID to export/upload (default: zimmermann-telegram)
  --resolution <res>    1080p | 720p | 1080p-landscape | 720p-landscape (default: 1080p)
  --speed <rate>        Export playback speed multiplier 0.5-2.0, pitch-preserved (default: 1.25)
  --footage <actId>     Optional footage act filter for headless export
  --watermark "<text>"  Burn in a bottom-right watermark during auto-export
  --timeout <sec>       Headless export timeout in seconds (default: 180)
  --skip-export         Fail instead of auto-exporting if expected .mp4 is missing

YouTube options (upload / youtube upload):
  --title <text>        Video title (auto-filled from scene metadata; appends #Shorts unless --no-shorts-tag)
  --description <text>  Video description (auto-filled from scene subtitle & era)
  --tags <csv>          Comma-separated tags
  --privacy <mode>      private | unlisted | public (default: private)
  --category <id>       YouTube category ID (default: 27 Education)
  --made-for-kids <b >  true | false (default: false)
  --publish-at <iso>    Scheduled ISO-8601 publish timestamp
  --thumbnail <path>    Optional PNG/JPEG custom thumbnail path
  --no-shorts-tag       Do not auto-append #Shorts
  --chunk-mb <n>        Resumable upload chunk size in MB (default: 8)
  --dry-run             Validate & inspect MP4 without uploading bytes
  --config-dir <dir>    Override auth config directory
  --json                Output structured JSON`);
}

async function runUploadCommand(args) {
  const { runCli } = await import('./youtube_upload.mjs');
  if (args.includes('--help') || args.includes('-h')) {
    printUploadUsage();
    return 0;
  }

  let explicitFile = getArgValue(args, '--file', '');
  const positionalMp4 = !explicitFile
    ? args.find((a) => !a.startsWith('-') && a.toLowerCase().endsWith('.mp4')) || ''
    : '';
  if (!explicitFile && positionalMp4) {
    explicitFile = positionalMp4;
  }

  const explicitScene = getArgValue(args, '--scene', '');
  const sceneId = explicitScene || (explicitFile ? inferSceneIdFromFilename(explicitFile) : 'zimmermann-telegram');
  const resolution = getArgValue(args, '--resolution', '1080p');
  const speed = getArgValue(args, '--speed', '1.25');
  const footage = getArgValue(args, '--footage', '');
  const watermark = getArgValue(args, '--watermark', '');
  const timeout = getArgValue(args, '--timeout', '180');
  const skipExport = args.includes('--skip-export');
  const jsonOut = args.includes('--json');

  let targetMp4Path = explicitFile
    ? path.resolve(explicitFile)
    : buildExpectedExportFilePath(sceneId || 'zimmermann-telegram', resolution, footage);

  if (!explicitFile && !fs.existsSync(targetMp4Path)) {
    if (skipExport) {
      const msg = `Exported MP4 not found at ${targetMp4Path} (--skip-export set). Run "studio-cli.mjs export --scene ${sceneId} --resolution ${resolution}" first.`;
      if (jsonOut) {
        console.log(JSON.stringify({ ok: false, error: msg }, null, 2));
      } else {
        console.error(`[upload] ${msg}`);
      }
      return 1;
    }
    const exportArgs = ['--scene', sceneId || 'zimmermann-telegram', '--resolution', resolution, '--speed', speed, '--timeout', timeout];
    if (footage) exportArgs.push('--footage', footage);
    if (watermark) exportArgs.push('--watermark', watermark);
    const exp = await runHeadlessExportInternal(exportArgs);
    if (!exp.ok) {
      return 1;
    }
    if (exp.savedPath) {
      targetMp4Path = exp.savedPath;
    }
  }

  const wrapperValueFlags = new Set(['--file', '--scene', '--resolution', '--speed', '--footage', '--watermark', '--timeout']);
  const wrapperBoolFlags = new Set(['--skip-export']);
  const forwardedArgs = [];
  for (let i = 0; i < args.length; i++) {
    const token = args[i];
    if (token === positionalMp4) continue;
    if (wrapperBoolFlags.has(token)) continue;
    if (wrapperValueFlags.has(token)) {
      i++;
      continue;
    }
    let matchedEq = false;
    for (const vf of wrapperValueFlags) {
      if (token.startsWith(`${vf}=`)) {
        matchedEq = true;
        break;
      }
    }
    if (matchedEq) continue;
    forwardedArgs.push(token);
  }

  const sceneMeta = await resolveSceneMetadata(sceneId);
  if (sceneMeta) {
    if (!hasFlag(forwardedArgs, '--title') && sceneMeta.title) {
      forwardedArgs.push('--title', sceneMeta.title);
    }
    if (!hasFlag(forwardedArgs, '--description') && sceneMeta.description) {
      forwardedArgs.push('--description', sceneMeta.description);
    }
  }

  try {
    await runCli(['upload', targetMp4Path, ...forwardedArgs]);
    return 0;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (jsonOut) {
      console.log(JSON.stringify({ ok: false, error: msg }, null, 2));
    } else {
      console.error(`[upload] ${msg}`);
    }
    return 1;
  }
}

// ---------------------------------------------------------------------------
// 8. Zero-Token Compact Context (`context`), Scene Linter (`lint`) & Contact-Sheet QA (`snapshot`)
// ---------------------------------------------------------------------------
function parseUnionLiteralsFromSchema(schemaText, typeName) {
  const re = new RegExp(`export\\s+type\\s+${typeName}\\s*=([\\s\\S]*?);`);
  const m = schemaText.match(re);
  if (!m) return [];
  const out = [];
  for (const hit of m[1].matchAll(/'([^']+)'/g)) {
    out.push(hit[1]);
  }
  return out;
}

async function runContextCommand(args) {
  ensureTsLoaderRegistered();
  const theme = getArgValue(args, '--theme', '').trim().toLowerCase();
  const schemaText = fs.readFileSync(path.join(ENGINE_ROOT, 'src', 'engine', 'schema.ts'), 'utf8');

  const [tokensMod, flagsMod, sfxMod, voicesMod, scenesMod] = await Promise.all([
    import(pathToFileURL(path.join(ENGINE_ROOT, 'src', 'theme', 'tokens.ts')).href),
    import(pathToFileURL(path.join(ENGINE_ROOT, 'src', 'assets', 'flags.ts')).href),
    import(pathToFileURL(path.join(ENGINE_ROOT, 'src', 'audio', 'sfx', 'index.ts')).href),
    import(pathToFileURL(path.join(ENGINE_ROOT, 'src', 'audio', 'voices.ts')).href),
    import(pathToFileURL(path.join(ENGINE_ROOT, 'src', 'scenes', 'index.ts')).href),
  ]);

  const allClips = Array.isArray(sfxMod.AUDIO_CLIP_CATALOG) ? sfxMod.AUDIO_CLIP_CATALOG : [];
  const clips = theme
    ? allClips.filter((c) => {
        const hay = `${c.id} ${c.title} ${c.description} ${(c.themes || []).join(' ')}`.toLowerCase();
        return hay.includes(theme);
      })
    : allClips;

  const allPresets = Array.isArray(voicesMod.CHARACTER_VOICE_PRESET_CATALOG)
    ? voicesMod.CHARACTER_VOICE_PRESET_CATALOG
    : [];
  const coreNarratorIds = new Set(['shorts_narrator', 'documentary_narrator']);
  const presets = theme
    ? allPresets.filter((p) => {
        if (coreNarratorIds.has(p.character)) return true;
        const hay = `${p.character} ${p.description || ''} ${p.accentAffinity || ''} ${(p.themes || []).join(' ')}`.toLowerCase();
        return hay.includes(theme);
      })
    : allPresets;

  const TOKENS = tokensMod.TOKENS;
  const payload = {
    stage: {
      width: TOKENS.canvas.width,
      height: TOKENS.canvas.height,
      fps: TOKENS.timing.fps,
      mouthFps: TOKENS.timing.mouthFps,
    },
    safeZone: TOKENS.safeZone,
    backdrops: parseUnionLiteralsFromSchema(schemaText, 'BackdropKind'),
    characters: parseUnionLiteralsFromSchema(schemaText, 'CharacterKind'),
    props: parseUnionLiteralsFromSchema(schemaText, 'PropKind'),
    helmets: parseUnionLiteralsFromSchema(schemaText, 'HelmetStyle'),
    armPoses: parseUnionLiteralsFromSchema(schemaText, 'ArmPose'),
    expressions: parseUnionLiteralsFromSchema(schemaText, 'CharacterExpression'),
    proceduralSfx: parseUnionLiteralsFromSchema(schemaText, 'AudioCueKind'),
    flagCount: Array.isArray(flagsMod.FLAG_CODES) ? flagsMod.FLAG_CODES.length : 0,
    flags: Array.isArray(flagsMod.FLAG_CODES) ? Array.from(flagsMod.FLAG_CODES) : [],
    audioClips: (clips.length > 0 ? clips : allClips).map((c) => ({
      id: c.id,
      src: c.src,
      cat: c.category,
      dur: c.durationSec,
      vol: c.defaultVolume,
    })),
    voicePresets: (presets.length > 0 ? presets : allPresets.slice(0, 12)).map((p) => ({
      character: p.character,
      voice: p.voice,
      gender: p.gender,
      roughness: p.roughness,
    })),
    scenes: (scenesMod.SHOWCASE_SCENES || []).map((s) => ({
      id: s.id,
      dur: s.durationSec,
      title: s.title,
    })),
  };

  console.log(hasFlag(args, '--pretty') ? JSON.stringify(payload, null, 2) : JSON.stringify(payload));
  return 0;
}

async function lintSingleScene(scene, { evaluateAndRenderScene, readWavInfo }) {
  const errors = [];
  const warnings = [];

  if (!scene || typeof scene.durationSec !== 'number' || scene.durationSec <= 0) {
    errors.push('Scene must have a positive numeric durationSec.');
  }
  if (!Array.isArray(scene.acts) || scene.acts.length === 0) {
    errors.push('Scene must define at least one act in acts[].');
  }
  if (!Array.isArray(scene.nodes) || scene.nodes.length === 0) {
    errors.push('Scene must define at least one node in nodes[].');
  }

  // 1. Disallow overhead speechText bubbles on character nodes/keyframes
  for (const node of scene.nodes || []) {
    if (node.type === 'character' && typeof node.speechText === 'string' && node.speechText.trim()) {
      errors.push(`Character node "${node.id}" has non-empty speechText (use bottom-center yellow subtitles instead).`);
    }
  }
  for (const track of scene.timeline || []) {
    for (const kf of track.keyframes || []) {
      if (typeof kf.speechText === 'string' && kf.speechText.trim()) {
        errors.push(`Track "${track.nodeId}" at t=${kf.time}s sets speechText (use bottom-center yellow subtitles instead).`);
      }
    }
  }

  // 2. Verify audioClips exist on disk & capture voiceover windows
  const voiceWindows = [];
  for (const clip of scene.audioClips || []) {
    const src = String(clip.src || '');
    const clipStart = Number(clip.startTime || 0);
    if (clipStart < 0) {
      errors.push(`AudioClip "${clip.id || src}" has negative startTime=${clipStart}.`);
    }
    let measuredDur = null;
    if (src.startsWith('/audio/')) {
      const diskPath = path.join(ENGINE_ROOT, 'public', ...src.replace(/^\/+/, '').split('/'));
      if (!fs.existsSync(diskPath)) {
        errors.push(`Missing audio file on disk for clip "${clip.id || src}": ${diskPath}`);
      } else {
        const info = readWavInfo(diskPath);
        if (info && info.durationSec > 0) {
          measuredDur = info.durationSec;
        }
      }
    }
    const effectiveDur =
      typeof clip.duration === 'number' && clip.duration > 0
        ? clip.duration
        : measuredDur || 0;
    const isBgm = /bgm/i.test(src) || /bgm/i.test(String(clip.id || '')) || (clip.volume ?? 1) < 0.45;
    if (!isBgm && effectiveDur > 0) {
      voiceWindows.push({
        id: clip.id || src,
        start: clipStart,
        end: clipStart + effectiveDur,
      });
    }
    if (effectiveDur > 0 && clipStart + effectiveDur > scene.durationSec + 0.6) {
      warnings.push(
        `AudioClip "${clip.id || src}" extends past scene.durationSec (${(clipStart + effectiveDur).toFixed(2)}s > ${scene.durationSec}s).`
      );
    }
  }

  // 3. Subtitle hygiene: zero fillers, chunk length, and strict overlap with voiceover windows
  const FILLER_RE = /\b(?:uh+|um+|er+|hmm+)\b/i;
  for (const sub of scene.subtitles || []) {
    const text = String(sub.text || '').trim();
    if (!text) {
      errors.push(`Empty SubtitleCue at t=${sub.startTime}s.`);
      continue;
    }
    if (sub.endTime <= sub.startTime) {
      errors.push(`SubtitleCue "${text}" has endTime <= startTime (${sub.startTime}..${sub.endTime}).`);
    }
    if (FILLER_RE.test(text)) {
      errors.push(`SubtitleCue "${text}" at t=${sub.startTime}s contains forbidden filler disfluency.`);
    }
    const wordCount = text.split(/\s+/).filter(Boolean).length;
    if (wordCount > 5) {
      errors.push(`SubtitleCue "${text}" at t=${sub.startTime}s has ${wordCount} words (target 1-3 words).`);
    } else if (wordCount > 3) {
      warnings.push(`SubtitleCue "${text}" at t=${sub.startTime}s has ${wordCount} words (prefer 1-3 words).`);
    }
    if (voiceWindows.length > 0) {
      const mid = (sub.startTime + sub.endTime) / 2;
      const inVoice = voiceWindows.some((w) => mid >= w.start - 0.15 && mid <= w.end + 0.15);
      if (!inVoice) {
        errors.push(
          `SubtitleCue "${text}" (${sub.startTime}s..${sub.endTime}s) falls inside a silent gap outside all voiceover clips.`
        );
      }
    }
  }

  // 4. Stop-on-arrival sanity check for translating characters
  const charIds = new Set((scene.nodes || []).filter((n) => n.type === 'character').map((n) => n.id));
  for (const track of scene.timeline || []) {
    if (!charIds.has(track.nodeId)) continue;
    const kfs = (track.keyframes || []).slice().sort((a, b) => a.time - b.time);
    if (kfs.length < 2) continue;
    const moved = kfs.some((k, idx) => idx > 0 && ((k.x !== undefined && k.x !== kfs[idx - 1].x) || (k.y !== undefined && k.y !== kfs[idx - 1].y)));
    const last = kfs[kfs.length - 1];
    if (moved && (last.state === 'marching' || last.armPose === 'running_pump')) {
      warnings.push(
        `Character track "${track.nodeId}" ends at t=${last.time}s still in state="${last.state || ''}" / armPose="${last.armPose || ''}" (add explicit stop-on-arrival idle/relaxed keyframe).`
      );
    }
  }

  // 5. Strict SVG/XML rendering audit across sampled timestamps
  const sampleTimes = [0];
  for (const act of scene.acts || []) {
    sampleTimes.push(Number(((act.startTime + act.endTime) / 2).toFixed(2)));
  }
  sampleTimes.push(Number(Math.max(0, scene.durationSec - 0.05).toFixed(2)));
  const uniqueTimes = Array.from(new Set(sampleTimes)).sort((a, b) => a - b);
  const UNESCAPED_AMP_RE = /&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/;

  for (const t of uniqueTimes) {
    try {
      const { svg } = evaluateAndRenderScene(scene, t);
      if (!svg || !svg.includes('<svg')) {
        errors.push(`evaluateAndRenderScene failed to emit <svg> root at t=${t}s.`);
      } else {
        if (UNESCAPED_AMP_RE.test(svg)) {
          errors.push(`Unescaped "&" detected in rendered SVG XML at t=${t}s (breaks MP4 rasterization).`);
        }
        if (/\b(?:NaN|undefined)\b/.test(svg.replace(/<text[^>]*>[\s\S]*?<\/text>/g, ''))) {
          errors.push(`NaN or undefined leaked into SVG attributes at t=${t}s.`);
        }
      }
    } catch (err) {
      errors.push(`Render crash at t=${t}s: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  return {
    ok: errors.length === 0,
    sceneId: scene.id,
    durationSec: scene.durationSec,
    actCount: (scene.acts || []).length,
    subtitleCount: (scene.subtitles || []).length,
    audioClipCount: (scene.audioClips || []).length,
    voiceoverClipCount: voiceWindows.length,
    sampledTimestamps: uniqueTimes,
    errors,
    warnings,
  };
}

async function runLintCommand(args) {
  ensureTsLoaderRegistered();
  const jsonOut = hasFlag(args, '--json');
  const lintAll = hasFlag(args, '--all');
  const sceneKey = getArgValue(args, '--scene', 'zimmermann-telegram');

  const [appMod, rendererMod, genAudioMod] = await Promise.all([
    import(pathToFileURL(path.join(ENGINE_ROOT, 'src', 'ui', 'app.ts')).href),
    import(pathToFileURL(path.join(ENGINE_ROOT, 'src', 'engine', 'renderer.ts')).href),
    import(pathToFileURL(path.join(ENGINE_ROOT, 'scripts', 'generate_audio.mjs')).href),
  ]);

  const targets = lintAll
    ? appMod.getUniqueRegisteredScenes()
    : [appMod.SCENE_REGISTRY[sceneKey]].filter(Boolean);

  if (targets.length === 0) {
    const errMsg = `Scene "${sceneKey}" not found in SCENE_REGISTRY.`;
    if (jsonOut) {
      console.log(JSON.stringify({ ok: false, error: errMsg }, null, 2));
    } else {
      console.error(`[lint] ${errMsg}`);
    }
    return 1;
  }

  const results = [];
  for (const scene of targets) {
    results.push(
      await lintSingleScene(scene, {
        evaluateAndRenderScene: rendererMod.evaluateAndRenderScene,
        readWavInfo: genAudioMod.readWavInfo,
      })
    );
  }

  const allOk = results.every((r) => r.ok);
  if (jsonOut) {
    console.log(JSON.stringify(results.length === 1 ? results[0] : { ok: allOk, results }, null, 2));
  } else {
    for (const r of results) {
      console.log(
        `[lint] ${r.sceneId}: ${r.ok ? 'PASS' : 'FAIL'} (${r.durationSec}s, ${r.actCount} acts, ${r.subtitleCount} subs, ${r.audioClipCount} audio clips, ${r.errors.length} error(s), ${r.warnings.length} warning(s))`
      );
      for (const e of r.errors) console.error(`  ERROR: ${e}`);
      for (const w of r.warnings) console.warn(`  WARN : ${w}`);
    }
  }
  return allOk ? 0 : 1;
}

async function runSnapshotCommand(args) {
  if (args.includes('--help') || args.includes('-h')) {
    printUsage();
    return 0;
  }
  const sceneId = getArgValue(args, '--scene', 'zimmermann-telegram');
  const grid = getArgValue(args, '--grid', '3x2');
  const times = getArgValue(args, '--times', '');
  const noSafeZone = hasFlag(args, '--no-safe-zone');
  const jsonOut = hasFlag(args, '--json');
  const timeoutSec = Number(getArgValue(args, '--timeout', '60')) || 60;
  const safeScene = sceneId.replace(/[^a-zA-Z0-9_-]/g, '-');
  const outArg = getArgValue(args, '--out', '');
  const outPath = outArg
    ? path.resolve(outArg)
    : path.join(ENGINE_ROOT, 'exports', `snapshot-${safeScene}.png`);

  const browserBin = findHeadlessBrowserBinary();
  if (!browserBin) {
    const msg = 'Could not locate a local Chromium/Edge binary for snapshot contact-sheet QA.';
    if (jsonOut) {
      console.log(JSON.stringify({ ok: false, error: msg }, null, 2));
    } else {
      console.error(`[snapshot] ${msg}`);
    }
    return 1;
  }

  let resolveSnap;
  let rejectSnap;
  const snapPromise = new Promise((resolve, reject) => {
    resolveSnap = resolve;
    rejectSnap = reject;
  });

  const server = createStudioHttpServer({
    snapshotOutPath: outPath,
    onSnapshotSaved: (savedPath, sizeBytes, meta) => {
      resolveSnap({ savedPath, sizeBytes, meta });
    },
    onExportError: (errMsg) => {
      rejectSnap(new Error(errMsg));
    },
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;

  const query = new URLSearchParams({
    scene: sceneId,
    grid,
    safe_zone: noSafeZone ? '0' : '1',
  });
  if (times) query.set('times', times);

  const snapUrl = `http://127.0.0.1:${port}/__studio/snapshot-page?${query.toString()}`;
  const tempProfile = fs.mkdtempSync(path.join(os.tmpdir(), `history-cli-snap-${process.pid}-`));

  const browserProc = spawn(
    browserBin,
    [
      '--headless=new',
      '--no-sandbox',
      '--remote-debugging-port=0',
      '--no-first-run',
      '--no-default-browser-check',
      `--user-data-dir=${tempProfile}`,
      snapUrl,
    ],
    { stdio: 'ignore' }
  );

  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`Snapshot timed out after ${timeoutSec}s.`));
    }, timeoutSec * 1000);
  });

  try {
    const { savedPath, sizeBytes, meta } = await Promise.race([snapPromise, timeoutPromise]);
    clearTimeout(timer);
    if (jsonOut) {
      console.log(
        JSON.stringify(
          {
            ok: true,
            savedPath,
            sizeBytes,
            ...meta,
          },
          null,
          2
        )
      );
    } else {
      console.log(
        `[snapshot] Saved ${meta.grid || grid} contact sheet (${(sizeBytes / 1024).toFixed(1)} KB, timestamps: ${(meta.timestamps || []).join(', ')}s): ${savedPath}`
      );
    }
    return 0;
  } catch (err) {
    clearTimeout(timer);
    const msg = err instanceof Error ? err.message : String(err);
    if (jsonOut) {
      console.log(JSON.stringify({ ok: false, error: msg }, null, 2));
    } else {
      console.error(`[snapshot] Failed: ${msg}`);
    }
    return 1;
  } finally {
    try {
      browserProc.kill();
    } catch {}
    server.close();
    try {
      fs.rmSync(tempProfile, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
    } catch {
      const cleanupTimer = setTimeout(() => {
        try {
          fs.rmSync(tempProfile, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
        } catch {}
      }, 300);
      cleanupTimer.unref?.();
    }
  }
}

// ---------------------------------------------------------------------------
// Entrypoint
// ---------------------------------------------------------------------------
async function main() {
  const args = process.argv.slice(2);
  const cmd = args[0] || 'test';

  if (cmd === '--help' || cmd === '-h' || cmd === 'help') {
    printUsage();
    process.exit(0);
  } else if (cmd === 'context') {
    const exitCode = await runContextCommand(args.slice(1));
    process.exit(exitCode);
  } else if (cmd === 'lint') {
    const exitCode = await runLintCommand(args.slice(1));
    process.exit(exitCode);
  } else if (cmd === 'snapshot') {
    const exitCode = await runSnapshotCommand(args.slice(1));
    process.exit(exitCode);
  } else if (cmd === 'typecheck') {
    process.exit(runTypecheck() ? 0 : 1);
  } else if (cmd === 'test') {
    const filter = args[1] && !args[1].startsWith('-') ? args[1] : '';
    const ok = await runTests(filter);
    process.exit(ok ? 0 : 1);
  } else if (cmd === 'build') {
    process.exit(runBuild() ? 0 : 1);
  } else if (cmd === 'dev') {
    let port = DEFAULT_PORT;
    const pIdx = args.indexOf('--port');
    if (pIdx !== -1 && args[pIdx + 1]) {
      port = Number(args[pIdx + 1]) || DEFAULT_PORT;
    }
    startDevServer(port);
  } else if (cmd === 'export') {
    const ok = await runHeadlessExport(args.slice(1));
    process.exit(ok ? 0 : 1);
  } else if (cmd === 'upload') {
    const exitCode = await runUploadCommand(args.slice(1));
    process.exit(exitCode);
  } else if (cmd === 'youtube') {
    const subArgs = args.slice(1);
    if (subArgs.length === 0 || subArgs[0] === '--help' || subArgs[0] === '-h' || subArgs[0] === 'help') {
      printUploadUsage();
      process.exit(0);
    }
    const { runCli } = await import('./youtube_upload.mjs');
    try {
      await runCli(subArgs);
      process.exit(0);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (subArgs.includes('--json')) {
        console.log(JSON.stringify({ ok: false, error: msg }, null, 2));
      } else {
        console.error(`[youtube] ${msg}`);
      }
      process.exit(1);
    }
  } else {
    console.error(
      `Unknown studio-cli command: ${cmd}. Use: context | lint | snapshot | typecheck | test | build | dev | export | upload | youtube`
    );
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

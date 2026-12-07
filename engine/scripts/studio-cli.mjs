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
  const { onExportSaved, onExportError } = callbacks;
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
  });
  if (footage) query.set('footage', footage);
  if (watermark) query.set('watermark', watermark);

  const exportUrl = `http://127.0.0.1:${port}/?${query.toString()}`;
  const tempProfile = fs.mkdtempSync(path.join(os.tmpdir(), `history-cli-export-${process.pid}-`));
  const aspectLabel = resolution.includes('landscape') ? '16:9' : '9:16';

  console.log(`[export] Rendering scene="${sceneId}" (${resolution} ${aspectLabel}) in headless mode...`);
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
  studio-cli.mjs typecheck
  studio-cli.mjs test [filter]
  studio-cli.mjs build
  studio-cli.mjs dev [--port 5176]
  studio-cli.mjs export [--scene <id>] [--resolution 1080p|720p|1080p-landscape|720p-landscape] [--footage <actId>] [--watermark "<text>"] [--timeout <sec>]
  studio-cli.mjs upload [--scene <id> | --file <mp4>] [options]
  studio-cli.mjs youtube <check-auth|set-client|login|logout|inspect|upload> [options]

Export options:
  --scene <id>          Scene ID to export (default: zimmermann-telegram)
  --resolution <res>    1080p | 720p | 1080p-landscape | 720p-landscape (default: 1080p)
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
    const exportArgs = ['--scene', sceneId || 'zimmermann-telegram', '--resolution', resolution, '--timeout', timeout];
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

  const wrapperValueFlags = new Set(['--file', '--scene', '--resolution', '--footage', '--watermark', '--timeout']);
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
// Entrypoint
// ---------------------------------------------------------------------------
async function main() {
  const args = process.argv.slice(2);
  const cmd = args[0] || 'test';

  if (cmd === '--help' || cmd === '-h' || cmd === 'help') {
    printUsage();
    process.exit(0);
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
      `Unknown studio-cli command: ${cmd}. Use: typecheck | test | build | dev | export | upload | youtube`
    );
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

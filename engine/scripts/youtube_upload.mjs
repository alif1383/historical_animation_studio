#!/usr/bin/env node
/**
 * Animated History Studio — Standalone Zero-Dependency YouTube Shorts Uploader
 * (`engine/scripts/youtube_upload.mjs`)
 *
 * Uses ONLY Node.js built-ins + global `fetch` (zero npm packages, zero secrets).
 * Works out-of-the-box with Antigravity's `agy-node` or standard `node`.
 *
 * Subcommands:
 *   check-auth [--config-dir <dir>] [--json]
 *   set-client <client_secret.json> | --client-id <id> --client-secret <secret>
 *   login [--no-browser] [--port <port>] [--config-dir <dir>] [--json]
 *   logout [--all] [--config-dir <dir>] [--json]
 *   inspect <video.mp4> [--json]
 *   upload <video.mp4> [--title ...] [--description ...] [--tags ...]
 *          [--privacy private|unlisted|public] [--category 27]
 *          [--made-for-kids true|false] [--publish-at <ISO-8601>]
 *          [--thumbnail <image>] [--no-shorts-tag] [--chunk-mb 8]
 *          [--dry-run] [--json]
 */

import fs from 'node:fs';
import http from 'node:http';
import crypto from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const YOUTUBE_OAUTH_SCOPES = [
  'https://www.googleapis.com/auth/youtube.upload',
  'https://www.googleapis.com/auth/youtube.readonly',
  'https://www.googleapis.com/auth/youtube',
];

export const GOOGLE_OAUTH_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
export const GOOGLE_OAUTH_TOKEN_URL = 'https://oauth2.googleapis.com/token';
export const YOUTUBE_CHANNELS_URL =
  'https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true';
export const YOUTUBE_RESUMABLE_UPLOAD_URL =
  'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status';
export const YOUTUBE_THUMBNAIL_SET_URL =
  'https://www.googleapis.com/upload/youtube/v3/thumbnails/set';

export const CHUNK_ALIGNMENT_BYTES = 256 * 1024; // 256 KB required by YouTube resumable API
export const DEFAULT_CHUNK_MB = 8;
export const DEFAULT_CATEGORY_ID = '27'; // Education
export const MAX_TITLE_CHARS = 100;
export const MAX_DESCRIPTION_CHARS = 5000;
export const MAX_TAGS_TOTAL_CHARS = 500;
export const MAX_SHORTS_DURATION_SEC = 180;

// ---------------------------------------------------------------------------
// 1. Dynamic Private Config & Secret Masking
// ---------------------------------------------------------------------------
export function getYoutubeConfigDir(overrideDir = null) {
  if (overrideDir) return path.resolve(String(overrideDir));
  if (process.env.HISTORY_STUDIO_CONFIG_DIR) {
    return path.resolve(process.env.HISTORY_STUDIO_CONFIG_DIR);
  }
  return path.join(os.homedir(), '.gemini', 'config', 'animated_history_studio');
}

export function getYoutubeAuthFilePath(overrideDir = null) {
  return path.join(getYoutubeConfigDir(overrideDir), 'youtube-auth.json');
}

export function maskSecret(value) {
  if (!value || typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.length <= 8) return '****';
  return `${trimmed.slice(0, 4)}****${trimmed.slice(-4)}`;
}

export function readYoutubeAuthConfig(overrideDir = null) {
  const filePath = getYoutubeAuthFilePath(overrideDir);
  if (!fs.existsSync(filePath)) return {};
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return {};
  }
}

export function writeYoutubeAuthConfig(data, overrideDir = null) {
  const dir = getYoutubeConfigDir(overrideDir);
  fs.mkdirSync(dir, { recursive: true });
  const filePath = getYoutubeAuthFilePath(overrideDir);
  const next = {
    ...data,
    updatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(filePath, JSON.stringify(next, null, 2) + '\n', {
    encoding: 'utf8',
    mode: 0o600,
  });
  return filePath;
}

export function resolveEffectiveCredentials(overrideDir = null) {
  const stored = readYoutubeAuthConfig(overrideDir);
  return {
    clientId: (process.env.YOUTUBE_CLIENT_ID || stored.clientId || '').trim(),
    clientSecret: (process.env.YOUTUBE_CLIENT_SECRET || stored.clientSecret || '').trim(),
    refreshToken: (process.env.YOUTUBE_REFRESH_TOKEN || stored.refreshToken || '').trim(),
    accessToken: (process.env.YOUTUBE_ACCESS_TOKEN || stored.accessToken || '').trim(),
    expiresAt: stored.expiresAt || null,
    scope: stored.scope || YOUTUBE_OAUTH_SCOPES.join(' '),
    channelTitle: stored.channelTitle || null,
    channelId: stored.channelId || null,
    authFilePath: getYoutubeAuthFilePath(overrideDir),
  };
}

export function parseClientSecretPayload(rawJson) {
  const parsed = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;
  const block = parsed?.installed || parsed?.web || parsed;
  const clientId = String(block?.client_id || block?.clientId || '').trim();
  const clientSecret = String(block?.client_secret || block?.clientSecret || '').trim();
  if (!clientId || !clientSecret) {
    throw new Error(
      'Invalid Google OAuth client JSON: expected "installed" or "web" object containing client_id and client_secret.'
    );
  }
  return { clientId, clientSecret };
}

// ---------------------------------------------------------------------------
// 2. Pure-JS ISO BMFF (.mp4) Inspector for Shorts Eligibility
// ---------------------------------------------------------------------------
function gcd(a, b) {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function readFourCC(buf, offset) {
  return String.fromCharCode(
    buf[offset],
    buf[offset + 1],
    buf[offset + 2],
    buf[offset + 3]
  );
}

function readUint64BE(buf, offset) {
  const hi = buf.readUInt32BE(offset);
  const lo = buf.readUInt32BE(offset + 4);
  return hi * 0x100000000 + lo;
}

export function inspectMp4Buffer(buf, filePath = 'memory.mp4') {
  if (!Buffer.isBuffer(buf)) {
    buf = Buffer.from(buf);
  }
  const sizeBytes = buf.byteLength;
  const CONTAINER_BOXES = new Set(['moov', 'trak', 'mdia', 'minf', 'stbl', 'edts']);

  let ftypMajor = '';
  const ftypBrands = [];
  let durationSec = 0;
  let movieTimescale = 1000;
  const tracks = [];

  function walk(start, end, currentTrack = null) {
    let offset = start;
    while (offset + 8 <= end) {
      let boxSize = buf.readUInt32BE(offset);
      const boxType = readFourCC(buf, offset + 4);
      let headerSize = 8;

      if (boxSize === 1) {
        if (offset + 16 > end) break;
        boxSize = readUint64BE(buf, offset + 8);
        headerSize = 16;
      } else if (boxSize === 0) {
        boxSize = end - offset;
      }

      if (boxSize < headerSize || offset + boxSize > end) {
        break;
      }

      const bodyStart = offset + headerSize;
      const boxEnd = offset + boxSize;

      if (boxType === 'ftyp' && bodyStart + 4 <= boxEnd) {
        ftypMajor = readFourCC(buf, bodyStart).trim();
        for (let p = bodyStart + 8; p + 4 <= boxEnd; p += 4) {
          const brand = readFourCC(buf, p).trim();
          if (brand) ftypBrands.push(brand);
        }
      } else if (boxType === 'mvhd' && bodyStart + 4 <= boxEnd) {
        const version = buf.readUInt8(bodyStart);
        if (version === 0 && bodyStart + 20 <= boxEnd) {
          movieTimescale = buf.readUInt32BE(bodyStart + 12) || 1000;
          const dur = buf.readUInt32BE(bodyStart + 16);
          durationSec = dur / movieTimescale;
        } else if (version === 1 && bodyStart + 32 <= boxEnd) {
          movieTimescale = buf.readUInt32BE(bodyStart + 20) || 1000;
          const dur = readUint64BE(buf, bodyStart + 24);
          durationSec = dur / movieTimescale;
        }
      } else if (boxType === 'trak') {
        const track = { handlerType: '', width: 0, height: 0, codec: '' };
        tracks.push(track);
        walk(bodyStart, boxEnd, track);
        offset = boxEnd;
        continue;
      } else if (boxType === 'tkhd' && currentTrack && bodyStart + 4 <= boxEnd) {
        const version = buf.readUInt8(bodyStart);
        const wOff = version === 1 ? bodyStart + 88 : bodyStart + 76;
        const hOff = version === 1 ? bodyStart + 92 : bodyStart + 80;
        if (hOff + 4 <= boxEnd) {
          currentTrack.width = Math.round(buf.readUInt32BE(wOff) / 65536);
          currentTrack.height = Math.round(buf.readUInt32BE(hOff) / 65536);
        }
      } else if (boxType === 'hdlr' && currentTrack && bodyStart + 12 <= boxEnd) {
        currentTrack.handlerType = readFourCC(buf, bodyStart + 8);
      } else if (boxType === 'stsd' && currentTrack && bodyStart + 16 <= boxEnd) {
        currentTrack.codec = readFourCC(buf, bodyStart + 12);
      } else if (CONTAINER_BOXES.has(boxType)) {
        walk(bodyStart, boxEnd, currentTrack);
      }

      offset = boxEnd;
    }
  }

  walk(0, sizeBytes, null);

  const videoTrack =
    tracks.find((t) => t.handlerType === 'vide') ||
    tracks.find((t) => t.width > 0 && t.height > 0) ||
    null;
  const audioTrack =
    tracks.find((t) => t.handlerType === 'soun') ||
    tracks.find((t) => ['mp4a', 'Opus', 'ac-3', 'ec-3'].includes(t.codec)) ||
    null;

  const width = videoTrack?.width ?? 0;
  const height = videoTrack?.height ?? 0;
  const hasVideo = Boolean(videoTrack);
  const hasAudio = Boolean(audioTrack);
  const videoCodec = videoTrack?.codec || '';
  const audioCodec = audioTrack?.codec || '';

  let aspectRatio = 'unknown';
  if (width > 0 && height > 0) {
    if (width * 16 === height * 9) aspectRatio = '9:16';
    else if (width * 9 === height * 16) aspectRatio = '16:9';
    else {
      const g = gcd(width, height);
      aspectRatio = `${Math.round(width / g)}:${Math.round(height / g)}`;
    }
  }

  const roundedDuration = Number(durationSec.toFixed(2));
  const isVertical = width > 0 && height > width;
  const withinClassic60s = roundedDuration > 0 && roundedDuration <= 60;
  const isShortsEligible =
    Boolean(ftypMajor) &&
    hasVideo &&
    isVertical &&
    roundedDuration > 0 &&
    roundedDuration <= MAX_SHORTS_DURATION_SEC;

  const warnings = [];
  if (!ftypMajor) warnings.push('Missing ISO BMFF ftyp header.');
  if (!hasVideo) warnings.push('No video track found.');
  if (hasVideo && !isVertical) {
    warnings.push(`Video is not vertical (${width}x${height}); YouTube Shorts require vertical or square aspect ratio.`);
  }
  if (roundedDuration <= 0) {
    warnings.push('Could not determine positive MP4 duration from mvhd.');
  } else if (roundedDuration > MAX_SHORTS_DURATION_SEC) {
    warnings.push(`Duration ${roundedDuration}s exceeds 180s YouTube Shorts limit.`);
  }
  if (!hasAudio) {
    warnings.push('No audio track (mp4a/soun) detected.');
  }

  return {
    filePath: path.resolve(String(filePath)),
    fileName: path.basename(String(filePath)),
    sizeBytes,
    ftyp: ftypMajor || null,
    ftypBrands,
    durationSec: roundedDuration,
    width,
    height,
    aspectRatio,
    hasVideo,
    videoCodec: videoCodec || null,
    hasAudio,
    audioCodec: audioCodec || null,
    isVertical,
    withinClassic60s,
    isShortsEligible,
    warnings,
  };
}

export function inspectMp4File(filePath) {
  const absPath = path.resolve(String(filePath));
  if (!fs.existsSync(absPath)) {
    throw new Error(`MP4 file not found: ${absPath}`);
  }
  const buf = fs.readFileSync(absPath);
  return inspectMp4Buffer(buf, absPath);
}

// ---------------------------------------------------------------------------
// 3. YouTube Shorts Metadata Builder & Validators
// ---------------------------------------------------------------------------
export function buildShortsMetadata(input = {}) {
  const rawTitle = String(input.title || 'Animated History Short').trim();
  const rawDescription = String(input.description || '').trim();
  const noShortsTag = Boolean(input.noShortsTag);
  const privacyStatus = String(input.privacyStatus || input.privacy || 'private')
    .trim()
    .toLowerCase();

  if (!['private', 'unlisted', 'public'].includes(privacyStatus)) {
    throw new Error(
      `Invalid --privacy "${privacyStatus}". Must be one of: private, unlisted, public.`
    );
  }

  const publishAt = input.publishAt ? String(input.publishAt).trim() : '';
  if (publishAt) {
    if (privacyStatus !== 'private') {
      throw new Error(
        `--publish-at requires --privacy private (got "${privacyStatus}").`
      );
    }
    if (Number.isNaN(Date.parse(publishAt))) {
      throw new Error(`Invalid --publish-at ISO-8601 timestamp: "${publishAt}".`);
    }
  }

  let title = rawTitle || 'Animated History Short';
  let description = rawDescription;

  const hasShortsTag =
    /#shorts\b/i.test(title) || /#shorts\b/i.test(description);

  if (!noShortsTag && !hasShortsTag) {
    if (title.length + ' #Shorts'.length <= MAX_TITLE_CHARS) {
      title = `${title} #Shorts`;
    } else {
      description = description ? `${description}\n\n#Shorts` : '#Shorts';
    }
  }

  if (title.length > MAX_TITLE_CHARS) {
    title = `${title.slice(0, MAX_TITLE_CHARS - 3).trimEnd()}...`;
  }
  if (description.length > MAX_DESCRIPTION_CHARS) {
    description = description.slice(0, MAX_DESCRIPTION_CHARS);
  }

  const rawTags = Array.isArray(input.tags)
    ? input.tags
    : String(input.tags || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

  const seenTags = new Set();
  const tags = [];
  let runningLen = 0;

  for (const tagRaw of rawTags) {
    const clean = String(tagRaw).trim().slice(0, 100);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seenTags.has(key)) continue;
    const addedCost = clean.length + (tags.length > 0 ? 1 : 0);
    if (runningLen + addedCost > MAX_TAGS_TOTAL_CHARS) break;
    seenTags.add(key);
    tags.push(clean);
    runningLen += addedCost;
  }

  const categoryId = String(input.categoryId || input.category || DEFAULT_CATEGORY_ID).trim();
  const selfDeclaredMadeForKids = Boolean(input.madeForKids);

  return {
    snippet: {
      title,
      description,
      tags,
      categoryId,
    },
    status: {
      privacyStatus,
      selfDeclaredMadeForKids,
      ...(publishAt ? { publishAt } : {}),
    },
  };
}

// ---------------------------------------------------------------------------
// 4. OAuth 2.0 Desktop Loopback + PKCE Helpers
// ---------------------------------------------------------------------------
export function generatePkcePair() {
  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  const codeChallenge = crypto
    .createHash('sha256')
    .update(codeVerifier)
    .digest('base64url');
  return {
    codeVerifier,
    codeChallenge,
    codeChallengeMethod: 'S256',
  };
}

export function buildAuthorizationUrl({
  clientId,
  redirectUri,
  state,
  codeChallenge,
  scopes = YOUTUBE_OAUTH_SCOPES,
}) {
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: scopes.join(' '),
    access_type: 'offline',
    prompt: 'select_account consent',
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  });
  return `${GOOGLE_OAUTH_AUTH_URL}?${params.toString()}`;
}

export async function exchangeAuthCode({
  clientId,
  clientSecret,
  code,
  codeVerifier,
  redirectUri,
  fetchImpl = globalThis.fetch,
}) {
  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    code,
    code_verifier: codeVerifier,
    redirect_uri: redirectUri,
    grant_type: 'authorization_code',
  });
  const resp = await fetchImpl(GOOGLE_OAUTH_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`OAuth token exchange failed (${resp.status}): ${errText}`);
  }
  return await resp.json();
}

export async function refreshAccessToken({
  clientId,
  clientSecret,
  refreshToken,
  fetchImpl = globalThis.fetch,
}) {
  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
    grant_type: 'refresh_token',
  });
  const resp = await fetchImpl(GOOGLE_OAUTH_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`OAuth token refresh failed (${resp.status}): ${errText}`);
  }
  return await resp.json();
}

export async function fetchAuthenticatedChannel({
  accessToken,
  fetchImpl = globalThis.fetch,
}) {
  const resp = await fetchImpl(YOUTUBE_CHANNELS_URL, {
    method: 'GET',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!resp.ok) {
    return null;
  }
  const data = await resp.json();
  const item = Array.isArray(data?.items) ? data.items[0] : null;
  if (!item) return null;
  return {
    channelId: item.id || null,
    channelTitle: item.snippet?.title || null,
  };
}

function openBrowserUrl(url) {
  try {
    if (process.platform === 'win32') {
      spawn('cmd', ['/c', 'start', '', url], {
        detached: true,
        stdio: 'ignore',
      }).unref();
    } else if (process.platform === 'darwin') {
      spawn('open', [url], { detached: true, stdio: 'ignore' }).unref();
    } else {
      spawn('xdg-open', [url], { detached: true, stdio: 'ignore' }).unref();
    }
    return true;
  } catch {
    return false;
  }
}

export async function runOAuthLogin({
  configDir = null,
  port = 0,
  noBrowser = false,
  timeoutMs = 180_000,
  fetchImpl = globalThis.fetch,
} = {}) {
  const creds = resolveEffectiveCredentials(configDir);
  if (!creds.clientId || !creds.clientSecret) {
    throw new Error(
      'Missing Google OAuth client credentials. Run "youtube_upload.mjs set-client <client_secret.json>" or "--client-id <id> --client-secret <secret>" first.'
    );
  }

  const pkce = generatePkcePair();
  const expectedState = crypto.randomBytes(16).toString('hex');

  let resolveCode;
  let rejectCode;
  const codePromise = new Promise((resolve, reject) => {
    resolveCode = resolve;
    rejectCode = reject;
  });

  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    if (reqUrl.pathname !== '/oauth2callback') {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const returnedState = reqUrl.searchParams.get('state') || '';
    const errParam = reqUrl.searchParams.get('error');
    const code = reqUrl.searchParams.get('code');

    if (returnedState !== expectedState) {
      res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<h1>OAuth State Mismatch</h1><p>CSRF validation failed.</p>');
      rejectCode(new Error('OAuth state mismatch during loopback callback.'));
      return;
    }

    if (errParam || !code) {
      res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<h1>OAuth Cancelled</h1><p>${errParam || 'No authorization code received.'}</p>`);
      rejectCode(new Error(`OAuth login failed: ${errParam || 'missing code'}`));
      return;
    }

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`<!doctype html>
<html><body style="font-family:system-ui,sans-serif;background:#0F172A;color:#F8FAFC;display:grid;place-items:center;min-height:100vh;margin:0;">
<div style="background:#1E293B;border:1.5px solid #334155;border-radius:14px;padding:28px 34px;max-width:460px;text-align:center;">
<h1 style="color:#FFD426;margin:0 0 10px;">Animated History Studio</h1>
<p style="margin:0;font-size:1.05rem;">YouTube authentication succeeded! You can close this browser tab and return to your terminal.</p>
</div></body></html>`);
    resolveCode(code);
  });

  await new Promise((resolve) => server.listen(port, '127.0.0.1', resolve));
  const actualPort = server.address().port;
  const redirectUri = `http://127.0.0.1:${actualPort}/oauth2callback`;
  const authUrl = buildAuthorizationUrl({
    clientId: creds.clientId,
    redirectUri,
    state: expectedState,
    codeChallenge: pkce.codeChallenge,
  });

  if (!noBrowser) {
    openBrowserUrl(authUrl);
  }
  console.error(`[youtube-auth] Open this URL to authorize YouTube upload:\n${authUrl}`);

  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`Timed out after ${Math.round(timeoutMs / 1000)}s waiting for OAuth callback.`));
    }, timeoutMs);
  });

  try {
    const code = await Promise.race([codePromise, timeoutPromise]);
    clearTimeout(timer);

    const tokenJson = await exchangeAuthCode({
      clientId: creds.clientId,
      clientSecret: creds.clientSecret,
      code,
      codeVerifier: pkce.codeVerifier,
      redirectUri,
      fetchImpl,
    });

    const accessToken = tokenJson.access_token || '';
    const refreshToken = tokenJson.refresh_token || creds.refreshToken || '';
    const expiresAt = tokenJson.expires_in
      ? new Date(Date.now() + Number(tokenJson.expires_in) * 1000).toISOString()
      : null;

    const channel = accessToken
      ? await fetchAuthenticatedChannel({ accessToken, fetchImpl })
      : null;

    const stored = readYoutubeAuthConfig(configDir);
    const savedPath = writeYoutubeAuthConfig(
      {
        ...stored,
        clientId: creds.clientId,
        clientSecret: creds.clientSecret,
        accessToken,
        refreshToken,
        expiresAt,
        scope: tokenJson.scope || YOUTUBE_OAUTH_SCOPES.join(' '),
        channelId: channel?.channelId ?? stored.channelId ?? null,
        channelTitle: channel?.channelTitle ?? stored.channelTitle ?? null,
      },
      configDir
    );

    return {
      ok: true,
      authenticated: Boolean(accessToken),
      channelId: channel?.channelId ?? null,
      channelTitle: channel?.channelTitle ?? null,
      expiresAt,
      authFilePath: savedPath,
    };
  } finally {
    clearTimeout(timer);
    server.close();
  }
}

// ---------------------------------------------------------------------------
// 5. YouTube Data API v3 Chunked Resumable Upload
// ---------------------------------------------------------------------------
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function alignChunkSizeBytes(chunkMb = DEFAULT_CHUNK_MB) {
  const rawBytes = Math.max(0.25, Number(chunkMb) || DEFAULT_CHUNK_MB) * 1024 * 1024;
  const blocks = Math.max(1, Math.round(rawBytes / CHUNK_ALIGNMENT_BYTES));
  return blocks * CHUNK_ALIGNMENT_BYTES;
}

async function fetchWithRetry(url, init, fetchImpl, maxRetries = 3, baseDelayMs = 400) {
  let lastErr = null;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const resp = await fetchImpl(url, init);
      if (resp.status === 429 || (resp.status >= 500 && resp.status < 600)) {
        if (attempt < maxRetries) {
          await sleep(baseDelayMs * Math.pow(2, attempt));
          continue;
        }
      }
      return resp;
    } catch (err) {
      lastErr = err;
      if (attempt < maxRetries) {
        await sleep(baseDelayMs * Math.pow(2, attempt));
        continue;
      }
    }
  }
  throw lastErr || new Error(`Request failed for ${url}`);
}

export async function ensureFreshAccessToken({
  configDir = null,
  fetchImpl = globalThis.fetch,
} = {}) {
  const creds = resolveEffectiveCredentials(configDir);
  if (!creds.accessToken && !creds.refreshToken) {
    throw new Error(
      'Not authenticated for YouTube upload. Run "youtube_upload.mjs set-client ..." and "youtube_upload.mjs login" first (or pass --dry-run).'
    );
  }

  const expiresMs = creds.expiresAt ? Date.parse(creds.expiresAt) : Infinity;
  const isExpired = Number.isFinite(expiresMs) && Date.now() >= expiresMs - 60_000;

  if ((!creds.accessToken || isExpired) && creds.refreshToken && creds.clientId && creds.clientSecret) {
    const refreshed = await refreshAccessToken({
      clientId: creds.clientId,
      clientSecret: creds.clientSecret,
      refreshToken: creds.refreshToken,
      fetchImpl,
    });
    const newAccessToken = refreshed.access_token || creds.accessToken;
    const newExpiresAt = refreshed.expires_in
      ? new Date(Date.now() + Number(refreshed.expires_in) * 1000).toISOString()
      : creds.expiresAt;
    const stored = readYoutubeAuthConfig(configDir);
    writeYoutubeAuthConfig(
      {
        ...stored,
        accessToken: newAccessToken,
        expiresAt: newExpiresAt,
      },
      configDir
    );
    return newAccessToken;
  }

  return creds.accessToken;
}

export async function uploadVideoToYouTube({
  filePath,
  title,
  description = '',
  tags = [],
  privacy = 'private',
  category = DEFAULT_CATEGORY_ID,
  madeForKids = false,
  publishAt = '',
  thumbnailPath = '',
  noShortsTag = false,
  chunkMb = DEFAULT_CHUNK_MB,
  dryRun = false,
  mock = process.env.YOUTUBE_UPLOAD_MOCK === '1',
  configDir = null,
  fetchImpl = globalThis.fetch,
  retryDelayMs = 400,
  onProgress = null,
} = {}) {
  if (!filePath) {
    throw new Error('Missing MP4 file path for upload.');
  }
  const absFilePath = path.resolve(String(filePath));
  const mp4Info = inspectMp4File(absFilePath);

  if (thumbnailPath) {
    const absThumb = path.resolve(String(thumbnailPath));
    if (!fs.existsSync(absThumb)) {
      throw new Error(`Thumbnail image not found: ${absThumb}`);
    }
  }

  const metadata = buildShortsMetadata({
    title: title || mp4Info.fileName.replace(/\.mp4$/i, ''),
    description,
    tags,
    privacyStatus: privacy,
    categoryId: category,
    madeForKids,
    publishAt,
    noShortsTag,
  });

  if (dryRun || mock) {
    const fakeId = mock
      ? `mock-${crypto.createHash('sha1').update(absFilePath).digest('hex').slice(0, 10)}`
      : null;
    const bytesUploaded = mock && !dryRun ? mp4Info.sizeBytes : 0;
    return {
      ok: true,
      dryRun: Boolean(dryRun),
      mock: Boolean(mock),
      videoId: fakeId,
      shortsUrl: fakeId ? `https://www.youtube.com/shorts/${fakeId}` : null,
      watchUrl: fakeId ? `https://www.youtube.com/watch?v=${fakeId}` : null,
      studioUrl: fakeId ? `https://studio.youtube.com/video/${fakeId}/edit` : null,
      privacyStatus: metadata.status.privacyStatus,
      title: metadata.snippet.title,
      bytesUploaded,
      mp4Info,
      metadata,
    };
  }

  const accessToken = await ensureFreshAccessToken({ configDir, fetchImpl });
  const fileBuffer = fs.readFileSync(absFilePath);
  const totalBytes = fileBuffer.byteLength;
  const chunkSize = alignChunkSizeBytes(chunkMb);

  // 1. Initiate resumable upload session
  const initResp = await fetchWithRetry(
    YOUTUBE_RESUMABLE_UPLOAD_URL,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json; charset=UTF-8',
        'X-Upload-Content-Length': String(totalBytes),
        'X-Upload-Content-Type': 'video/mp4',
      },
      body: JSON.stringify(metadata),
    },
    fetchImpl,
    3,
    retryDelayMs
  );

  if (!initResp.ok) {
    const errText = await initResp.text();
    throw new Error(`YouTube upload initiation failed (${initResp.status}): ${errText}`);
  }

  const uploadUrl = initResp.headers.get('location') || initResp.headers.get('Location');
  if (!uploadUrl) {
    throw new Error('YouTube upload initiation response missing Location header.');
  }

  // 2. Stream 256 KB-aligned chunks
  let offset = 0;
  let videoResource = null;

  while (offset < totalBytes) {
    const end = Math.min(offset + chunkSize, totalBytes) - 1;
    const chunk = fileBuffer.subarray(offset, end + 1);

    const putResp = await fetchWithRetry(
      uploadUrl,
      {
        method: 'PUT',
        headers: {
          'Content-Length': String(chunk.byteLength),
          'Content-Range': `bytes ${offset}-${end}/${totalBytes}`,
          'Content-Type': 'video/mp4',
        },
        body: chunk,
      },
      fetchImpl,
      3,
      retryDelayMs
    );

    if (putResp.status === 308) {
      const rangeHdr = putResp.headers.get('range') || putResp.headers.get('Range') || '';
      const m = rangeHdr.match(/bytes=0-(\d+)/i);
      offset = m ? Number(m[1]) + 1 : end + 1;
      onProgress?.({ bytesUploaded: offset, totalBytes });
      continue;
    }

    if (putResp.status === 200 || putResp.status === 201) {
      videoResource = await putResp.json();
      offset = totalBytes;
      onProgress?.({ bytesUploaded: totalBytes, totalBytes });
      break;
    }

    const errText = await putResp.text();
    throw new Error(`YouTube chunk upload failed (${putResp.status}): ${errText}`);
  }

  const videoId = videoResource?.id || '';
  if (!videoId) {
    throw new Error('YouTube upload completed without returning a video ID.');
  }

  // 3. Optional thumbnail upload
  if (thumbnailPath) {
    const absThumb = path.resolve(String(thumbnailPath));
    const ext = path.extname(absThumb).toLowerCase();
    const thumbMime = ext === '.png' ? 'image/png' : 'image/jpeg';
    const thumbBuf = fs.readFileSync(absThumb);
    const thumbResp = await fetchWithRetry(
      `${YOUTUBE_THUMBNAIL_SET_URL}?videoId=${encodeURIComponent(videoId)}&uploadType=media`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': thumbMime,
          'Content-Length': String(thumbBuf.byteLength),
        },
        body: thumbBuf,
      },
      fetchImpl,
      2,
      retryDelayMs
    );
    if (!thumbResp.ok) {
      const errText = await thumbResp.text();
      throw new Error(`Thumbnail upload failed (${thumbResp.status}): ${errText}`);
    }
  }

  return {
    ok: true,
    dryRun: false,
    mock: false,
    videoId,
    shortsUrl: `https://www.youtube.com/shorts/${videoId}`,
    watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
    studioUrl: `https://studio.youtube.com/video/${videoId}/edit`,
    privacyStatus: metadata.status.privacyStatus,
    title: metadata.snippet.title,
    bytesUploaded: totalBytes,
    mp4Info,
    metadata,
  };
}

// ---------------------------------------------------------------------------
// 6. CLI Entrypoint (`runCli`)
// ---------------------------------------------------------------------------
function getFlagValue(args, flag, defaultVal = '') {
  const idx = args.indexOf(flag);
  if (idx !== -1 && args[idx + 1] !== undefined && !args[idx + 1].startsWith('--')) {
    return args[idx + 1];
  }
  const eq = args.find((a) => a.startsWith(`${flag}=`));
  if (eq) return eq.slice(flag.length + 1);
  return defaultVal;
}

function getPositionalArg(args, index = 0) {
  const valueFlags = new Set([
    '--config-dir',
    '--client-id',
    '--client-secret',
    '--port',
    '--title',
    '--description',
    '--tags',
    '--privacy',
    '--category',
    '--made-for-kids',
    '--publish-at',
    '--thumbnail',
    '--chunk-mb',
  ]);
  const positionals = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith('--')) {
      if (valueFlags.has(a) && !a.includes('=') && args[i + 1] !== undefined) {
        i++;
      }
      continue;
    }
    positionals.push(a);
  }
  return positionals[index] ?? null;
}

export async function runCli(argv = process.argv.slice(2), options = {}) {
  const cmd = argv[0] || 'check-auth';
  const rest = argv.slice(1);
  const jsonOut = rest.includes('--json');
  const configDir = getFlagValue(rest, '--config-dir', '') || options.configDir || null;
  const fetchImpl = options.fetchImpl || globalThis.fetch;

  if (cmd === 'check-auth') {
    const creds = resolveEffectiveCredentials(configDir);
    const hasClient = Boolean(creds.clientId && creds.clientSecret);
    const hasTokens = Boolean(creds.accessToken || creds.refreshToken);
    const isExpired =
      creds.expiresAt && !Number.isNaN(Date.parse(creds.expiresAt))
        ? Date.now() >= Date.parse(creds.expiresAt)
        : false;
    const out = {
      ok: true,
      hasClient,
      authenticated: hasTokens,
      isExpired,
      clientIdMasked: maskSecret(creds.clientId),
      clientSecretMasked: maskSecret(creds.clientSecret),
      refreshTokenMasked: maskSecret(creds.refreshToken),
      accessTokenMasked: maskSecret(creds.accessToken),
      expiresAt: creds.expiresAt,
      channelId: creds.channelId,
      channelTitle: creds.channelTitle,
      authFilePath: creds.authFilePath,
      setupInstructions: !hasClient
        ? 'Create a Desktop App OAuth 2.0 Client ID in Google Cloud Console (enable YouTube Data API v3), download client_secret.json, and run: set-client <client_secret.json>'
        : !hasTokens
        ? 'Run: login (to authorize via browser OAuth 2.0 + PKCE)'
        : null,
    };
    if (jsonOut) console.log(JSON.stringify(out, null, 2));
    else {
      console.log(
        `[youtube-auth] client=${hasClient ? creds.clientId.slice(0, 8) + '...' : 'missing'} | authenticated=${hasTokens} | channel=${creds.channelTitle || 'none'}`
      );
      if (out.setupInstructions) console.log(`[youtube-auth] Next: ${out.setupInstructions}`);
    }
    return out;
  }

  if (cmd === 'set-client') {
    const jsonFile = getPositionalArg(rest, 0);
    let clientId = getFlagValue(rest, '--client-id', '');
    let clientSecret = getFlagValue(rest, '--client-secret', '');

    if (jsonFile) {
      const absJson = path.resolve(jsonFile);
      if (!fs.existsSync(absJson)) {
        throw new Error(`Client secret JSON file not found: ${absJson}`);
      }
      const parsed = parseClientSecretPayload(fs.readFileSync(absJson, 'utf8'));
      clientId = parsed.clientId;
      clientSecret = parsed.clientSecret;
    }

    if (!clientId || !clientSecret) {
      throw new Error(
        'Provide <client_secret.json> OR both --client-id <id> and --client-secret <secret>.'
      );
    }

    const stored = readYoutubeAuthConfig(configDir);
    const savedPath = writeYoutubeAuthConfig(
      { ...stored, clientId: clientId.trim(), clientSecret: clientSecret.trim() },
      configDir
    );
    const out = {
      ok: true,
      clientIdMasked: maskSecret(clientId),
      clientSecretMasked: maskSecret(clientSecret),
      authFilePath: savedPath,
    };
    if (jsonOut) console.log(JSON.stringify(out, null, 2));
    else console.log(`[youtube-auth] Saved OAuth client credentials to ${savedPath}`);
    return out;
  }

  if (cmd === 'login') {
    const port = Number(getFlagValue(rest, '--port', '0')) || 0;
    const noBrowser = rest.includes('--no-browser');
    const out = await runOAuthLogin({ configDir, port, noBrowser, fetchImpl });
    if (jsonOut) console.log(JSON.stringify(out, null, 2));
    else console.log(`[youtube-auth] Logged in! Channel: ${out.channelTitle || 'Connected'}`);
    return out;
  }

  if (cmd === 'logout') {
    const clearAll = rest.includes('--all');
    const authFilePath = getYoutubeAuthFilePath(configDir);
    if (clearAll) {
      if (fs.existsSync(authFilePath)) fs.unlinkSync(authFilePath);
    } else {
      const stored = readYoutubeAuthConfig(configDir);
      writeYoutubeAuthConfig(
        {
          clientId: stored.clientId || '',
          clientSecret: stored.clientSecret || '',
        },
        configDir
      );
    }
    const out = { ok: true, clearedAll: clearAll, authFilePath };
    if (jsonOut) console.log(JSON.stringify(out, null, 2));
    else console.log(`[youtube-auth] Logged out (clearedAll=${clearAll}).`);
    return out;
  }

  if (cmd === 'inspect') {
    const filePath = getPositionalArg(rest, 0);
    if (!filePath) throw new Error('Usage: youtube_upload.mjs inspect <video.mp4> [--json]');
    const info = inspectMp4File(filePath);
    if (jsonOut) console.log(JSON.stringify(info, null, 2));
    else {
      console.log(
        `[youtube-inspect] ${info.fileName}: ${info.width}x${info.height} (${info.aspectRatio}) | ${info.durationSec}s | video=${info.videoCodec || 'none'} audio=${info.audioCodec || 'none'} | shortsEligible=${info.isShortsEligible}`
      );
      for (const w of info.warnings) console.log(`  ⚠ ${w}`);
    }
    return info;
  }

  if (cmd === 'upload') {
    const filePath = getPositionalArg(rest, 0);
    if (!filePath) throw new Error('Usage: youtube_upload.mjs upload <video.mp4> [options]');
    const madeForKidsRaw = getFlagValue(rest, '--made-for-kids', 'false').toLowerCase();
    const out = await uploadVideoToYouTube({
      filePath,
      title: getFlagValue(rest, '--title', ''),
      description: getFlagValue(rest, '--description', ''),
      tags: getFlagValue(rest, '--tags', ''),
      privacy: getFlagValue(rest, '--privacy', 'private'),
      category: getFlagValue(rest, '--category', DEFAULT_CATEGORY_ID),
      madeForKids: madeForKidsRaw === 'true' || madeForKidsRaw === '1',
      publishAt: getFlagValue(rest, '--publish-at', ''),
      thumbnailPath: getFlagValue(rest, '--thumbnail', ''),
      noShortsTag: rest.includes('--no-shorts-tag'),
      chunkMb: Number(getFlagValue(rest, '--chunk-mb', String(DEFAULT_CHUNK_MB))) || DEFAULT_CHUNK_MB,
      dryRun: rest.includes('--dry-run'),
      configDir,
      fetchImpl,
    });
    if (jsonOut) console.log(JSON.stringify(out, null, 2));
    else {
      console.log(
        `[youtube-upload] ${out.dryRun ? 'DRY RUN' : out.mock ? 'MOCK UPLOAD' : 'UPLOADED'}: "${out.title}" (${out.privacyStatus}) -> ${out.shortsUrl || out.mp4Info.fileName}`
      );
    }
    return out;
  }

  throw new Error(
    `Unknown youtube_upload command: "${cmd}". Supported: check-auth | set-client | login | logout | inspect | upload`
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli().catch((err) => {
    console.error(`[youtube_upload error] ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  });
}

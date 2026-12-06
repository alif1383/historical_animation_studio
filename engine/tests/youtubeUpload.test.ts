import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENGINE_ROOT = path.resolve(__dirname, '..');
const PLUGIN_ROOT = path.resolve(ENGINE_ROOT, '..');
const IN_PLUGIN_REPO = fs.existsSync(path.join(PLUGIN_ROOT, 'plugin.json'));

const ytMod = await import(
  pathToFileURL(path.join(ENGINE_ROOT, 'scripts', 'youtube_upload.mjs')).href
);

function makeBox(type: string, body: Uint8Array): Uint8Array {
  const out = new Uint8Array(8 + body.length);
  new DataView(out.buffer).setUint32(0, out.length, false);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(body, 8);
  return out;
}

function concatBytes(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((acc, p) => acc + p.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.length;
  }
  return out;
}

function makeSyntheticMp4(opts: {
  width: number;
  height: number;
  durationSec: number;
  includeAudio?: boolean;
}): Uint8Array {
  const ftypBody = new Uint8Array(12);
  ftypBody.set([0x69, 0x73, 0x6f, 0x6d], 0); // 'isom'
  ftypBody.set([0x6d, 0x70, 0x34, 0x32], 8); // 'mp42'
  const ftyp = makeBox('ftyp', ftypBody);

  const mvhdBody = new Uint8Array(100);
  const mvhdView = new DataView(mvhdBody.buffer);
  mvhdView.setUint32(12, 1000, false);
  mvhdView.setUint32(16, Math.round(opts.durationSec * 1000), false);
  const mvhd = makeBox('mvhd', mvhdBody);

  const makeTrack = (
    handler: string,
    codec: string,
    width: number,
    height: number
  ): Uint8Array => {
    const tkhdBody = new Uint8Array(84);
    const tkhdView = new DataView(tkhdBody.buffer);
    tkhdView.setUint32(76, (width << 16) >>> 0, false);
    tkhdView.setUint32(80, (height << 16) >>> 0, false);
    const tkhd = makeBox('tkhd', tkhdBody);

    const hdlrBody = new Uint8Array(24);
    for (let i = 0; i < 4; i++) hdlrBody[8 + i] = handler.charCodeAt(i);
    const hdlr = makeBox('hdlr', hdlrBody);

    const stsdBody = new Uint8Array(24);
    for (let i = 0; i < 4; i++) stsdBody[12 + i] = codec.charCodeAt(i);
    const stsd = makeBox('stsd', stsdBody);

    const stbl = makeBox('stbl', stsd);
    const minf = makeBox('minf', stbl);
    const mdia = makeBox('mdia', concatBytes([hdlr, minf]));
    return makeBox('trak', concatBytes([tkhd, mdia]));
  };

  const tracks = [makeTrack('vide', 'avc1', opts.width, opts.height)];
  if (opts.includeAudio !== false) {
    tracks.push(makeTrack('soun', 'mp4a', 0, 0));
  }

  const moov = makeBox('moov', concatBytes([mvhd, ...tracks]));
  return concatBytes([ftyp, moov]);
}

function makeMockResponse(
  status: number,
  body: any = {},
  headers: Record<string, string> = {}
): Response {
  const lowerHeaders = new Map<string, string>(
    Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v])
  );
  const bodyStr = typeof body === 'string' ? body : JSON.stringify(body);
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get(name: string) {
        return lowerHeaders.get(name.toLowerCase()) ?? null;
      },
    } as Headers,
    async json() {
      return typeof body === 'string' ? JSON.parse(body) : body;
    },
    async text() {
      return bodyStr;
    },
  } as Response;
}

describe('YouTube Shorts Upload CLI, OAuth2 PKCE & Resumable Uploader', () => {
  it('inspects synthetic MP4 buffers (vertical eligible, horizontal ineligible, >180s warning) and real exported MP4s', () => {
    const vertical = ytMod.inspectMp4Buffer(
      makeSyntheticMp4({ width: 720, height: 1280, durationSec: 31.6, includeAudio: true }),
      'short-vertical.mp4'
    );
    expect(vertical.ftyp).toBe('isom');
    expect(vertical.width).toBe(720);
    expect(vertical.height).toBe(1280);
    expect(vertical.aspectRatio).toBe('9:16');
    expect(vertical.hasVideo).toBe(true);
    expect(vertical.videoCodec).toBe('avc1');
    expect(vertical.hasAudio).toBe(true);
    expect(vertical.audioCodec).toBe('mp4a');
    expect(vertical.isVertical).toBe(true);
    expect(vertical.withinClassic60s).toBe(true);
    expect(vertical.isShortsEligible).toBe(true);
    expect(vertical.warnings).toHaveLength(0);

    const horizontal = ytMod.inspectMp4Buffer(
      makeSyntheticMp4({ width: 1280, height: 720, durationSec: 25, includeAudio: true }),
      'landscape.mp4'
    );
    expect(horizontal.aspectRatio).toBe('16:9');
    expect(horizontal.isVertical).toBe(false);
    expect(horizontal.isShortsEligible).toBe(false);
    expect(horizontal.warnings.some((w: string) => w.includes('not vertical'))).toBe(true);

    const tooLong = ytMod.inspectMp4Buffer(
      makeSyntheticMp4({ width: 1080, height: 1920, durationSec: 195, includeAudio: true }),
      'too-long.mp4'
    );
    expect(tooLong.isShortsEligible).toBe(false);
    expect(tooLong.warnings.some((w: string) => w.includes('180s'))).toBe(true);

    const installedExport = path.join(
      os.homedir(),
      '.gemini',
      'config',
      'plugins',
      'animated_history_studio',
      'engine',
      'exports',
      'history-zimmermann-telegram-720p-9x16.mp4'
    );
    if (fs.existsSync(installedExport)) {
      const realInfo = ytMod.inspectMp4File(installedExport);
      expect(realInfo.isShortsEligible).toBe(true);
      expect(realInfo.width).toBe(720);
      expect(realInfo.height).toBe(1280);
      expect(realInfo.hasAudio).toBe(true);
    }
  });

  it('builds YouTube Shorts metadata with #Shorts tag, limits, madeForKids, and publishAt validation', () => {
    const basic = ytMod.buildShortsMetadata({
      title: 'The Zimmermann Telegram',
      description: 'How Germany pulled the US into WWI.',
      tags: ['history', 'ww1', 'ww1', 'maps'],
    });
    expect(basic.snippet.title).toBe('The Zimmermann Telegram #Shorts');
    expect(basic.snippet.tags).toEqual(['history', 'ww1', 'maps']);
    expect(basic.snippet.categoryId).toBe('27');
    expect(basic.status.privacyStatus).toBe('private');
    expect(basic.status.selfDeclaredMadeForKids).toBe(false);

    const noTag = ytMod.buildShortsMetadata({
      title: 'Plain Title',
      description: 'No shorts hashtag requested.',
      noShortsTag: true,
    });
    expect(noTag.snippet.title).toBe('Plain Title');
    expect(noTag.snippet.description).not.toContain('#Shorts');

    const longTitle = 'A'.repeat(130);
    const clamped = ytMod.buildShortsMetadata({
      title: longTitle,
      tags: Array.from({ length: 30 }, (_, i) => `historytag_${i}_${'x'.repeat(20)}`),
    });
    expect(clamped.snippet.title.length).toBeLessThanOrEqual(100);
    expect(clamped.snippet.description).toContain('#Shorts');
    expect(clamped.snippet.tags.join(',').length).toBeLessThanOrEqual(500);

    expect(() =>
      ytMod.buildShortsMetadata({
        title: 'Scheduled Short',
        privacyStatus: 'public',
        publishAt: '2026-12-31T12:00:00Z',
      })
    ).toThrow(/requires --privacy private/);
  });

  it('handles PKCE generation, Google client JSON parsing, isolated check-auth masking, and mirror parity', async () => {
    const pkce = ytMod.generatePkcePair();
    expect(pkce.codeChallengeMethod).toBe('S256');
    expect(pkce.codeVerifier.length).toBeGreaterThanOrEqual(32);
    expect(pkce.codeChallenge.length).toBeGreaterThanOrEqual(32);
    expect(pkce.codeChallenge).not.toBe(pkce.codeVerifier);

    const parsedClient = ytMod.parseClientSecretPayload({
      installed: {
        client_id: '1234567890-testclient.apps.googleusercontent.com',
        client_secret: 'mock-client-secret-value-9999',
      },
    });
    expect(parsedClient.clientId).toBe('1234567890-testclient.apps.googleusercontent.com');
    expect(parsedClient.clientSecret).toBe('mock-client-secret-value-9999');

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'yt-auth-test-'));
    try {
      await ytMod.runCli(
        [
          'set-client',
          '--client-id',
          parsedClient.clientId,
          '--client-secret',
          parsedClient.clientSecret,
          '--config-dir',
          tmpDir,
          '--json',
        ],
        {}
      );
      const authStatus = await ytMod.runCli(['check-auth', '--config-dir', tmpDir, '--json'], {});
      expect(authStatus.hasClient).toBe(true);
      expect(authStatus.authenticated).toBe(false);
      expect(authStatus.clientIdMasked).toContain('****');
      expect(authStatus.clientIdMasked).not.toBe(parsedClient.clientId);
      expect(authStatus.clientSecretMasked).toContain('****');
      expect(authStatus.clientSecretMasked).not.toBe(parsedClient.clientSecret);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }

    if (IN_PLUGIN_REPO) {
      const engineScript = path.join(ENGINE_ROOT, 'scripts', 'youtube_upload.mjs');
      const skillScript = path.join(
        PLUGIN_ROOT,
        'skills',
        'history-youtube-upload',
        'scripts',
        'youtube_upload.mjs'
      );
      expect(fs.existsSync(skillScript)).toBe(true);
      const bufA = fs.readFileSync(engineScript);
      const bufB = fs.readFileSync(skillScript);
      expect(Buffer.compare(bufA, bufB)).toBe(0);
    }
  });

  it('performs token refresh, multi-chunk 308 -> 200 resumable upload, dry-run, and mock upload', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'yt-upload-test-'));
    try {
      // Create a >256KB synthetic MP4 so chunkMb=0.25 splits into 2 resumable PUT chunks
      const baseMp4 = makeSyntheticMp4({ width: 720, height: 1280, durationSec: 20, includeAudio: true });
      const paddedMp4 = new Uint8Array(300 * 1024);
      paddedMp4.set(baseMp4, 0);
      const mp4Path = path.join(tmpDir, 'test-short.mp4');
      fs.writeFileSync(mp4Path, paddedMp4);

      const dryRes = await ytMod.uploadVideoToYouTube({
        filePath: mp4Path,
        title: 'Dry Run Short',
        dryRun: true,
        configDir: tmpDir,
      });
      expect(dryRes.ok).toBe(true);
      expect(dryRes.dryRun).toBe(true);
      expect(dryRes.bytesUploaded).toBe(0);

      const mockRes = await ytMod.uploadVideoToYouTube({
        filePath: mp4Path,
        title: 'Mock Upload Short',
        mock: true,
        configDir: tmpDir,
      });
      expect(mockRes.ok).toBe(true);
      expect(mockRes.mock).toBe(true);
      expect(mockRes.videoId).toContain('mock-');
      expect(mockRes.shortsUrl).toContain('https://www.youtube.com/shorts/mock-');
      expect(mockRes.bytesUploaded).toBe(paddedMp4.byteLength);

      // Expired accessToken triggers refresh_token -> POST session -> 308 chunk 1 -> 200 chunk 2
      ytMod.writeYoutubeAuthConfig(
        {
          clientId: 'cid-test',
          clientSecret: 'csec-test',
          accessToken: 'expired-token',
          refreshToken: 'refresh-token-123',
          expiresAt: new Date(Date.now() - 120_000).toISOString(),
        },
        tmpDir
      );

      const calls: Array<{ url: string; method: string; contentRange?: string }> = [];
      let putIndex = 0;

      const fakeFetch = async (url: string, init: RequestInit = {}) => {
        const hdrs = (init.headers || {}) as Record<string, string>;
        calls.push({
          url,
          method: init.method || 'GET',
          contentRange: hdrs['Content-Range'],
        });

        if (url === ytMod.GOOGLE_OAUTH_TOKEN_URL) {
          return makeMockResponse(200, {
            access_token: 'fresh-token-xyz',
            expires_in: 3600,
          });
        }
        if (url === ytMod.YOUTUBE_RESUMABLE_UPLOAD_URL) {
          return makeMockResponse(
            200,
            {},
            { Location: 'https://upload.example.test/session/abc' }
          );
        }
        if (url === 'https://upload.example.test/session/abc') {
          putIndex += 1;
          if (putIndex === 1) {
            return makeMockResponse(308, '', { Range: 'bytes=0-262143' });
          }
          return makeMockResponse(200, { id: 'ytShort98765' });
        }
        return makeMockResponse(404, { error: 'unexpected url' });
      };

      const uploaded = await ytMod.uploadVideoToYouTube({
        filePath: mp4Path,
        title: 'Resumable Upload Test',
        chunkMb: 0.25,
        mock: false,
        configDir: tmpDir,
        fetchImpl: fakeFetch,
        retryDelayMs: 1,
      });

      expect(uploaded.ok).toBe(true);
      expect(uploaded.videoId).toBe('ytShort98765');
      expect(uploaded.shortsUrl).toBe('https://www.youtube.com/shorts/ytShort98765');
      expect(uploaded.bytesUploaded).toBe(paddedMp4.byteLength);
      expect(calls.map((c) => c.method)).toEqual(['POST', 'POST', 'PUT', 'PUT']);
      expect(calls[2].contentRange).toBe(`bytes 0-262143/${paddedMp4.byteLength}`);
      expect(calls[3].contentRange).toBe(
        `bytes 262144-${paddedMp4.byteLength - 1}/${paddedMp4.byteLength}`
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

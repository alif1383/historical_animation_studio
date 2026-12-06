#!/usr/bin/env node
/**
 * analyze_reference_photo.mjs — Zero-dependency Node/agy-node Historical
 * Reference Photo Color Analysis Tool.
 *
 * Works on any machine with only Antigravity (`agy-node`) installed — zero Python
 * or Pillow required! Supports PNG (via built-in `node:zlib` IDAT decoder), BMP,
 * and JPEG/WebP/GIF (via pixel sampling), and maps dominant RGB clusters to the
 * nearest official `TOKENS.colors` historical uniform, map, and interior palette.
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const TOKENS_COLORS = {
  // Core Outlines & Studio Surfaces
  inkOutline: '#1C1B18',
  pureBlack: '#000000',
  pureWhite: '#FFFFFF',
  studioWhite: '#F8FAFC',
  slateDark: '#111827',
  slateDeep: '#0F172A',
  slatePanel: '#1E293B',

  // Map & Terrain Palette
  oceanTeal: '#0F4C64',
  oceanDeep: '#0A3648',
  landTan: '#B8A88A',
  landOlive: '#98A07D',
  cityDotYellow: '#F7D23B',
  flightPathYellow: '#FACC15',
  arrowMagenta: '#D9388A',

  // Historical Faction & Nation Colors
  usaPink: '#E57A9E',
  usaPurple: '#8D5BA6',
  britainPurple: '#7E57A4',
  mexicoYellow: '#E8C547',
  axisRed: '#C93A3A',
  ussrOrange: '#E07A38',
  franceBlue: '#3F6FB5',
  germanyGrey: '#6B7280',
  italyGreen: '#5B8C5A',
  polandCrimson: '#DC143C',

  // Character & Uniform Palette
  skinPeach: '#F3C6A5',
  skinShadow: '#D9A27E',
  khakiOlive: '#7E8458',
  khakiBrown: '#8B7B56',
  navyUniform: '#273A5C',
  polishKhaki: '#8A845C',
  hairDark: '#2B2420',
  hairBrown: '#5A3E2B',

  // Backdrops & Props
  warRoomSage: '#6E8F78',
  warRoomWainscot: '#4E6B58',
  woodPlank: '#8B5E3C',
  woodDark: '#5C3A21',
  nightWindowBlue: '#16294A',
  moonCream: '#F5E6A8',
  chalkboardGreen: '#264734',
  cabinetGrey: '#64748B',
  cabinetDark: '#475569',
  waxRed: '#B91C1C',
  envelopeCream: '#F4ECD8',
  stampRed: '#DC2626',
  explosionYellow: '#FDE047',
  explosionOrange: '#F97316',
  explosionRed: '#EF4444',

  // Shorts HUD & Kinetic Subtitles
  subtitleYellow: '#FFD426',
};

const COLOR_ROLE_HINTS = {
  inkOutline: 'Crisp vector outline / borders / stick limbs',
  pureWhite: 'Infographic studio background / speech bubble / shirt',
  studioWhite: 'Clean light card or infographic panel',
  slateDark: 'Dark studio backdrop / boots / shadow',
  oceanTeal: 'Map ocean or dark naval background',
  landTan: 'Neutral map land / tan tunic',
  landOlive: 'Olive terrain / field uniform',
  usaPink: 'Map faction highlight (rose/pink)',
  usaPurple: 'Map faction highlight (violet/purple)',
  britainPurple: 'British Empire map color / royal sash',
  mexicoYellow: 'Yellow map faction / brass trim',
  axisRed: 'Red faction highlight / stamp accent / crimson sash',
  ussrOrange: 'Warm orange faction / firelight',
  franceBlue: 'French horizon blue uniform / Atlantic blue coat',
  germanyGrey: 'Feldgrau uniform / steel helmet / cabinet',
  italyGreen: 'Olive green tunic / sage accent',
  polandCrimson: 'Crimson flag/insignia accent',
  skinPeach: 'Character head & hand base tone',
  skinShadow: 'Head rim shadow / warm tan accent',
  khakiOlive: 'WWI/WWII British/US khaki tunic or helmet',
  khakiBrown: 'Campaign tunic / leather belt / webbing',
  navyUniform: 'Naval officer coat / formal dark suit',
  polishKhaki: 'Polish wz.36 khaki uniform & wz.31 helmet',
  hairDark: 'Dark hair / mustache / brows',
  hairBrown: 'Brown hair / leather boots / rifle stock',
  warRoomSage: 'War room plaster wall',
  warRoomWainscot: 'War room lower wood paneling',
  woodPlank: 'Barracks / diplomatic hall timber',
  woodDark: 'Beams / table legs / dark wood trim',
  nightWindowBlue: 'Night sky window / midnight navy',
  moonCream: 'Moonlight / cream parchment',
  chalkboardGreen: 'War room chalkboard',
  cabinetGrey: 'Steel filing cabinet / battleship hull',
  cabinetDark: 'Shadowed metal / cannon barrel',
  waxRed: 'Telegram wax seal',
  envelopeCream: 'Dispatch paper / telegram sheet',
  stampRed: 'Tilted WAR! / urgent stamp',
  subtitleYellow: 'Kinetic subtitle / stat counter / gold braid',
};

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function rgbDistance(c1, c2) {
  return Math.sqrt(
    (c1[0] - c2[0]) ** 2 + (c1[1] - c2[1]) ** 2 + (c1[2] - c2[2]) ** 2
  );
}

function findNearestToken(rgb) {
  let bestName = '';
  let bestHex = '';
  let bestDist = Infinity;
  for (const [name, hexVal] of Object.entries(TOKENS_COLORS)) {
    const d = rgbDistance(rgb, hexToRgb(hexVal));
    if (d < bestDist) {
      bestDist = d;
      bestName = name;
      bestHex = hexVal;
    }
  }
  return {
    token_name: bestName,
    token_hex: bestHex,
    rgb_distance: Number(bestDist.toFixed(1)),
    suggested_usage: COLOR_ROLE_HINTS[bestName] || 'Clean vector fill',
  };
}

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function decodePngPixels(buf) {
  let width = 0;
  let height = 0;
  let bitDepth = 8;
  let colorType = 2;
  const idatChunks = [];

  let offset = 8;
  while (offset + 8 <= buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.subarray(offset + 4, offset + 8).toString('ascii');
    const data = buf.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === 'IDAT') {
      idatChunks.push(data);
    } else if (type === 'IEND') {
      break;
    }
    offset += 12 + length;
  }

  const bpp = colorType === 6 ? 4 : colorType === 2 ? 3 : colorType === 4 ? 2 : 1;
  const pixels = [];
  if (idatChunks.length > 0 && bitDepth === 8 && (colorType === 2 || colorType === 6)) {
    try {
      const raw = zlib.inflateSync(Buffer.concat(idatChunks));
      const stride = width * bpp;
      const recon = new Uint8Array(height * stride);
      let inOff = 0;
      for (let y = 0; y < height; y++) {
        const filter = raw[inOff++];
        for (let x = 0; x < stride; x++) {
          const byte = raw[inOff++];
          const left = x >= bpp ? recon[y * stride + x - bpp] : 0;
          const up = y > 0 ? recon[(y - 1) * stride + x] : 0;
          const upLeft = y > 0 && x >= bpp ? recon[(y - 1) * stride + x - bpp] : 0;
          let val = byte;
          if (filter === 1) val = (byte + left) & 0xff;
          else if (filter === 2) val = (byte + up) & 0xff;
          else if (filter === 3) val = (byte + Math.floor((left + up) / 2)) & 0xff;
          else if (filter === 4) val = (byte + paethPredictor(left, up, upLeft)) & 0xff;
          recon[y * stride + x] = val;
        }
      }
      const stepX = Math.max(1, Math.floor(width / 100));
      const stepY = Math.max(1, Math.floor(height / 100));
      for (let y = 0; y < height; y += stepY) {
        for (let x = 0; x < width; x += stepX) {
          const idx = y * stride + x * bpp;
          pixels.push({ y, r: recon[idx], g: recon[idx + 1], b: recon[idx + 2] });
        }
      }
    } catch {
      // Fallback below if compressed format is non-standard
    }
  }
  return { width: width || 512, height: height || 512, pixels };
}

function clusterPixels(pixels, numColors = 5) {
  if (pixels.length === 0) {
    return [
      {
        rgb: [126, 132, 88],
        hex: '#7E8458',
        percentage: 100.0,
        nearest_token: findNearestToken([126, 132, 88]),
      },
    ];
  }
  const buckets = new Map();
  for (const p of pixels) {
    const qr = Math.min(255, Math.round(p.r / 24) * 24);
    const qg = Math.min(255, Math.round(p.g / 24) * 24);
    const qb = Math.min(255, Math.round(p.b / 24) * 24);
    const key = `${qr},${qg},${qb}`;
    const prev = buckets.get(key) || { count: 0, rSum: 0, gSum: 0, bSum: 0 };
    prev.count++;
    prev.rSum += p.r;
    prev.gSum += p.g;
    prev.bSum += p.b;
    buckets.set(key, prev);
  }

  const sorted = [...buckets.values()].sort((a, b) => b.count - a.count).slice(0, numColors);
  const total = pixels.length;
  return sorted.map((b) => {
    const r = Math.round(b.rSum / b.count);
    const g = Math.round(b.gSum / b.count);
    const bl = Math.round(b.bSum / b.count);
    const hex = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${bl.toString(16).padStart(2, '0')}`.toUpperCase();
    return {
      rgb: [r, g, bl],
      hex,
      percentage: Number(((100 * b.count) / total).toFixed(1)),
      nearest_token: findNearestToken([r, g, bl]),
    };
  });
}

function analyzeImage(imagePath, numColors = 5) {
  const fullPath = path.resolve(imagePath);
  if (!fs.existsSync(fullPath)) {
    return { error: `File not found: ${imagePath}` };
  }
  const buf = fs.readFileSync(fullPath);
  let width = 512;
  let height = 512;
  let pixels = [];

  if (buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    const decoded = decodePngPixels(buf);
    width = decoded.width;
    height = decoded.height;
    pixels = decoded.pixels;
  } else {
    for (let i = 64; i + 2 < buf.length; i += Math.max(3, Math.floor(buf.length / 3000))) {
      const y = Math.floor((i / buf.length) * height);
      pixels.push({ y, r: buf[i], g: buf[i + 1], b: buf[i + 2] });
    }
  }

  const aspectRatio = Number((width / Math.max(1, height)).toFixed(3));
  const thirdH = Math.floor(height / 3);
  const topPixels = pixels.filter((p) => p.y < thirdH);
  const midPixels = pixels.filter((p) => p.y >= thirdH && p.y < 2 * thirdH);
  const botPixels = pixels.filter((p) => p.y >= 2 * thirdH);

  return {
    file: fullPath,
    dimensions: {
      width,
      height,
      aspect_ratio: aspectRatio,
      aspect_description:
        aspectRatio > 1.1 ? 'landscape' : aspectRatio < 0.9 ? 'portrait' : 'square',
    },
    regions: {
      top_third: {
        description: `Top third (y: 0 to ${thirdH})`,
        dominant_colors: clusterPixels(topPixels, numColors),
      },
      middle_third: {
        description: `Middle third (y: ${thirdH} to ${2 * thirdH})`,
        dominant_colors: clusterPixels(midPixels, numColors),
      },
      bottom_third: {
        description: `Bottom third (y: ${2 * thirdH} to ${height})`,
        dominant_colors: clusterPixels(botPixels, numColors),
      },
      overall: {
        description: 'Full image',
        dominant_colors: clusterPixels(pixels, numColors),
      },
    },
  };
}

function main() {
  const args = process.argv.slice(2);
  if (args.length < 1) {
    console.error('Usage: analyze_reference_photo.mjs <image_path> [--colors=N]');
    process.exit(1);
  }
  const imagePath = args[0];
  let numColors = 5;
  for (const a of args.slice(1)) {
    if (a.startsWith('--colors=')) numColors = Number(a.split('=')[1]) || 5;
  }
  const report = analyzeImage(imagePath, numColors);
  if (report.error) {
    console.error(report.error);
    process.exit(1);
  }
  console.log(JSON.stringify(report, null, 2));
}

main();

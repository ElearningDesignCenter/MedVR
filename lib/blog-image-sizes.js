import { dimensionsFromUrl, positiveSize } from './blog-images';

/** Read width and height from the start of a PNG, GIF, WEBP, or JPEG buffer. */
export function dimensionsFromBuffer(buf) {
  if (!buf || buf.length < 10) return null;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf.length >= 24) {
    return positiveSize(buf.readUInt32BE(16), buf.readUInt32BE(20));
  }
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) {
    return positiveSize(buf.readUInt16LE(6), buf.readUInt16LE(8));
  }
  if (buf.length >= 30 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    const chunk = buf.toString('ascii', 12, 16);
    if (chunk === 'VP8X' && buf.length >= 30) {
      return positiveSize(1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3));
    }
    if (chunk === 'VP8 ' && buf.length >= 30) {
      return positiveSize(buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff);
    }
    if (chunk === 'VP8L' && buf.length >= 25) {
      const bits = buf.readUInt32LE(21);
      return positiveSize((bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1);
    }
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) {
        i += 1;
        continue;
      }
      const marker = buf[i + 1];
      if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
        i += 2;
        continue;
      }
      if (i + 4 > buf.length) break;
      if (
        (marker >= 0xc0 && marker <= 0xc3)
        || (marker >= 0xc5 && marker <= 0xc7)
        || (marker >= 0xc9 && marker <= 0xcb)
        || (marker >= 0xcd && marker <= 0xcf)
      ) {
        return positiveSize(buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5));
      }
      const length = buf.readUInt16BE(i + 2);
      if (length < 2) break;
      i += 2 + length;
    }
  }
  return null;
}

const memory = new Map();
let active = 0;
const waiters = [];
const MAX_PARALLEL = 4;
const HEADER_BYTES = 262144;

function withSlot(task) {
  return new Promise((resolve, reject) => {
    const run = () => {
      active += 1;
      task().then(resolve, reject).finally(() => {
        active -= 1;
        const next = waiters.shift();
        if (next) next();
      });
    };
    if (active < MAX_PARALLEL) run();
    else waiters.push(run);
  });
}

async function readHeader(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        Range: `bytes=0-${HEADER_BYTES - 1}`,
        'User-Agent': 'MedVR-Education-image-size',
      },
      next: { revalidate: 86400 },
    });
    if (!response.ok || !response.body) return null;
    const reader = response.body.getReader();
    const chunks = [];
    let total = 0;
    while (total < HEADER_BYTES) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      total += value.length;
    }
    await reader.cancel().catch(() => {});
    return dimensionsFromBuffer(Buffer.concat(chunks.map((chunk) => Buffer.from(chunk))));
  } finally {
    clearTimeout(timer);
  }
}

async function sizeFor(url) {
  if (memory.has(url)) return memory.get(url);
  const named = dimensionsFromUrl(url);
  if (named) {
    memory.set(url, named);
    return named;
  }
  const pending = withSlot(() => readHeader(url).catch(() => null));
  memory.set(url, pending);
  try {
    const size = await pending;
    memory.set(url, size);
    return size;
  } catch {
    memory.set(url, null);
    return null;
  }
}

/** Map of image URL to { width, height }. URLs we cannot measure are omitted. */
export async function resolveImageSizes(urls) {
  const unique = [...new Set((urls || []).filter(Boolean))];
  const measured = await Promise.all(unique.map(async (url) => [url, await sizeFor(url)]));
  return Object.fromEntries(measured.filter(([, size]) => size));
}

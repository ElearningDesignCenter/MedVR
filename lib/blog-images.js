/**
 * Blog body images.
 *
 * Migrated WordPress posts store pictures as a whole paragraph:
 *   [Image: https://example.com/photo.jpg]
 *   [Image: https://example.com/photo.jpg | Alt text]
 * The pipe form is optional. A line with no alt uses the post title.
 *
 * Native Sanity image blocks (alt, caption, asset) are supported too.
 */

const IMAGE_LINE = /^\[Image:\s*(https?:\/\/[^\]|]+?)(?:\s*\|\s*([\s\S]*?))?\s*\]$/;
const SIZE_IN_PATH = /(?:^|[^\d])(\d{2,5})x(\d{2,5})(?=\.[a-z0-9]+(?:[?#]|$))/i;
const ASSET_REF = /^image-(.+)-(\d+)x(\d+)-([a-z0-9]+)$/i;

/** Used when a URL does not advertise its pixel size. 16:9 matches most VR stills. */
export const DEFAULT_IMAGE_SIZE = { width: 1200, height: 675 };

const NEXT_IMAGE_HOSTS = new Set([
  'medvr.education',
  'prismic-io.s3.amazonaws.com',
  'images.unsplash.com',
  'cdn.sanity.io',
]);

export function parseImagePlaceholder(text) {
  if (!text || typeof text !== 'string') return null;
  const match = text.trim().match(IMAGE_LINE);
  if (!match) return null;
  return {
    url: match[1].trim(),
    alt: (match[2] || '').trim(),
  };
}

/** The whole block is an image placeholder, including when the line is split across spans. */
export function blockImagePlaceholder(block) {
  const children = block?.children;
  if (!children?.length) return null;
  const text = children.map((child) => child?.text || '').join('');
  return parseImagePlaceholder(text);
}

export function collectBodyImageUrls(body) {
  if (!Array.isArray(body)) return [];
  const urls = [];
  for (const block of body) {
    const image = blockImagePlaceholder(block);
    if (image?.url) urls.push(image.url);
  }
  return urls;
}

export function dimensionsFromUrl(url) {
  try {
    const match = new URL(url).pathname.match(SIZE_IN_PATH);
    if (!match) return null;
    return positiveSize(Number(match[1]), Number(match[2]));
  } catch {
    return null;
  }
}

export function dimensionsFromAssetRef(ref) {
  const match = String(ref || '').match(ASSET_REF);
  if (!match) return null;
  return positiveSize(Number(match[2]), Number(match[3]));
}

/** Public CDN url for a Sanity image reference. Empty when the project id is unavailable. */
export function sanityCdnUrl(ref) {
  const match = String(ref || '').match(ASSET_REF);
  if (!match) return '';
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';
  if (!projectId) return '';
  return `https://cdn.sanity.io/images/${projectId}/${dataset}/${match[1]}-${match[2]}x${match[3]}.${match[4]}`;
}

export function canUseNextImage(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && NEXT_IMAGE_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

export function resolveAlt(explicit, fallback) {
  const alt = String(explicit || '').trim();
  if (alt) return alt;
  const fromPost = String(fallback || '').trim();
  return fromPost || 'MedVR Education';
}

/**
 * Pixel size for a native Sanity image block.
 * Prefers the projected asset dimensions, then the size encoded in the asset id.
 */
export function sanityImageSource(block) {
  if (!block || block._type !== 'image') return null;
  const ref = block.asset?._ref || block.asset?._id || '';
  const src = (typeof block.src === 'string' && block.src) || sanityCdnUrl(ref);
  if (!src) return null;
  const fromRef = dimensionsFromAssetRef(ref);
  const fromUrl = dimensionsFromUrl(src);
  const size = positiveSize(Number(block.width), Number(block.height)) || fromRef || fromUrl;
  return {
    src,
    alt: typeof block.alt === 'string' ? block.alt : '',
    caption: typeof block.caption === 'string' ? block.caption.trim() : '',
    width: size?.width || null,
    height: size?.height || null,
  };
}

export function positiveSize(width, height) {
  if (!Number.isFinite(width) || !Number.isFinite(height)) return null;
  if (width < 16 || height < 16) return null;
  return { width: Math.round(width), height: Math.round(height) };
}

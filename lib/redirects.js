/**
 * Permanent redirects from the legacy WordPress site.
 * `data/redirects.json` is the source of truth (source path, no trailing slash).
 * Middleware also sends any unlisted `/solution/:slug` to `/simulation-library/:slug`.
 */

import rules from '@/data/redirects.json';

/** @type {Map<string, string>} */
const REDIRECTS = new Map(rules.map((rule) => [rule.source, rule.destination]));

const HARDCODED = {
  '/demo': 'https://calendly.com/m-laduke/30min',
};

export function normalizePath(pathname) {
  if (!pathname) return '/';
  let path = pathname;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    path = pathname;
  }
  path = path.replace(/\/{2,}/g, '/');
  if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
  path = path.toLowerCase();
  if (!path.startsWith('/')) path = `/${path}`;
  return path || '/';
}

/**
 * @param {string} pathname
 * @returns {string | null} Destination path or absolute URL. Null when the request should continue.
 */
export function resolveLegacyRedirect(pathname) {
  if (!pathname || pathname.startsWith('/_next') || pathname.startsWith('/api')) return null;
  if (pathname.split('/').pop()?.includes('.')) return null;

  const normalized = normalizePath(pathname);
  const hardcoded = HARDCODED[normalized];
  if (hardcoded) return hardcoded;

  const mapped = REDIRECTS.get(normalized);
  if (mapped && mapped !== normalized) return mapped;

  const solution = normalized.match(/^\/solution\/([^/]+)$/);
  if (solution && !mapped) {
    const slug = solution[1];
    if (!slug || slug === 'feed') return '/simulation-library';
    return `/simulation-library/${slug}`;
  }

  if (normalized !== pathname) return normalized;
  return null;
}

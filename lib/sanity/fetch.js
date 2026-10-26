/**
 * lib/sanity/fetch.js
 *
 * A small async wrapper around sanityClient.fetch() so every page
 * component gets consistent error handling and Next.js cache options.
 *
 * Usage:
 *   import { fetchSanity } from '@/lib/sanity/fetch';
 *   import { ALL_POSTS_QUERY } from '@/lib/sanity/queries';
 *
 *   // Revalidate every 60 seconds (ISR)
 *   const posts = await fetchSanity(ALL_POSTS_QUERY, {}, { next: { revalidate: 60 } });
 *
 *   // On-demand revalidation (revalidate: false = cache until webhook fires)
 *   const post = await fetchSanity(POST_BY_SLUG_QUERY, { slug }, { next: { revalidate: false } });
 */

import { sanityClient } from './client';

/**
 * @template T
 * @param {string} query                  GROQ query string
 * @param {Record<string, unknown>} params Query parameters
 * @param {import('@sanity/client').QueryOptions} options  Next.js fetch options passed to the underlying request
 * @returns {Promise<T>}
 */
export async function fetchSanity(query, params = {}, options = {}) {
  try {
    return await sanityClient.fetch(query, params, options);
  } catch (err) {
    console.error('[Sanity fetch error]', err);
    throw new Error(`Sanity fetch failed: ${err.message}`);
  }
}

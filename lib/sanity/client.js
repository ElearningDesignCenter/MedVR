/**
 * lib/sanity/client.js
 *
 * Two clients:
 *
 *  sanityClient   – public read-only, used in Server Components and API routes
 *                   for all data fetching. No token needed.
 *
 *  sanityWriteClient – uses SANITY_API_TOKEN for webhook handlers and any
 *                      server-side mutations. Never exposed to the browser.
 *
 * Both use the CDN (useCdn: true) in production for fast global reads.
 * CDN is disabled during preview / draft mode where fresh data is required.
 */

import { createClient } from '@sanity/client';

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset   = process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production';
const apiVersion = '2024-01-01'; // pin to a stable API date

if (!projectId) {
  throw new Error(
    'Please define NEXT_PUBLIC_SANITY_PROJECT_ID in .env.local'
  );
}

/** Public read client - safe to use in any Server Component */
export const sanityClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: process.env.NODE_ENV === 'production',
});

/** Write / admin client - server-only, never import in client components */
export const sanityWriteClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  token: process.env.SANITY_API_TOKEN, // editor or admin token
});
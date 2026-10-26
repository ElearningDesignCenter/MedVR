/**
 * lib/sanity/image.js
 *
 * Wraps @sanity/image-url so every component can build optimised image URLs
 * from Sanity asset references without repeating the builder setup.
 *
 * Usage:
 *   import { urlFor } from '@/lib/sanity/image';
 *   <img src={urlFor(post.coverImage).width(800).auto('format').url()} />
 */

import { createImageUrlBuilder } from '@sanity/image-url';
import { sanityClient } from './client';

const builder = createImageUrlBuilder(sanityClient);

/**
 * @param {import('@sanity/types').SanityImageSource} source
 * @returns {import('@sanity/image-url/lib/types/builder').ImageUrlBuilder}
 */
export function urlFor(source) {
  return builder.image(source);
}
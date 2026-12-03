/**
 * lib/sanity/queries.js
 *
 * All GROQ queries for the MedVR Education site, grouped by content type.
 * Import the query string + the fetch helper together:
 *
 *   import { fetchSanity } from '@/lib/sanity/fetch';
 *   import { ALL_POSTS_QUERY } from '@/lib/sanity/queries';
 *   const posts = await fetchSanity(ALL_POSTS_QUERY);
 */

/* ─────────────────────────────────────────────────────────────
   BLOG POSTS
   ───────────────────────────────────────────────────────────── */

/** All published posts - lightweight list for the blog index */
export const ALL_POSTS_QUERY = `
  *[_type == "post" && defined(slug.current)] | order(publishedAt desc) {
    _id,
    title,
    slug,
    publishedAt,
    excerpt,
    coverImage,
    "category": category->{ title, slug },
    "author": author->{ name, photo, role }
  }
`;

/** Single post by slug - full content including rich text body */
export const POST_BY_SLUG_QUERY = `
  *[_type == "post" && slug.current == $slug][0] {
    _id,
    title,
    slug,
    publishedAt,
    excerpt,
    coverImage,
    body[]{
      ...,
      _type == "image" => {
        ...,
        "src": asset->url,
        "width": asset->metadata.dimensions.width,
        "height": asset->metadata.dimensions.height
      }
    },
    seo,
    _updatedAt,
    "category": category->{ title, slug },
    "author": author->{ name, photo, role, bio }
  }
`;

/** Posts for sitemap.xml — slug plus the real Sanity timestamps. */
export const SITEMAP_POSTS_QUERY = `
  *[_type == "post" && defined(slug.current)] {
    "slug": slug.current,
    "updatedAt": _updatedAt,
    publishedAt
  }
`;

/** All post slugs - used by generateStaticParams in [slug]/page.js */
export const ALL_POST_SLUGS_QUERY = `
  *[_type == "post" && defined(slug.current)] {
    "slug": slug.current
  }
`;

/** Posts filtered by category slug */
export const POSTS_BY_CATEGORY_QUERY = `
  *[_type == "post" && category->slug.current == $categorySlug] | order(publishedAt desc) {
    _id,
    title,
    slug,
    publishedAt,
    excerpt,
    coverImage,
    "category": category->{ title, slug },
    "author": author->{ name, photo, role }
  }
`;

/* ─────────────────────────────────────────────────────────────
   BLOG CATEGORIES
   ───────────────────────────────────────────────────────────── */

export const ALL_CATEGORIES_QUERY = `
  *[_type == "category"] | order(title asc) {
    _id,
    title,
    slug,
    description
  }
`;

/* ─────────────────────────────────────────────────────────────
   AI HUMANS / PERSONAS
   ───────────────────────────────────────────────────────────── */

/** All AI Human solution cards - ordered by the editor-set `order` field */
export const ALL_AI_HUMANS_QUERY = `
  *[_type == "aiHuman"] | order(order asc) {
    _id,
    name,
    slug,
    specialty,
    persona,
    image,
    useCases,
    badge,
    featured,
    order
  }
`;

/** Featured AI Humans only - for homepage / hero highlights */
export const FEATURED_AI_HUMANS_QUERY = `
  *[_type == "aiHuman" && featured == true] | order(order asc) {
    _id,
    name,
    slug,
    specialty,
    persona,
    image,
    badge
  }
`;

/** Single AI Human by slug */
export const AI_HUMAN_BY_SLUG_QUERY = `
  *[_type == "aiHuman" && slug.current == $slug][0] {
    _id,
    name,
    slug,
    specialty,
    persona,
    image,
    useCases,
    badge,
    featured
  }
`;

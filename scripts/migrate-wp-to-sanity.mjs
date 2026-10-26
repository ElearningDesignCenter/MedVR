import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { createClient } from '@sanity/client';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '..', '.env.local') });

const WP_BASE        = 'https://medvr.education/wp-json/wp/v2';
const SANITY_PROJECT = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const SANITY_TOKEN   = process.env.SANITY_API_TOKEN;
const SANITY_DATASET = process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production';

if (!SANITY_PROJECT || !SANITY_TOKEN) {
  console.error('Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_API_TOKEN');
  process.exit(1);
}

const sanity = createClient({
  projectId:  SANITY_PROJECT,
  dataset:    SANITY_DATASET,
  apiVersion: '2024-01-01',
  token:      SANITY_TOKEN,
  useCdn:     false,
});

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function decodeHtml(html) {
  return html
    .replace(/&amp;/g,   '&')
    .replace(/&lt;/g,    '<')
    .replace(/&gt;/g,    '>')
    .replace(/&quot;/g,  '"')
    .replace(/&#8217;/g, "'")
    .replace(/&#8216;/g, "'")
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '-')
    .replace(/&hellip;/g,'…')
    .replace(/&nbsp;/g,  ' ')
    .replace(/&#(\d+);/g, (_, c) => String.fromCharCode(parseInt(c)));
}

function stripTags(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function key() { return Math.random().toString(36).slice(2, 10); }

function htmlToPortableText(html) {
  if (!html) return [];
  const blocks = [];
  const parts = html
    .replace(/<br\s*\/?>/gi, ' ')
    .split(/(?=<h[2-3])|(?<=<\/h[2-3]>)|(?=<p)|(?<=<\/p>)|(?=<figure)|(?<=<\/figure>)/)
    .filter(p => p.trim());

  for (const part of parts) {
    const t = part.trim();
    if (!t) continue;

    const h2 = t.match(/^<h2[^>]*>([\s\S]*?)<\/h2>/i);
    if (h2) {
      blocks.push({ _type: 'block', _key: key(), style: 'h2', markDefs: [],
        children: [{ _type: 'span', _key: key(), text: decodeHtml(stripTags(h2[1])), marks: [] }] });
      continue;
    }

    const h3 = t.match(/^<h3[^>]*>([\s\S]*?)<\/h3>/i);
    if (h3) {
      blocks.push({ _type: 'block', _key: key(), style: 'h3', markDefs: [],
        children: [{ _type: 'span', _key: key(), text: decodeHtml(stripTags(h3[1])), marks: [] }] });
      continue;
    }

    const img = t.match(/<img[^>]+src="([^"]+)"[^>]*alt="([^"]*)"/i);
    if (img) {
      blocks.push({ _type: 'block', _key: key(), style: 'normal', markDefs: [],
        children: [{ _type: 'span', _key: key(), text: `[Image: ${img[1]}]`, marks: [] }] });
      continue;
    }

    const text = decodeHtml(stripTags(t));
    if (text.trim()) {
      blocks.push({ _type: 'block', _key: key(), style: 'normal', markDefs: [],
        children: [{ _type: 'span', _key: key(), text: text.trim(), marks: [] }] });
    }
  }

  return blocks.filter(b => b.children?.[0]?.text?.trim());
}

function getFeaturedImageUrl(post) {
  try {
    const media = post?._embedded?.['wp:featuredmedia']?.[0];
    if (media?.source_url) return media.source_url;
    const graph = post.aioseo_head_json?.schema?.['@graph'];
    if (graph) {
      const bp = graph.find(g => g['@type'] === 'BlogPosting');
      if (bp?.image?.url) return bp.image.url;
    }
  } catch {}
  return null;
}

async function wpFetch(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`WP fetch failed: ${res.status} ${url}`);
  return res.json();
}

async function fetchAllCategories() {
  console.log('Fetching categories...');
  const cats = await wpFetch(`${WP_BASE}/categories?per_page=100`);
  console.log(`  Found ${cats.length} categories`);
  return cats;
}

async function fetchAllPosts() {
  console.log('Fetching posts...');
  const all = [];
  let page = 1;
  while (true) {
    try {
      const batch = await wpFetch(`${WP_BASE}/posts?per_page=20&page=${page}&_embed=1`);
      if (!batch.length) break;
      all.push(...batch);
      console.log(`  Page ${page}: ${batch.length} posts (total: ${all.length})`);
      page++;
      await sleep(500);
    } catch (err) {
      // 400 means no more pages
      if (err.message.includes('400')) break;
      throw err;
    }
  }
  return all;
}

async function createCategories(wpCats) {
  console.log('\nCreating Sanity categories...');
  const map = {};
  for (const cat of wpCats) {
    if (!cat.count) continue;
    const doc = {
      _type: 'category',
      _id:   `cat-wp-${cat.id}`,
      title: cat.name,
      slug:  { _type: 'slug', current: cat.slug },
      description: stripTags(cat.description || ''),
    };
    await sanity.createOrReplace(doc);
    map[cat.id] = doc._id;
    console.log(`  ✓ ${cat.name}`);
  }
  return map;
}

async function createAuthor() {
  console.log('\nCreating author...');
  const doc = {
    _type: 'author',
    _id:   'author-medvr-ed',
    name:  'MedVR Ed',
    slug:  { _type: 'slug', current: 'medvr-ed' },
    role:  'MedVR Education Editorial Team',
    bio:   'The MedVR Education team covering XR healthcare simulation and training.',
  };
  await sanity.createOrReplace(doc);
  console.log('  ✓ MedVR Ed');
  return doc._id;
}

async function createPosts(wpPosts, catMap, authorId) {
  console.log('\nCreating Sanity posts...');
  let ok = 0, fail = 0;

  for (const post of wpPosts) {
    try {
      const title      = decodeHtml(post.title.rendered);
      const excerpt    = decodeHtml(stripTags(post.excerpt.rendered)).slice(0, 200);
      const body       = htmlToPortableText(post.content.rendered);
      const published  = post.date_gmt ? `${post.date_gmt}Z` : new Date().toISOString();
      const imageUrl   = getFeaturedImageUrl(post);
      const wpCatId    = post.categories?.[0];
      const sanCatId   = wpCatId ? catMap[wpCatId] : null;
      const metaTitle  = post.aioseo_head_json?.title || title;
      const metaDesc   = post.aioseo_head_json?.description || excerpt;

      const doc = {
        _type:       'post',
        _id:         `post-wp-${post.id}`,
        title,
        slug:        { _type: 'slug', current: post.slug },
        publishedAt: published,
        excerpt,
        body,
        author:      { _type: 'reference', _ref: authorId },
        ...(sanCatId && { category: { _type: 'reference', _ref: sanCatId } }),
        ...(imageUrl && { coverImage: { _type: 'image', alt: imageUrl } }),
        seo: { metaTitle, metaDescription: metaDesc },
      };

      await sanity.createOrReplace(doc);
      ok++;
      console.log(`  ✓ [${ok}/${wpPosts.length}] ${title.slice(0, 70)}`);
      await sleep(200);
    } catch (err) {
      fail++;
      console.error(`  ✗ Failed: ${post.slug} - ${err.message}`);
    }
  }

  return { ok, fail };
}

async function main() {
  console.log('=== WordPress → Sanity Migration ===');
  console.log(`Project: ${SANITY_PROJECT} / ${SANITY_DATASET}\n`);

  const [wpCats, wpPosts] = await Promise.all([
    fetchAllCategories(),
    fetchAllPosts(),
  ]);

  const catMap   = await createCategories(wpCats);
  const authorId = await createAuthor();
  const { ok, fail } = await createPosts(wpPosts, catMap, authorId);

  console.log('\n=== Done ===');
  console.log(`Posts created: ${ok}`);
  console.log(`Posts failed:  ${fail}`);
  console.log('\nOpen /admin/studio to review imported content.');
}

main().catch(err => { console.error(err); process.exit(1); });
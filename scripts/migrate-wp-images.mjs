import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { createClient } from '@sanity/client';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '..', '.env.local') });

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

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function uploadImageToSanity(imageUrl) {
  try {
    const res = await fetch(imageUrl);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buffer    = await res.arrayBuffer();
    const filename  = imageUrl.split('/').pop().split('?')[0] || 'image.jpg';
    const mimeType  = res.headers.get('content-type') || 'image/jpeg';
    const asset = await sanity.assets.upload('image', Buffer.from(buffer), {
      filename,
      contentType: mimeType,
    });
    return asset._id;
  } catch (err) {
    console.error(`  ✗ Upload failed: ${err.message}`);
    return null;
  }
}

async function main() {
  console.log('=== Fixing Cover Images for Migrated Posts ===\n');

  const posts = await sanity.fetch(
    `*[_type == "post" && defined(coverImage.alt) && coverImage.alt match "http*"] { _id, title, coverImage }`
  );

  console.log(`Found ${posts.length} posts to fix\n`);

  let fixed = 0, failed = 0;

  for (const post of posts) {
    const imageUrl = post.coverImage?.alt;
    if (!imageUrl || !imageUrl.startsWith('http')) { failed++; continue; }

    console.log(`[${fixed + failed + 1}/${posts.length}] ${post.title?.slice(0, 60)}`);
    console.log(`  URL: ${imageUrl.split('/').pop()}`);

    const assetId = await uploadImageToSanity(imageUrl);

    if (assetId) {
      await sanity.patch(post._id).set({
        coverImage: {
          _type: 'image',
          asset: { _type: 'reference', _ref: assetId },
          alt:   post.title || '',
        }
      }).commit();
      console.log(`  ✓ Done`);
      fixed++;
    } else {
      failed++;
    }

    await sleep(300);
  }

  console.log(`\n=== Complete ===`);
  console.log(`Fixed:  ${fixed}`);
  console.log(`Failed: ${failed}`);
}

main().catch(err => { console.error(err); process.exit(1); });
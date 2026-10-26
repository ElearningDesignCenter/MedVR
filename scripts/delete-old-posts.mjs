import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { createClient } from '@sanity/client';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '..', '.env.local') });

const sanity = createClient({
  projectId:  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset:    process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production',
  apiVersion: '2024-01-01',
  token:      process.env.SANITY_API_TOKEN,
  useCdn:     false,
});

const posts = await sanity.fetch(
  '*[_type=="post"] | order(publishedAt desc) { _id, title, publishedAt }'
);

console.log('\nKeeping these 5:');
posts.slice(0, 5).forEach((p, i) => console.log(`  ${i + 1}. ${p.title}`));

const toDelete = posts.slice(5);
console.log(`\nDeleting ${toDelete.length} posts...`);

for (const p of toDelete) {
  await sanity.delete(p._id);
  console.log(`  ✓ ${p.title?.slice(0, 60)}`);
}

console.log('\nDone!');
// scripts/revert-cdn-const.mjs
import fsp from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILES = ['data/home.js', 'data/site.js'];
const OLD = `const CDN = '/assets/medvr/cdn'`;
const NEW = `const CDN = 'https://medvr.education/wp-content/cache/wpspeed/images'`;

for (const rel of FILES) {
  const file = path.join(ROOT, rel);
  const content = await fsp.readFile(file, 'utf8');
  if (content.includes(OLD)) {
    await fsp.writeFile(file, content.split(OLD).join(NEW), 'utf8');
    console.log(`✓ reverted CDN const in ${rel}`);
  } else {
    console.log(`  skip: ${rel} (already different)`);
  }
}
console.log('\nDone. CDN images will load from remote again.');
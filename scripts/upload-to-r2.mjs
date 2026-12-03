     // scripts/upload-to-r2.mjs
// Uploads public/wp-content/ to Cloudflare R2, rewrites code refs, deletes local folder.
// Run: node scripts/upload-to-r2.mjs

import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

// ── Config ────────────────────────────────────────────────────────────────
const ACCOUNT_ID  = process.env.R2_ACCOUNT_ID;
const ACCESS_KEY  = process.env.R2_ACCESS_KEY_ID;
const SECRET_KEY  = process.env.R2_SECRET_ACCESS_KEY;
const BUCKET      = process.env.R2_BUCKET_NAME      || 'medvr-education';
const PUBLIC_URL  = (process.env.R2_PUBLIC_URL       || 'https://pub-6a51b5ce3f48426d85ef47ad3122e7dc.r2.dev').replace(/\/$/, '');

const LOCAL_WP    = path.join(ROOT, 'public', 'wp-content');
const CONCURRENCY = 8;

// Source files to rewrite after upload
const SCAN_EXTS  = new Set(['.js', '.jsx', '.ts', '.tsx', '.css', '.json']);
const SKIP_DIRS  = new Set(['node_modules', '.next', '.git', '.sanity', '.vercel', 'public']);

// ── Validate env ─────────────────────────────────────────────────────────
function checkEnv() {
  const missing = ['R2_ACCOUNT_ID','R2_ACCESS_KEY_ID','R2_SECRET_ACCESS_KEY'].filter(k => !process.env[k]);
  if (missing.length) {
    console.error(`\n❌  Missing env vars: ${missing.join(', ')}`);
    console.error('    Load them first:\n');
    console.error('    Windows PowerShell:');
    console.error('      $env:R2_ACCOUNT_ID="..."; $env:R2_ACCESS_KEY_ID="..."; $env:R2_SECRET_ACCESS_KEY="..."');
    console.error('\n    Or install dotenv-cli:');
    console.error('      npx dotenv-cli -e .env.local -- node scripts/upload-to-r2.mjs\n');
    process.exit(1);
  }
}

// ── Install deps if missing ───────────────────────────────────────────────
async function ensureDeps() {
  for (const pkg of ['@aws-sdk/client-s3', '@aws-sdk/lib-storage']) {
    try { await import(pkg); }
    catch {
      console.log(`📦  Installing ${pkg}...`);
      execSync(`npm install ${pkg} --no-save`, { stdio: 'inherit', cwd: ROOT });
    }
  }
}

// ── Collect all files under a directory ──────────────────────────────────
function collectFiles(dir, results = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) collectFiles(full, results);
    else results.push(full);
  }
  return results;
}

// ── Collect source files to rewrite ──────────────────────────────────────
function collectSources(dir, results = []) {
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return results; }
  for (const e of entries) {
    if (SKIP_DIRS.has(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) collectSources(full, results);
    else if (SCAN_EXTS.has(path.extname(e.name))) results.push(full);
  }
  return results;
}

// ── Upload with concurrency limit ─────────────────────────────────────────
async function uploadAll(files, s3, mimeOf) {
  const { Upload } = await import('@aws-sdk/lib-storage');
  let done = 0, failed = 0;
  const errors = [];

  async function uploadOne(file) {
    const key = path.relative(path.join(ROOT, 'public'), file).replace(/\\/g, '/');
    try {
      // Check if already exists
      const { HeadObjectCommand } = await import('@aws-sdk/client-s3');
      try {
        await s3.send(new HeadObjectCommand({ Bucket: BUCKET, Key: key }));
        process.stdout.write(`  ⏭  skip: ${key}\n`);
        done++;
        return;
      } catch (e) {
        if (e.name !== 'NotFound' && e.$metadata?.httpStatusCode !== 404) throw e;
      }

      const body = fs.createReadStream(file);
      const upload = new Upload({
        client: s3,
        params: {
          Bucket: BUCKET,
          Key: key,
          Body: body,
          ContentType: mimeOf(file),
          CacheControl: 'public, max-age=31536000, immutable',
        },
      });
      await upload.done();
      const kb = (fs.statSync(file).size / 1024).toFixed(0);
      process.stdout.write(`  ✓  ${key}  (${kb} KB)\n`);
      done++;
    } catch (e) {
      failed++;
      errors.push({ key, error: e.message });
      process.stdout.write(`  ✗  FAILED: ${key} — ${e.message}\n`);
    }
  }

  // Process in batches of CONCURRENCY
  for (let i = 0; i < files.length; i += CONCURRENCY) {
    await Promise.all(files.slice(i, i + CONCURRENCY).map(uploadOne));
  }

  return { done, failed, errors };
}

// ── MIME type helper ──────────────────────────────────────────────────────
function mimeOf(file) {
  const ext = path.extname(file).toLowerCase();
  return {
    '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
    '.png': 'image/png',   '.gif': 'image/gif',  '.svg': 'image/svg+xml',
    '.avif': 'image/avif', '.mp4': 'video/mp4',  '.pdf': 'application/pdf',
    '.woff': 'font/woff',  '.woff2': 'font/woff2',
  }[ext] || 'application/octet-stream';
}

// ── Rewrite source files ──────────────────────────────────────────────────
async function rewriteSources() {
  const sources = collectSources(ROOT);
  const OLD_PREFIX = '/wp-content/';
  const NEW_PREFIX = `${PUBLIC_URL}/wp-content/`;
  let filesChanged = 0, replacements = 0;

  for (const file of sources) {
    let content = await fsp.readFile(file, 'utf8');
    if (!content.includes(OLD_PREFIX)) continue;

    // Replace root-relative /wp-content/ refs with full R2 URL
    // but only when they look like image/asset paths (not href nav links)
    const updated = content.replace(
      /(['"`])\/wp-content\/(uploads|cache)\/([^'"`\s]+)\1/g,
      (match, quote, type, rest) => `${quote}${PUBLIC_URL}/wp-content/${type}/${rest}${quote}`
    );

    if (updated !== content) {
      await fsp.copyFile(file, file + '.bak');
      await fsp.writeFile(file, updated, 'utf8');
      const count = (updated.match(new RegExp(NEW_PREFIX, 'g')) || []).length;
      replacements += count;
      filesChanged++;
      console.log(`  ✓  ${path.relative(ROOT, file).replace(/\\/g, '/')}  (${count} refs)`);
    }
  }
  return { filesChanged, replacements };
}

// ── Main ─────────────────────────────────────────────────────────────────
async function main() {
  console.log('\n' + '═'.repeat(58));
  console.log('  MedVR → Cloudflare R2 Upload');
  console.log('═'.repeat(58) + '\n');

  checkEnv();
  await ensureDeps();

  const { S3Client } = await import('@aws-sdk/client-s3');
  const s3 = new S3Client({
    region: 'auto',
    endpoint: `https://${ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: ACCESS_KEY, secretAccessKey: SECRET_KEY },
  });

  // 1. Collect files
  if (!fs.existsSync(LOCAL_WP)) {
    console.error(`❌  ${LOCAL_WP} not found. Run the download script first.`);
    process.exit(1);
  }
  const files = collectFiles(LOCAL_WP);
  console.log(`📂  Found ${files.length} files in public/wp-content/\n`);

  // 2. Upload
  console.log(`⬆️   Uploading to R2 bucket: ${BUCKET}\n`);
  const { done, failed, errors } = await uploadAll(files, s3, mimeOf);

  // 3. Rewrite source refs  /wp-content/… → R2 public URL
  console.log(`\n✏️   Rewriting source file references...\n`);
  const { filesChanged, replacements } = await rewriteSources();

  // 4. Delete local folder (only if all uploads succeeded)
  if (failed === 0) {
    console.log(`\n🗑️   Deleting public/wp-content/ (all uploads succeeded)...`);
    await fsp.rm(LOCAL_WP, { recursive: true, force: true });
    console.log(`  ✓  Deleted`);
  } else {
    console.log(`\n⚠️   Skipping delete — ${failed} upload(s) failed. Fix and rerun.`);
  }

  // 5. Summary
  console.log('\n' + '═'.repeat(58));
  console.log('🎉  Done!');
  console.log(`\n   Uploaded  : ${done} files`);
  console.log(`   Failed    : ${failed}`);
  console.log(`   R2 URL    : ${PUBLIC_URL}`);
  console.log(`   Code refs : ${replacements} in ${filesChanged} files`);

  if (errors.length) {
    console.log(`\n⚠️   Failures:`);
    for (const { key, error } of errors) console.log(`   • ${key}: ${error}`);
  }

  console.log('\n📝  Next steps:');
  console.log('   1. npm run build && npm run dev → verify images load from R2');
  console.log('   2. In next.config.js, add to remotePatterns:');
  console.log(`         { protocol: 'https', hostname: 'pub-6a51b5ce3f48426d85ef47ad3122e7dc.r2.dev' }`);
  console.log('   3. git add -A && git commit');
  console.log('   4. del /s /q "*.bak"  to clean backups');
  console.log('═'.repeat(58) + '\n');
}

main().catch(e => { console.error('\n💥', e.message); process.exit(1); });
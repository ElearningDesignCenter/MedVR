#!/usr/bin/env node
/**
 * scripts/download-assets.mjs
 * ---------------------------------------------------------------------------
 * Migrate every image that still loads from the old WordPress host
 * (https://medvr.education/wp-content/...) into the Next.js /public folder,
 * keeping the SAME URL PATH, and rewrite the references in the repo.
 *
 *   /wp-content/uploads/2023/08/a.png          -> public/wp-content/uploads/2023/08/a.png
 *   /wp-content/cache/wpspeed/images/<h>.webp  -> public/wp-content/cache/wpspeed/images/<h>.webp
 *
 * Because Vercel serves /public at the same path, once the domain points at
 * Vercel, https://medvr.education/wp-content/... keeps working even for URLs
 * that live in a database (MongoDB scenarios/team, Sanity blog bodies) and are
 * never rewritten by this script.
 *
 * Run from the project root (Node 18+):
 *   node scripts/download-assets.mjs                      # dry run (default)
 *   node scripts/download-assets.mjs --write --manifest assets_to_migrate.txt
 *
 * Flags
 *   --dry-run          Default. Scan, plan, print counts; nothing is downloaded or written.
 *   --write            Download files and rewrite references.
 *   --manifest <file>  Extra URL list (one per line, or any text: URLs are extracted).
 *                      Use it for URLs that only exist at runtime (DB/CMS content).
 *   --include-scripts  Also download URLs found only in scripts/ and *.sql dumps
 *                      (by default those are scanned and reported, not downloaded,
 *                      because the WordPress SQL dump lists thousands of unused files).
 *   --prefer-original  For WordPress resized files (name-300x200.jpg) download the
 *                      full-size original and point references at it. Default keeps
 *                      the exact referenced file (falls back to the original if the
 *                      resized one is 404, downscaled to the requested size).
 *   --webp             Convert JPG/PNG to WebP (changes the extension -> same-path
 *                      serving for DB-held URLs breaks; off by default).
 *   --optimize         Recompress in the same format; keep only if smaller.
 *   --wayback          For files 404 at origin, try https://web.archive.org/web/2024id_/<url>.
 *   --backup           Write <file>.bak before rewriting (default: rely on git).
 *   --patch-config     Apply the suggested next.config change (only if safe).
 *   --concurrency <n>  Parallel downloads, 1..4 (default 4).
 *   --out <dir>        Where to write the logs (default: ./asset-migration-logs).
 *
 * Only GET requests, no logins, max 4 parallel, small delay, retries with backoff.
 * Dependencies: Node built-ins + sharp (installed with --no-save if missing).
 * Works on Windows: filesystem paths via path.join, URL paths via path.posix.
 */

import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execSync } from 'node:child_process';

// ─── Configuration ──────────────────────────────────────────────────────────
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = process.cwd() !== __dirname && fs.existsSync(path.join(process.cwd(), 'package.json'))
  ? process.cwd()
  : path.resolve(__dirname, '..');

const SELF = fileURLToPath(import.meta.url);
const ORIGIN = 'https://medvr.education';
const HOST_RE_SRC = String.raw`(?:www\.)?medvr\.education`;
const PUBLIC_DIR = path.join(ROOT, 'public');

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif', '.svg', '.ico', '.bmp', '.tif', '.tiff']);
const NO_PROCESS_EXTS = new Set(['.svg', '.gif', '.ico']); // copied as is
const TEXT_EXTS = new Set(['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.css', '.scss', '.sass', '.less',
  '.json', '.md', '.mdx', '.html', '.htm', '.yaml', '.yml', '.svg', '.txt', '.xml', '.sql', '.env', '.vue', '.astro']);
const SKIP_DIRS = new Set(['node_modules', '.next', '.git', '.vercel', '.turbo', 'out', 'build', 'asset-migration-logs']);
// Output folders (relative, posix) are never scanned.
const SKIP_REL = ['public/assets/medvr', 'public/wp-content'];
const BACKUP_RE = /(\.bak|\.orig|\.backup|~)$/i;
// Files that are scanned (to discover URLs) but NEVER rewritten.
const NO_REWRITE = [
  /(^|\/)redirects[^/]*\.json$/i,      // redirect maps: old URLs are intentional
  /(^|\/)next\.config\.[cm]?[jt]s$/i,  // handled by --patch-config
  /\.sql$/i,                            // historical WordPress dump
  /^scripts\//i,                        // one-off import/migration scripts
  /(^|\/)package(-lock)?\.json$/i,
  /(^|\/)\.env[^/]*$/i,
];
const isScriptsOnly = (rel) => /^scripts\//i.test(rel) || /\.sql$/i.test(rel);

const DELAY_MS = 150;
const RETRIES = 3;
const TIMEOUT_MS = 30_000;
const UA = 'Mozilla/5.0 (compatible; medvr-asset-migration/2.0; +https://medvr.education)';

// ─── CLI ────────────────────────────────────────────────────────────────────
const argv = process.argv.slice(2);
const flag = (n) => argv.includes(`--${n}`);
const opt = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const WRITE = flag('write') && !flag('dry-run');
const OPTS = {
  manifest: opt('manifest', null),
  includeScripts: flag('include-scripts'),
  preferOriginal: flag('prefer-original'),
  webp: flag('webp'),
  optimize: flag('optimize'),
  wayback: flag('wayback'),
  backup: flag('backup'),
  patchConfig: flag('patch-config'),
  concurrency: Math.min(4, Math.max(1, Number(opt('concurrency', 4)) || 4)),
  outDir: path.resolve(opt('out', path.join(ROOT, 'asset-migration-logs'))),
};
if (flag('help') || flag('h')) {
  console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0]);
  process.exit(0);
}

const log = [];
const say = (...a) => { const s = a.join(' '); log.push(s); console.log(s); };
const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ─── URL discovery ─────────────────────────────────────────────────────────
// Absolute / protocol-relative / JSON-escaped (https:\/\/) forms.
const RE_URL = new RegExp(String.raw`(?:https?:)?(?:\\?/){2}` + HOST_RE_SRC + String.raw`(?:(?:\\?/)[^\s"'\`<>()\[\]{}|\\,]*(?:\\/[^\s"'\`<>()\[\]{}|\\,]*)*)?`, 'gi');
// Percent-encoded forms, e.g. /_next/image?url=https%3A%2F%2Fmedvr.education%2Fwp-content%2F...
const RE_ENC = new RegExp(String.raw`(?:https?)?%3A%2F%2F` + HOST_RE_SRC + String.raw`(?:%2F[^\s"'\`<>()&|\\,]*)?`, 'gi');
// const CDN = 'https://medvr.education/wp-content/cache/...'   (a base without file extension)
const RE_LEGACY = /\/assets\/medvr\/(?:uploads\/\d{4}-\d{2}-[^\s"'`<>()\\,]+?|cdn\/[a-f0-9]{20,64})\.webp\b/gi;
const RE_BASE_CONST = new RegExp(String.raw`\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(['"\`])((?:https?:)?//` + HOST_RE_SRC + String.raw`(/[^'"\`\s]*)?)\2`, 'g');

/** Normalize any matched form into {abs, pathname} or null. */
function normalize(raw) {
  let s = raw;
  if (/%3A%2F%2F/i.test(s)) { try { s = decodeURIComponent(s); } catch { return null; } }
  s = s.replace(/\\\//g, '/');
  s = s.replace(/[.,;:!?'")\]}>]+$/, '');          // trailing punctuation
  if (s.startsWith('//')) s = 'https:' + s;
  let u;
  try { u = new URL(s); } catch { return null; }
  if (!/^(www\.)?medvr\.education$/i.test(u.hostname)) return null; // excludes xr.medvr.education etc.
  let p = u.pathname.replace(/\/{2,}/g, '/');
  if (p.length > 1) p = p.replace(/\/+$/, '');
  return { abs: ORIGIN + p, pathname: p, hadQuery: !!(u.search || u.hash) };
}

const extOf = (p) => path.posix.extname(p.toLowerCase());
const isImagePath = (p) => IMAGE_EXTS.has(extOf(p));
const isWpAsset = (p) => /^\/wp-content\//i.test(p);
const WP_SIZE_RE = /-(\d{2,5})x(\d{2,5})(\.[a-z0-9]+)$/i;

/** Filesystem target for a URL path (decoded, Windows-safe). */
function localFile(urlPath) {
  let decoded = urlPath;
  try { decoded = decodeURIComponent(urlPath); } catch {}
  const parts = decoded.split('/').filter(Boolean);
  if (parts.some((x) => x === '..')) throw new Error('unsafe path');
  return path.join(PUBLIC_DIR, ...parts);
}

async function walk(dir, out = []) {
  let entries;
  try { entries = await fsp.readdir(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    const r = rel(full);
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name) || SKIP_REL.some((s) => r === s || r.startsWith(s + '/'))) continue;
      await walk(full, out);
    } else if (e.isFile()) {
      if (BACKUP_RE.test(e.name) || full === SELF) continue;
      const ext = path.extname(e.name).toLowerCase();
      if (TEXT_EXTS.has(ext) || e.name.startsWith('.env')) out.push(full);
    }
  }
  return out;
}

// ─── HTTP (GET only) ───────────────────────────────────────────────────────
async function get(url) {
  let lastErr;
  for (let attempt = 0; attempt <= RETRIES; attempt++) {
    if (attempt) await sleep(1000 * 2 ** (attempt - 1));
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(url, { method: 'GET', redirect: 'follow', signal: ctl.signal,
        headers: { 'User-Agent': UA, Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8' } });
      const finalHost = new URL(res.url || url).hostname;
      if (!/(^|\.)medvr\.education$|(^|\.)archive\.org$/i.test(finalHost)) {
        res.body?.cancel?.();
        return { status: res.status, error: `redirected off-site to ${finalHost}` };
      }
      if (res.status === 429 || res.status >= 500) { lastErr = `HTTP ${res.status}`; res.body?.cancel?.(); continue; }
      if (res.status !== 200) { res.body?.cancel?.(); return { status: res.status, error: `HTTP ${res.status}` }; }
      const buf = Buffer.from(await res.arrayBuffer());
      return { status: 200, buf, type: (res.headers.get('content-type') || '').toLowerCase(), finalUrl: res.url };
    } catch (e) {
      lastErr = e.name === 'AbortError' ? 'timeout' : e.message;
    } finally { clearTimeout(t); }
  }
  return { status: 0, error: lastErr || 'network error' };
}

/** Run tasks with at most `n` in flight and a small delay between starts. */
async function pool(items, n, fn) {
  let i = 0;
  const workers = Array.from({ length: n }, async () => {
    while (i < items.length) {
      const item = items[i++];
      const didNetwork = await fn(item);
      if (didNetwork) await sleep(DELAY_MS);
    }
  });
  await Promise.all(workers);
}

// ─── Main ──────────────────────────────────────────────────────────────────
async function main() {
  say('══════════════════════════════════════════════════════════');
  say(`  MedVR asset migration  (${WRITE ? 'WRITE' : 'DRY RUN — pass --write to apply'})`);
  say(`  root: ${ROOT}`);
  say('══════════════════════════════════════════════════════════');

  // sharp (needed for verification; optional in dry run)
  let sharp = null;
  try { sharp = (await import('sharp')).default; }
  catch {
    if (WRITE) {
      say('Installing sharp (npm install sharp --no-save)…');
      execSync('npm install sharp --no-save', { stdio: 'inherit', cwd: ROOT, shell: true });
      const req = (await import('node:module')).createRequire(path.join(ROOT, 'package.json'));
      sharp = (await import(pathToFileURL(req.resolve('sharp')).href)).default;
    }
  }

  // 1. Scan files ------------------------------------------------------------
  const files = await walk(ROOT);
  /** key = canonical abs URL -> entry */
  const urls = new Map();
  const fileHits = new Map();   // file -> Set(matched raw strings)
  const unresolved = [];        // patterns that build URLs dynamically
  const baseConsts = [];        // {file, name, value, path}
  const navRefs = new Map();    // non-asset medvr.education refs (kept)
  const legacyRefs = [];        // {file, ref} root-relative refs written by the old script
  const legacyCdnConst = new Set();

  const addUrl = (n, source) => {
    let e = urls.get(n.abs);
    if (!e) urls.set(n.abs, (e = { url: n.abs, pathname: n.pathname, sources: new Set(), runtimeOnly: true, scriptsOnly: true }));
    e.sources.add(source);
    if (source !== 'manifest' && !isScriptsOnly(source)) { e.runtimeOnly = false; e.scriptsOnly = false; }
    if (source === 'manifest') e.scriptsOnly = false;
    return e;
  };

  for (const f of files) {
    let text;
    try { text = await fsp.readFile(f, 'utf8'); } catch { continue; }
    if (!/medvr\.education|medvr\\\.education|\/assets\/medvr\//i.test(text)) continue;
    const r = rel(f);
    const hits = new Set();

    for (const re of [RE_URL, RE_ENC]) {
      for (const m of text.matchAll(re)) {
        const n = normalize(m[0]);
        if (!n) continue;
        if (isImagePath(n.pathname)) { addUrl(n, r); hits.add(m[0]); }
        else if (!isWpAsset(n.pathname)) {
          if (!navRefs.has(r)) navRefs.set(r, new Set());
          navRefs.get(r).add(n.abs);
        }
      }
    }

    // Base constants + template literals / concatenation built on them.
    for (const m of text.matchAll(RE_BASE_CONST)) {
      const [, name, , value] = m;
      const n = normalize(value);
      if (!n || !isWpAsset(n.pathname) || isImagePath(n.pathname)) continue;
      baseConsts.push({ file: r, name, value, path: n.pathname, decl: m[0] });
      const esc = name.replace(/\$/g, '\\$');
      const reTpl = new RegExp(String.raw`\$\{\s*` + esc + String.raw`\s*\}((?:/[^\`$'"\s{}]*)*)(\$\{[^}]*\})?([^\`'"\s]*)`, 'g');
      for (const t of text.matchAll(reTpl)) {
        if (t[2]) { unresolved.push({ file: r, pattern: t[0], why: `dynamic part after ${name}` }); continue; }
        const n2 = normalize(ORIGIN + path.posix.join(n.pathname, t[1] || ''));
        if (n2 && isImagePath(n2.pathname)) addUrl(n2, r);
        else unresolved.push({ file: r, pattern: t[0], why: 'not an image path' });
      }
      const reCat = new RegExp(String.raw`\b` + esc + String.raw`\s*\+\s*(['"\`])([^'"\`]*)\1(\s*\+)?`, 'g');
      for (const t of text.matchAll(reCat)) {
        const n2 = normalize(ORIGIN + n.pathname + t[2]);
        if (!t[3] && n2 && isImagePath(n2.pathname)) addUrl(n2, r);
        else unresolved.push({ file: r, pattern: t[0], why: 'string concatenation with dynamic part' });
      }
    }
    // Other dynamic forms: `${SOMETHING}/wp-content/...`, process.env bases, `'https://medvr.education' + x`.
    for (const m of text.matchAll(/(\$\{[^}]+\}|process\.env\.[A-Z_]+[^;\n]{0,40})\/wp-content\/[^\s'"`]*/g))
      unresolved.push({ file: r, pattern: m[0].slice(0, 120), why: 'URL built from a variable' });
    for (const m of text.matchAll(new RegExp(String.raw`(['"\`])(?:https?:)?//` + HOST_RE_SRC + String.raw`/?\1\s*\+`, 'g')))
      unresolved.push({ file: r, pattern: m[0], why: 'host string concatenated with dynamic path' });

    // Root-relative outputs of the OLD script: /assets/medvr/uploads/YYYY-MM-name.webp, /assets/medvr/cdn/<hash>.webp
    for (const m of text.matchAll(RE_LEGACY)) { legacyRefs.push({ file: r, ref: m[0] }); hits.add(m[0]); }
    if (/(['"`])\/assets\/medvr\/cdn\1/.test(text)) {
      legacyCdnConst.add(r); hits.add('legacy-cdn-const');
      for (const t of text.matchAll(/\$\{\s*[A-Za-z_$][\w$]*\s*\}\/([a-f0-9]{30,64}\.webp)/g))
        addUrl({ abs: `${ORIGIN}/wp-content/cache/wpspeed/images/${t[1]}`, pathname: `/wp-content/cache/wpspeed/images/${t[1]}` }, r);
    }
    if (hits.size) fileHits.set(f, hits);
  }

  // 2. Manifest ---------------------------------------------------------------
  let manifestCount = 0;
  if (OPTS.manifest) {
    const mtext = await fsp.readFile(path.resolve(OPTS.manifest), 'utf8');
    for (const line of mtext.split(/\r?\n/)) {
      const s = line.trim();
      if (!s || s.startsWith('#')) continue;
      const found = [...s.matchAll(RE_URL), ...s.matchAll(RE_ENC)].map((m) => m[0]);
      for (const raw of found.length ? found : [s]) {
        const n = normalize(raw);
        if (!n) continue;
        manifestCount++;
        if (!isImagePath(n.pathname)) { unresolved.push({ file: 'manifest', pattern: raw, why: 'not an image URL (skipped)' }); continue; }
        addUrl(n, 'manifest');
      }
    }
  }

  // 3. Classify ---------------------------------------------------------------
  // A) wp-content images -> download to the same path.
  // B) other paths (/logos/x.webp, /og-default.jpg, /blog-hero-bg.jpg …) are the
  //    NEW site's own public files that something absolutized with the site URL.
  //    They are not downloaded: we only check they exist in /public.
  // C) /assets/medvr/uploads/YYYY-MM-name.webp: outputs of the previous script.
  const plan = [];
  for (const e of urls.values()) {
    if (e.scriptsOnly && !OPTS.includeScripts) { e.kind = 'scripts-only'; continue; }
    if (isWpAsset(e.pathname)) {
      e.kind = 'wp';
      e.target = e.pathname;
      const sz = e.pathname.match(WP_SIZE_RE);
      e.original = sz ? e.pathname.replace(WP_SIZE_RE, '$3') : null;
      if (OPTS.preferOriginal && e.original) e.target = e.original;
      if (OPTS.webp && !NO_PROCESS_EXTS.has(extOf(e.target)) && extOf(e.target) !== '.webp')
        e.target = e.target.replace(/\.[a-z0-9]+$/i, '.webp');
      plan.push(e);
    } else {
      e.kind = 'site-local';
      e.target = e.pathname;
    }
  }

  // Map old-script outputs back to the original WordPress path.
  const legacyMap = new Map(); // '/assets/medvr/...webp' -> wp entry
  const knownWp = [...urls.values()].filter((x) => isWpAsset(x.pathname));
  const legacyToWp = (lp) => {
    const c = lp.match(/^\/assets\/medvr\/cdn\/([a-f0-9]+\.webp)$/i);
    if (c) return [`/wp-content/cache/wpspeed/images/${c[1]}`];
    const u = lp.match(/^\/assets\/medvr\/uploads\/(\d{4})-(\d{2})-(.+)\.webp$/i);
    if (!u) return [];
    const stem = `/wp-content/uploads/${u[1]}/${u[2]}/${u[3]}`;
    const known = knownWp.find((x) => x.pathname.replace(/\.[a-z0-9]+$/i, '') === stem);
    return known ? [known.pathname] : ['.jpg', '.jpeg', '.png', '.webp'].map((x) => stem + x);
  };
  const legacyAll = new Set([...legacyRefs.map((x) => x.ref), ...[...urls.values()].filter((e) => e.kind === 'site-local' && /^\/assets\/medvr\//.test(e.pathname)).map((e) => e.pathname)]);
  for (const lp of legacyAll) {
    const cands = legacyToWp(lp);
    if (!cands.length) continue;
    let chosen = cands.length === 1 ? cands[0] : null;
    if (!chosen && WRITE) for (const c of cands) { const r = await get(ORIGIN + c); await sleep(DELAY_MS); if (r.status === 200) { chosen = c; break; } }
    if (!chosen) chosen = cands[0] + ' (extension unverified)';
    const wpPath = chosen.split(' ')[0];
    let e = urls.get(ORIGIN + wpPath);
    if (!e) { e = addUrl({ abs: ORIGIN + wpPath, pathname: wpPath }, 'legacy:' + lp); e.kind = 'wp'; e.target = wpPath; e.original = null; plan.push(e); }
    legacyMap.set(lp, e);
    const le = urls.get(ORIGIN + lp); if (le) le.kind = 'legacy';
  }

  const results = [];
  const record = (o) => results.push({ url: o.url, local: o.local || '', bytes: o.bytes ?? '', status: o.status, source_note: o.note || '', error: o.error || '' });

  // site-local (category B/C)
  const missingAtSource = [];
  for (const e of urls.values()) {
    if (e.kind === 'legacy') { record({ url: e.url, local: legacyMap.get(e.pathname)?.target || '', status: 'LEGACY-REMAPPED', note: 'old-script output; re-pointed to the original WordPress path' }); continue; }
    if (e.kind !== 'site-local') continue;
    const lf = localFile(e.pathname);
    if (fs.existsSync(lf)) {
      record({ url: e.url, local: e.pathname, bytes: fs.statSync(lf).size, status: 'LOCAL-EXISTS', note: 'new-site public file, served by Next/Vercel; nothing to download' });
      continue;
    }
    const legacy = e.pathname.match(/^\/assets\/medvr\/uploads\/(\d{4})-(\d{2})-(.+)\.webp$/i);
    let note = 'not in /public';
    if (legacy) {
      const guess = [...urls.values()].find((x) => x.kind === 'wp' && new RegExp(`/wp-content/uploads/${legacy[1]}/${legacy[2]}/${legacy[3].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\.[a-z]+$`, 'i').test(x.pathname));
      note = `output of the OLD script (deployed code references it, files never committed). Original: ${guess ? guess.pathname : `/wp-content/uploads/${legacy[1]}/${legacy[2]}/${legacy[3]}.*`}`;
    } else {
      const base = path.posix.basename(e.pathname);
      const alt = findInPublic(base);
      if (alt.length) note += `; same filename exists at ${alt.join(', ')}`;
    }
    missingAtSource.push({ url: e.url, note });
    record({ url: e.url, local: '', status: 'MISSING AT SOURCE', note });
  }

  // 4. Download ---------------------------------------------------------------
  say(`\nScanned ${files.length} text files; ${fileHits.size} contain medvr.education image URLs.`);
  say(`Manifest entries: ${manifestCount}${OPTS.manifest ? ` (${OPTS.manifest})` : ' (none given)'}`);
  const counts = { found: urls.size, toDownload: plan.length, downloaded: 0, skipped: 0, failed: 0, wayback: 0, bytesBefore: 0, bytesAfter: 0 };
  const scriptsOnly = [...urls.values()].filter((e) => e.kind === 'scripts-only').length;
  say(`Unique image URLs: ${urls.size}  (wp-content to fetch: ${plan.length}, new-site local paths: ${[...urls.values()].filter((e) => e.kind === 'site-local').length}, only in scripts/SQL (ignored, use --include-scripts): ${scriptsOnly})`);
  say(`  of which only known from the manifest (runtime/DB content): ${[...urls.values()].filter((e) => e.runtimeOnly && e.sources.has("manifest")).length}`);

  if (WRITE) say(`\nDownloading with concurrency ${OPTS.concurrency}…`);
  await pool(plan, WRITE ? OPTS.concurrency : 1, async (e) => {
    const dest = localFile(e.target);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 0) {
      counts.skipped++; e.ok = true;
      record({ url: e.url, local: e.target, bytes: fs.statSync(dest).size, status: 'SKIPPED-EXISTS' });
      return;
    }
    if (!WRITE) { e.ok = true; record({ url: e.url, local: e.target, status: 'PLANNED' }); return false; }

    // Candidate sources in order.
    const cands = [];
    if (OPTS.preferOriginal && e.original) cands.push({ u: ORIGIN + e.original }, { u: e.url, resize: false });
    else { cands.push({ u: e.url }); if (e.original) cands.push({ u: ORIGIN + e.original, resizeFrom: e.pathname }); }
    if (OPTS.wayback) for (const c of [...cands]) cands.push({ u: `https://web.archive.org/web/2024id_/${c.u}`, resizeFrom: c.resizeFrom, wb: true });

    let lastErr = '', status = 0;
    for (const c of cands) {
      const r = await get(c.u);
      status = r.status;
      if (r.status !== 200) { lastErr = `${c.u} -> ${r.error}`; continue; }
      try {
        let buf = r.buf;
        const ext = extOf(e.target);
        if (!buf.length) throw new Error('empty body');
        if (!r.type.startsWith('image/') && !(ext === '.svg' && /xml|svg/.test(r.type))) throw new Error(`content-type ${r.type || 'missing'}`);
        counts.bytesBefore += buf.length;
        if (!NO_PROCESS_EXTS.has(ext) && sharp) {
          const meta = await sharp(buf).metadata(); // throws on corrupt data
          if (!meta.format) throw new Error('sharp cannot read image');
          const sz = c.resizeFrom && c.resizeFrom.match(WP_SIZE_RE);
          if (sz) { // fallback from original: downscale to the requested size, never upscale
            const fmt = ext === '.jpg' ? 'jpeg' : ext.slice(1);
            buf = await sharp(buf).resize(Number(sz[1]), Number(sz[2]), { fit: 'cover', withoutEnlargement: true }).toFormat(fmt).toBuffer();
          }
          if (OPTS.webp && ext === '.webp' && meta.format !== 'webp') buf = await sharp(buf).webp({ quality: 82 }).toBuffer();
          else if (OPTS.optimize) {
            let o = null;
            if (meta.format === 'jpeg') o = await sharp(buf).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
            else if (meta.format === 'png') o = await sharp(buf).png({ compressionLevel: 9, palette: false }).toBuffer();
            else if (meta.format === 'webp') o = await sharp(buf).webp({ quality: 82 }).toBuffer();
            if (o && o.length < buf.length) buf = o;
          }
        }
        await fsp.mkdir(path.dirname(dest), { recursive: true });
        const tmp = dest + '.part';
        await fsp.writeFile(tmp, buf);
        await fsp.rename(tmp, dest);
        counts.downloaded++; counts.bytesAfter += buf.length; if (c.wb) counts.wayback++;
        e.ok = true;
        record({ url: e.url, local: e.target, bytes: buf.length, status: 200, note: c.u !== e.url ? `from ${c.u}` : '' });
        process.stdout.write(`  ✓ ${e.target}\n`);
        return true;
      } catch (err) { lastErr = `${c.u} -> ${err.message}`; }
    }
    counts.failed++;
    if (status === 404 || status === 410) missingAtSource.push({ url: e.url, note: lastErr });
    record({ url: e.url, local: '', status: status === 404 ? 'MISSING AT SOURCE' : 'FAILED', error: lastErr });
    process.stdout.write(`  ✗ ${e.url}  ${lastErr}\n`);
    return true;
  });

  // 5. Rewrite ----------------------------------------------------------------
  const localPathFor = new Map(plan.filter((e) => e.ok).map((e) => [e.url, e.target]));
  const changed = [];
  const absoluteNeeded = [];
  let replacements = 0;
  const skippedRewrite = new Set();

  for (const [f] of fileHits) {
    const r = rel(f);
    if (NO_REWRITE.some((re) => re.test(r))) { skippedRewrite.add(r); continue; }
    const before = await fsp.readFile(f, 'utf8');
    let text = before;
    const swap = (raw, encoded) => {
      const n = normalize(raw);
      if (!n || !isImagePath(n.pathname)) return raw;
      const lp = localPathFor.get(n.abs);
      if (!lp) return raw;
      replacements++;
      let out = lp;
      if (encoded) out = encodeURIComponent(lp);
      else if (raw.includes('\\/')) out = lp.replace(/\//g, '\\/');
      return out;
    };
    text = text.replace(RE_ENC, (m) => swap(m, true));
    text = text.replace(RE_URL, (m) => {
      const trail = m.match(/[.,;:!?]+$/)?.[0] || '';
      return swap(m.slice(0, m.length - trail.length), false) + trail;
    });
    text = text.replace(RE_LEGACY, (m) => { const e = legacyMap.get(m); if (!e?.ok) return m; replacements++; return e.target; });
    if (legacyCdnConst.has(r)) text = text.replace(/(['"`])\/assets\/medvr\/cdn\1/g, (m, q) => { replacements++; return `${q}/wp-content/cache/wpspeed/images${q}`; });
    for (const b of baseConsts.filter((x) => x.file === r)) {
      // Keep the absolute base if some usage is dynamic (files for it may not exist locally).
      if (unresolved.some((u) => u.file === r && u.pattern.includes(b.name))) { unresolved.push({ file: r, pattern: b.decl, why: 'base const NOT rewritten because of dynamic usage' }); continue; }
      const newDecl = b.decl.replace(b.value, b.path);
      if (text.includes(b.decl)) { text = text.split(b.decl).join(newDecl); replacements++; }
    }
    if (text === before) continue;
    // Flag rewritten values that feed metadata / JSON-LD (these must stay absolute in HTML).
    text.split(/\r?\n/).forEach((line, i) => {
      if (/\b(image|logo|thumbnailUrl|ogImage|og:image|twitter:image)\b['"]?\s*[:=]\s*['"`]\/wp-content\//.test(line))
        absoluteNeeded.push(`${r}:${i + 1}: ${line.trim().slice(0, 110)}`);
    });
    changed.push(r);
    if (WRITE) {
      if (OPTS.backup) await fsp.copyFile(f, f + '.bak');
      await fsp.writeFile(f, text, 'utf8');
    }
  }

  // 6. Absolute-URL safety checks for metadata and JSON-LD --------------------
  const checks = [];
  const layout = ['app/layout.js', 'app/layout.jsx', 'app/layout.tsx', 'src/app/layout.js', 'src/app/layout.tsx'].map((p) => path.join(ROOT, p)).find((p) => fs.existsSync(p));
  const hasMetadataBase = layout && /metadataBase\s*:/.test(fs.readFileSync(layout, 'utf8'));
  checks.push(hasMetadataBase
    ? `OK  ${rel(layout)} sets metadataBase -> relative openGraph/twitter images are emitted as absolute URLs by Next.`
    : `ACTION  No metadataBase found in app/layout: add \`metadataBase: new URL(SITE_URL)\` to the root metadata, otherwise relative og:image/twitter:image stay relative.`);
  const seo = ['lib/seo.js', 'lib/seo.ts', 'src/lib/seo.js'].map((p) => path.join(ROOT, p)).find((p) => fs.existsSync(p));
  if (seo) {
    const s = fs.readFileSync(seo, 'utf8');
    checks.push(/function\s+absoluteUrl/.test(s)
      ? `OK  ${rel(seo)} has absoluteUrl(); JSON-LD image/logo fields built there (courseJsonLd, organization logo) prefix SITE_URL to relative paths.`
      : `ACTION  ${rel(seo)}: no absoluteUrl() helper found — JSON-LD images must be made absolute.`);
  }
  for (const a of absoluteNeeded) checks.push(`REVIEW  ${a}  -> fine if it only reaches metadata (metadataBase) or absoluteUrl(); wrap in absoluteUrl() if it is put into JSON-LD directly.`);

  // 7. Header logo -------------------------------------------------------------
  const logoLocal = path.join(PUBLIC_DIR, 'logos', 'brand-nav.webp');
  const logoAbsRefs = [];
  for (const f of files) {
    const t = await fsp.readFile(f, 'utf8').catch(() => '');
    if (/(medvr\.education)\/logos\/brand-nav\.webp/.test(t)) logoAbsRefs.push(rel(f));
  }
  const logoNote = fs.existsSync(logoLocal)
    ? `public/logos/brand-nav.webp EXISTS locally (${fs.statSync(logoLocal).size} bytes). ${logoAbsRefs.length ? `Absolute refs to fix: ${logoAbsRefs.join(', ')}` : 'No absolute medvr.education reference in code: header uses siteConfig.logo="/logos/brand-nav.webp"; JSON-LD uses absoluteUrl(). It is only "404 on the old WordPress host"; it works once the domain points at Vercel. Nothing to migrate.'}`
    : 'public/logos/brand-nav.webp is MISSING — add the logo file there (manual).';

  // 8. next.config -------------------------------------------------------------
  const cfgPath = ['next.config.mjs', 'next.config.js', 'next.config.ts', 'next.config.cjs'].map((p) => path.join(ROOT, p)).find((p) => fs.existsSync(p));
  let cfgAdvice = 'No next.config found.';
  const repoLeft = [];
  for (const f of files) {
    const r = rel(f);
    if (NO_REWRITE.some((re) => re.test(r))) continue;
    const t = WRITE ? await fsp.readFile(f, 'utf8').catch(() => '') : '';
    for (const m of t.matchAll(RE_URL)) { const n = normalize(m[0]); if (n && isWpAsset(n.pathname)) repoLeft.push(`${r}: ${m[0]}`); }
  }
  const runtimeOnly = [...urls.values()].filter((e) => e.runtimeOnly && e.sources.has("manifest")).length;
  if (cfgPath) {
    const cfg = fs.readFileSync(cfgPath, 'utf8');
    const hasRemote = /hostname:\s*['"](www\.)?medvr\.education['"]/.test(cfg) || /domains:\s*\[[^\]]*medvr\.education/.test(cfg);
    if (!hasRemote) cfgAdvice = `${rel(cfgPath)}: medvr.education is not in images.remotePatterns/domains. Nothing to change.`;
    else if (repoLeft.length || runtimeOnly || !WRITE) {
      cfgAdvice = `${rel(cfgPath)}: KEEP { protocol: 'https', hostname: 'medvr.education' } in images.remotePatterns. ` +
        `${runtimeOnly} image URLs are only known from the manifest (stored in MongoDB/Sanity, rendered through next/image as absolute medvr.education URLs). ` +
        'After the DNS switch those URLs are served by Vercel from /public/wp-content/… (same path), and next/image needs the host to stay allowed. ' +
        'Remove it only after the DB/CMS values are changed to root-relative paths.';
    } else {
      cfgAdvice = `${rel(cfgPath)}: no medvr.education asset references remain — the remotePatterns entry can be removed.`;
      if (OPTS.patchConfig) {
        const next = cfg.replace(/\s*\{\s*protocol:\s*['"]https['"],\s*hostname:\s*['"](?:www\.)?medvr\.education['"]\s*,?\s*\},?/, '');
        if (next !== cfg) { await fsp.writeFile(cfgPath, next, 'utf8'); cfgAdvice += ' PATCHED.'; }
      }
    }
    cfgAdvice += '\n  No rewrite is needed for /wp-content/*: files in /public are served at the same path by Next.js and Vercel. ' +
      'Paths that are missing locally simply 404 (listed above under MISSING AT SOURCE).';
  }

  // 9. Logs ---------------------------------------------------------------------
  await fsp.mkdir(OPTS.outDir, { recursive: true });
  const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const header = ['url', 'local', 'bytes', 'status', 'source_note', 'error'];
  await fsp.writeFile(path.join(OPTS.outDir, 'asset-results.csv'), [header.join(','), ...results.map((r) => header.map((h) => csvEsc(r[h])).join(','))].join('\n'));
  await fsp.writeFile(path.join(OPTS.outDir, 'asset-results.json'), JSON.stringify({
    mode: WRITE ? 'write' : 'dry-run', counts, results,
    sources: Object.fromEntries([...urls.values()].map((e) => [e.url, [...e.sources]])),
    unresolved, changedFiles: changed, skippedRewrite: [...skippedRewrite], missingAtSource,
    navigationRefsKept: Object.fromEntries([...navRefs].map(([k, v]) => [k, [...v]])), checks, repoAssetRefsLeft: repoLeft,
  }, null, 2));

  // 10. Summary ------------------------------------------------------------------
  say(`Old-script outputs (/assets/medvr/…) re-pointed to /wp-content/…: ${legacyMap.size}`);
  say('\n── Rewrites ─────────────────────────────────────────────');
  say(`${WRITE ? 'Rewrote' : 'Would rewrite'} ${replacements} references in ${changed.length} files:`);
  for (const c of changed) say(`  • ${c}`);
  if (skippedRewrite.size) say(`Not rewritten on purpose (scripts/, SQL dump, redirects, next.config): ${[...skippedRewrite].join(', ')}`);
  say('\n── Unresolved / dynamic patterns ────────────────────────');
  if (!unresolved.length) say('  none');
  for (const u of unresolved) say(`  ${u.file}: ${u.pattern}  (${u.why})`);
  say('\n── MISSING AT SOURCE / needs manual replacement ──────────');
  if (!missingAtSource.length) say('  none');
  for (const m of missingAtSource) say(`  ${m.url}\n      ${m.note}`);
  say('\n── Header logo ──────────────────────────────────────────');
  say('  ' + logoNote);
  say('\n── Absolute URLs for og:image / twitter:image / JSON-LD ─');
  for (const c of checks) say('  ' + c);
  say('\n── next.config ──────────────────────────────────────────');
  say('  ' + cfgAdvice);
  say('\n── Summary ──────────────────────────────────────────────');
  say(`  Found (unique image URLs) : ${counts.found}`);
  say(`  To fetch (wp-content)     : ${counts.toDownload}`);
  say(`  Downloaded                : ${counts.downloaded}${counts.wayback ? ` (${counts.wayback} from Wayback)` : ''}`);
  say(`  Skipped (already present) : ${counts.skipped}`);
  say(`  Failed                    : ${counts.failed}`);
  say(`  Missing at source         : ${missingAtSource.length}`);
  say(`  Files ${WRITE ? 'rewritten' : 'to rewrite'}            : ${changed.length} (${replacements} replacements)`);
  say(`  Unresolved patterns       : ${unresolved.length}`);
  say(`  Size before/after         : ${(counts.bytesBefore / 1048576).toFixed(1)} MB / ${(counts.bytesAfter / 1048576).toFixed(1)} MB`);
  if (WRITE && repoLeft.length) say(`  Repo asset refs left      : ${repoLeft.length} (see asset-results.json)`);
  say(`  Logs: ${rel(path.join(OPTS.outDir, 'asset-results.csv'))}, asset-results.json`);
  say('\nNext steps:');
  if (!WRITE) say('  0. Commit first (git add -A && git commit), then re-run with --write --manifest <file>.');
  say('  1. npm run build && npm start  → open /, /about-us, /xr-platform and check images load from /wp-content/…');
  say('  2. git status / git diff       → review, then commit public/wp-content and the code changes.');
  say('  3. DB/CMS-held URLs (MongoDB scenarios & team, Sanity blog) keep absolute medvr.education URLs; they work after the DNS switch because the files now exist at the same path.');
  await fsp.writeFile(path.join(OPTS.outDir, 'asset-migration.log'), log.join('\n'));
}

/** Find files with the same basename anywhere in /public (sync, small tree). */
function findInPublic(base) {
  const out = [];
  const rec = (d) => {
    let es; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of es) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) rec(f);
      else if (e.name.toLowerCase() === base.toLowerCase()) out.push('/' + rel(f).replace(/^public\//, ''));
    }
  };
  rec(PUBLIC_DIR);
  return out;
}

main().catch((e) => { console.error('\nFATAL:', e.stack || e.message); process.exit(1); });

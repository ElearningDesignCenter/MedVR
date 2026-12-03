# MedVR asset migration: `scripts/download-assets.mjs`

Copies every image still served from `https://medvr.education/wp-content/...` into `public/wp-content/...` using the **same path**, so `/wp-content/uploads/2021/06/x.jpeg` keeps working on Vercel once DNS moves. It then rewrites the code references to root-relative paths.

## Usage (Node 18+, run from the repo root; works on Windows)
```
npm i -D sharp                                  # only needed for --webp / --optimize
node scripts/download-assets.mjs                # dry run (default): scan + plan, no writes
node scripts/download-assets.mjs --write --manifest ../assets_to_migrate.txt
```
Flags:
- `--write`: apply the changes.
- `--manifest <file>`: extra URLs, one per line. Use this for DB/CMS URLs.
- `--webp`: convert to webp.
- `--optimize`: recompress in the same format.
- `--backup`: write `.bak` files.
- `--wayback`: fall back to archive.org for 404s.
- `--patch-config`: update `next.config` remotePatterns.
- `--include-scripts`: also download/rewrite URLs found in scripts/SQL.
- `--prefer-original`: use the original file instead of a `-WxH` resize.
- `--concurrency N`: maximum 4.
- `--out <dir>`: where the logs go.

The script is safe to re-run: files that are already downloaded and verified are skipped.

It only sends GET requests, at most 4 in parallel, with a delay between requests and retries with backoff. Every response is checked: HTTP 200, an image content-type, the file's magic bytes, and that it is not empty.

Logs are written to `asset-migration-logs/asset-results.{csv,json}` and `asset-migration.log`.

## What it never touches
- Navigation links, canonical URLs, and `redirects*.json`.
- `next.config` (unless you pass `--patch-config`), `package.json`, `.env*`, `*.sql`, and `scripts/`.
- og:image, twitter:image and JSON-LD stay absolute. `metadataBase` and `absoluteUrl()` turn the root-relative paths into absolute ones.

## Why the old script missed images
1. Only about 54 of the 979 URLs appear in the code. About 925 are stored in **MongoDB** and **Sanity**, so no code scan can find them:
   - **MongoDB scenarios** (from `scripts/import-simulations-from-sql.mjs`): `image`, `bannerImage`, `trainingImage`, `assessmentImage`, `customSectionImage`, `tagBoxItems[].image`.
   - **MongoDB team** (`scripts/seed-team.mjs`): `photo`.
   - **Sanity blog** (`scripts/migrate-wp-to-sanity.mjs`): `[Image: https://medvr.education/...]` placeholders in the post bodies.

   This version takes them in through `--manifest`.
2. The old script excluded `scripts/`. It used `.test()` on a `/g` regex, which skips matches. It converted everything to webp, so the file paths changed. Its upload filenames collided. It didn't handle `${CDN}/hash.webp` templates such as `data/site.js` and `data/home.js` (`const CDN = 'https://medvr.education/wp-content/cache/wpspeed/images'`). It also produced `/assets/medvr/uploads/YYYY-MM-*.webp` files that were never committed, which caused 4 of the 11 broken images. This version maps those 4 back to `/wp-content`.
3. Of the 11 broken images, 7 (`brand-nav.webp`, `og-default.jpg`, `blog-hero-bg.jpg`, `for-hospitals1.webp`, `for-universities1.webp`, `partner-hero-bg.jpg`, `images/xr-platform/medVR-library.webp`) are files from the new site that already exist in `/public`. Staging only requested them from the old WordPress host.

## Manual / DB steps (the script does NOT change the DB/CMS)
- **Option A, recommended:** do nothing in the DB. After the DNS switch, `https://medvr.education/wp-content/...` is served from `/public` on Vercel. Keep `medvr.education` in `images.remotePatterns`.
- **Option B:** a DB owner rewrites the fields listed above from `https://medvr.education/wp-content/` to `/wp-content/`, after a backup. Do the same for the Sanity `[Image: ...]` text.
- Before the DNS switch, staging still loads the DB/CMS images from the old WordPress host. So keep WordPress up until the switch.

## Risks
- `public/wp-content` adds about 465 MB (1011 files). Consider `--optimize`, Git LFS, or pruning sizes you don't use. Check Vercel's deployment size limits.
- `/simulation-library/*` could not be rendered in the test because there was no `MONGODB_URI`.

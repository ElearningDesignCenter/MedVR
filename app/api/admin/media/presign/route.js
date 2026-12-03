/**
 * app/api/admin/media/presign/route.js
 *
 * POST /api/admin/media/presign
 *
 * Body (JSON):
 *   { filename: string, contentType: string, size: number }
 *
 * Returns:
 *   { uploadUrl: string, key: string, publicUrl: string }
 *
 * The browser uses uploadUrl to PUT the file directly to R2.
 * After the PUT succeeds, the browser calls POST /api/admin/media
 * to store the metadata in MongoDB.
 *
 * R2 credentials never leave the server.
 */

import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { requireAdmin } from '@/lib/adminAuth';
import { createPresignedPutUrl, publicUrl } from '@/lib/r2';

// ── Allowed MIME types ──────────────────────────────────────────
const ALLOWED = {
  'image/jpeg':  { type: 'image', ext: 'jpg'  },
  'image/png':   { type: 'image', ext: 'png'  },
  'image/webp':  { type: 'image', ext: 'webp' },
  'image/svg+xml': { type: 'image', ext: 'svg' },
  'image/gif':   { type: 'image', ext: 'gif'  },
  'video/mp4':   { type: 'video', ext: 'mp4'  },
  'video/webm':  { type: 'video', ext: 'webm' },
};

// ── Size limits ─────────────────────────────────────────────────
const MAX_IMAGE_BYTES = 20 * 1024 * 1024;   //  20 MB
const MAX_VIDEO_BYTES = 2  * 1024 * 1024 * 1024; // 2 GB

export async function POST(request) {
  // 1. Auth check — throws a Response on failure
  let session;
  try {
    session = await requireAdmin();
  } catch (res) {
    return res;
  }

  // 2. Parse body
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { filename = '', contentType = '', size } = body;

  // 3. Validate type
  const allowed = ALLOWED[contentType];
  if (!allowed) {
    return NextResponse.json(
      { error: `File type "${contentType}" is not allowed. Accepted: ${Object.keys(ALLOWED).join(', ')}` },
      { status: 415 }
    );
  }

  // 4. Validate size
  const maxBytes = allowed.type === 'video' ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (!Number.isFinite(size) || size <= 0 || size > maxBytes) {
    const mb = (maxBytes / 1024 / 1024).toFixed(0);
    return NextResponse.json(
      { error: `File size must be between 1 byte and ${mb} MB for ${allowed.type}s.` },
      { status: 413 }
    );
  }

  // 5. Build a collision-safe object key
  //    e.g. images/2026/01/<uuid>-photo.jpg
  const now = new Date();
  const yyyy = now.getUTCFullYear();
  const mm   = String(now.getUTCMonth() + 1).padStart(2, '0');

  // slugify the original filename (keep only safe chars)
  const slug = filename
    .replace(/\.[^.]+$/, '')           // strip extension
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')      // replace unsafe chars with dash
    .replace(/^-+|-+$/g, '')          // trim leading/trailing dashes
    .slice(0, 60) || 'file';

  const key = `${allowed.type}s/${yyyy}/${mm}/${randomUUID()}-${slug}.${allowed.ext}`;

  // 6. Generate presigned PUT URL (server-side only)
  let uploadUrl;
  try {
    uploadUrl = await createPresignedPutUrl(key, contentType, size);
  } catch (err) {
    console.error('[presign] R2 error:', err);
    return NextResponse.json({ error: 'Failed to generate upload URL.' }, { status: 500 });
  }

  return NextResponse.json({
    uploadUrl,
    key,
    publicUrl: publicUrl(key),
    type: allowed.type,
  });
}

/**
 * app/api/admin/media/route.js
 *
 * GET    /api/admin/media          – list assets directly from R2
 * POST   /api/admin/media          – save metadata after successful R2 upload
 * PATCH  /api/admin/media          – rename asset (MongoDB label only)
 * DELETE /api/admin/media?key=...  – delete asset from R2 + MongoDB
 */

import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import { getMediaCollection } from '@/lib/mongodb/collections';
import { deleteR2Object, listR2Objects } from '@/lib/r2';

/* ── GET ──────────────────────────────────────────────────────── */
export async function GET(request) {
  try {
    await requireAdmin();
  } catch (res) { return res; }

  const { searchParams } = new URL(request.url);
  const type   = searchParams.get('type')   || 'all';
  const limit  = Math.min(100, parseInt(searchParams.get('limit') || '50'));
  const cursor = searchParams.get('cursor') || null;

  try {
    const { assets, nextCursor, total } = await listR2Objects({ type, limit, cursor });

    // Merge custom names from MongoDB (if any renamed assets)
    try {
      const col = await getMediaCollection();
      const keys = assets.map(a => a.key);
      const overrides = await col.find({ key: { $in: keys } }, { projection: { key: 1, originalName: 1 } }).toArray();
      const nameMap = Object.fromEntries(overrides.map(o => [o.key, o.originalName]));
      assets.forEach(a => { if (nameMap[a.key]) a.originalName = nameMap[a.key]; });
    } catch (_) {
      // If MongoDB is unavailable, just use R2 names
    }

    return NextResponse.json({ success: true, assets, total, nextCursor });
  } catch (err) {
    console.error('[GET /api/admin/media]', err);
    return NextResponse.json({ error: 'Failed to list assets.' }, { status: 500 });
  }
}

/* ── POST ─────────────────────────────────────────────────────── */
export async function POST(request) {
  let session;
  try {
    session = await requireAdmin();
  } catch (res) { return res; }

  let body;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }); }

  const { key, url, type, mimeType, size, originalName } = body;

  if (!key || !url || !type || !mimeType || !size) {
    return NextResponse.json({ error: 'Missing required fields: key, url, type, mimeType, size' }, { status: 400 });
  }

  try {
    const col = await getMediaCollection();
    const doc = {
      key, url, type, mimeType, size,
      originalName: originalName || key.split('/').pop(),
      uploadedBy: session.user?.email || session.user?.id || 'unknown',
      createdAt: new Date(),
    };
    await col.insertOne(doc);
    const { _id, ...saved } = doc;
    return NextResponse.json({ success: true, asset: saved }, { status: 201 });
  } catch (err) {
    if (err.code === 11000) {
      return NextResponse.json({ error: 'Asset already registered.' }, { status: 409 });
    }
    console.error('[POST /api/admin/media]', err);
    return NextResponse.json({ error: 'Failed to save asset metadata.' }, { status: 500 });
  }
}

/* ── PATCH ────────────────────────────────────────────────────── */
export async function PATCH(request) {
  try {
    await requireAdmin();
  } catch (res) { return res; }

  try {
    const { key, originalName } = await request.json();
    if (!key || !originalName) {
      return NextResponse.json({ error: 'key and originalName required' }, { status: 400 });
    }
    const col = await getMediaCollection();
    await col.updateOne({ key }, { $set: { originalName } }, { upsert: true });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[PATCH /api/admin/media]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/* ── DELETE ───────────────────────────────────────────────────── */
export async function DELETE(request) {
  try {
    await requireAdmin();
  } catch (res) { return res; }

  const { searchParams } = new URL(request.url);
  const key = searchParams.get('key');

  if (!key) {
    return NextResponse.json({ error: 'key query param is required' }, { status: 400 });
  }

  try {
    await deleteR2Object(key);
  } catch (err) {
    console.error('[DELETE /api/admin/media] R2 delete failed:', err);
  }

  try {
    const col = await getMediaCollection();
    await col.deleteOne({ key });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[DELETE /api/admin/media] DB delete failed:', err);
    return NextResponse.json({ error: 'Deleted from R2 but failed to remove from DB.' }, { status: 500 });
  }
}
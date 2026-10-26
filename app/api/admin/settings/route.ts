/**
 * app/api/admin/settings/route.js
 * GET  - fetch all site settings
 * POST - upsert a setting key/value
 */

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/options';
import { getSettingsCollection } from '@/lib/mongodb/collections';

async function requireAuth() {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error('Unauthorized');
}

export async function GET() {
  try {
    await requireAuth();
    const collection = await getSettingsCollection();
    const settings   = await collection.find().toArray();
    const map = {};
    settings.forEach(({ key, value }) => { map[key] = value; });
    return NextResponse.json({ success: true, settings: map });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: err.message === 'Unauthorized' ? 401 : 500 });
  }
}

export async function POST(request) {
  try {
    await requireAuth();
    const body = await request.json();
    const collection = await getSettingsCollection();

    // Upsert each key
    for (const [key, value] of Object.entries(body)) {
      await collection.updateOne(
        { key },
        { $set: { key, value, updatedAt: new Date() }, $setOnInsert: { createdAt: new Date() } },
        { upsert: true }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
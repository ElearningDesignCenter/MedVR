/**
 * app/api/admin/subscribers/route.js
 * GET   - list subscribers
 * PATCH - update status
 */

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/options';
import { getSubscribersCollection } from '@/lib/mongodb/collections';
import { ObjectId } from 'mongodb';

async function requireAuth() {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error('Unauthorized');
}

export async function GET(request) {
  try {
    await requireAuth();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || 'all';
    const page   = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit  = 25;

    const filter: Record<string, any> = {};
    if (status !== 'all') filter.status = status;
    if (search.trim()) {
      filter.$or = [
        { email: { $regex: search, $options: 'i' } },
        { name:  { $regex: search, $options: 'i' } },
      ];
    }

    const collection = await getSubscribersCollection();
    const skip = (page - 1) * limit;
    const [subscribers, total] = await Promise.all([
      collection.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      collection.countDocuments(filter),
    ]);

    const cleaned = subscribers.map(({ _id, ...s }) => ({ ...s, _id: _id.toString() }));
    return NextResponse.json({ success: true, subscribers: cleaned, total, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: err.message === 'Unauthorized' ? 401 : 500 });
  }
}

export async function PATCH(request) {
  try {
    await requireAuth();
    const { _id, status } = await request.json();
    if (!_id || !status) return NextResponse.json({ success: false, error: '_id and status required' }, { status: 400 });

    const collection = await getSubscribersCollection();
    await collection.updateOne({ _id: new ObjectId(_id) }, { $set: { status, updatedAt: new Date() } });
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
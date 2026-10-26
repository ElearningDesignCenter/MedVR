/**
 * app/api/admin/leads/route.js
 * GET  /api/admin/leads  - paginated, filtered list
 * PATCH /api/admin/leads - update status of a lead
 */

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/options';
import { getInquiriesCollection } from '@/lib/mongodb/collections';
import { ObjectId } from 'mongodb';

async function requireAuth() {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error('Unauthorized');
}

export async function GET(request) {
  try {
    await requireAuth();
    const { searchParams } = new URL(request.url);
    const type       = searchParams.get('type')   || 'all';
    const status     = searchParams.get('status') || 'all';
    const search     = searchParams.get('search') || '';
    const page       = Math.max(1, parseInt(searchParams.get('page')  || '1'));
    const limit      = Math.min(50, parseInt(searchParams.get('limit') || '20'));

    const filter: Record<string, any> = {};
    if (type   !== 'all') filter.type   = type;
    if (status !== 'all') filter.status = status;
    if (search.trim()) {
      filter.$or = [
        { name:        { $regex: search, $options: 'i' } },
        { firstName:   { $regex: search, $options: 'i' } },
        { lastName:    { $regex: search, $options: 'i' } },
        { email:       { $regex: search, $options: 'i' } },
        { institution: { $regex: search, $options: 'i' } },
        { org:         { $regex: search, $options: 'i' } },
      ];
    }

    const collection = await getInquiriesCollection();
    const skip = (page - 1) * limit;

    const [leads, total] = await Promise.all([
      collection.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      collection.countDocuments(filter),
    ]);

    const cleaned = leads.map(({ _id, ...l }) => ({ ...l, id: _id.toString() }));

    return NextResponse.json({ success: true, leads: cleaned, total, page, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    const status = err.message === 'Unauthorized' ? 401 : 500;
    return NextResponse.json({ success: false, error: err.message }, { status });
  }
}

export async function PATCH(request) {
  try {
    await requireAuth();
    const { id, status } = await request.json();
    if (!id || !status) return NextResponse.json({ success: false, error: 'id and status required' }, { status: 400 });

    const validStatuses = ['new', 'contacted', 'closed'];
    if (!validStatuses.includes(status)) return NextResponse.json({ success: false, error: 'Invalid status' }, { status: 400 });

    const collection = await getInquiriesCollection();
    await collection.updateOne({ _id: new ObjectId(id) }, { $set: { status, updatedAt: new Date() } });

    return NextResponse.json({ success: true });
  } catch (err) {
    const httpStatus = err.message === 'Unauthorized' ? 401 : 500;
    return NextResponse.json({ success: false, error: err.message }, { status: httpStatus });
  }
}
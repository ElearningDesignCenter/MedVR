/**
 * app/api/admin/team/route.js
 * GET    - list all team members
 * POST   - create team member
 * PATCH  - update team member
 * DELETE - delete team member
 */

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/options';
import { getTeamCollection } from '@/lib/mongodb/collections';
import { ObjectId } from 'mongodb';

async function requireAuth() {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error('Unauthorized');
}

export async function GET() {
  try {
    await requireAuth();
    const collection = await getTeamCollection();
    const members = await collection.find().sort({ order: 1 }).toArray();
    const cleaned = members.map(({ _id, ...m }) => ({ ...m, _id: _id.toString() }));
    return NextResponse.json({ success: true, members: cleaned });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: err.message === 'Unauthorized' ? 401 : 500 });
  }
}

export async function POST(request) {
  try {
    await requireAuth();
    const body = await request.json();
    if (!body.name || !body.role) {
      return NextResponse.json({ success: false, error: 'Name and role are required.' }, { status: 400 });
    }

    const collection = await getTeamCollection();
    const count = await collection.countDocuments();

    const doc = {
      name:      body.name.trim(),
      role:      body.role.trim(),
      bio:       body.bio?.trim()       || '',
      email:     body.email?.trim()     || '',
      linkedin:  body.linkedin?.trim()  || '',
      photo:     body.photo?.trim()     || '',
      order:     body.order             ?? count + 1,
      active:    body.active            ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await collection.insertOne(doc);
    return NextResponse.json({ success: true, id: result.insertedId }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    await requireAuth();
    const body = await request.json();
    const { _id, ...updates } = body;
    if (!_id) return NextResponse.json({ success: false, error: '_id required' }, { status: 400 });

    const collection = await getTeamCollection();
    await collection.updateOne(
      { _id: new ObjectId(_id) },
      { $set: { ...updates, updatedAt: new Date() } }
    );
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    await requireAuth();
    const { _id } = await request.json();
    if (!_id) return NextResponse.json({ success: false, error: '_id required' }, { status: 400 });

    const collection = await getTeamCollection();
    await collection.deleteOne({ _id: new ObjectId(_id) });
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
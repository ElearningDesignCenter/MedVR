/**
 * app/api/admin/scenarios/reorder/route.ts
 *
 * PATCH { _id, position }
 * Moves one scenario to `position` (1 = first) and shifts the ones in between:
 *   44 → 5 : old 5..43 each move down one (6..44); 1..4 unchanged.
 *   5 → 44 : old 6..44 each move up one (5..43).
 * Runs in a transaction so the list can never end up with duplicate or missing positions.
 */

import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/options';
import clientPromise from '@/lib/mongodb/client';
import { getScenariosCollection } from '@/lib/mongodb/collections';
import { ensurePositions } from '@/lib/scenarios/positions';
import { ObjectId } from 'mongodb';

class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await getServerSession(authOptions);
    if (!auth) throw new HttpError(401, 'Unauthorized');

    const { _id, position } = await request.json();
    if (!_id || !ObjectId.isValid(_id)) throw new HttpError(400, 'Valid _id required');
    const requested = Number(position);
    if (!Number.isInteger(requested)) throw new HttpError(400, 'Position must be a whole number');

    const client     = await clientPromise;
    const collection = await getScenariosCollection();
    const oid        = new ObjectId(_id);
    const session    = client.startSession();

    let finalPosition = requested;
    try {
      await session.withTransaction(async () => {
        await ensurePositions(collection, session);

        const doc = await collection.findOne({ _id: oid }, { session, projection: { position: 1 } });
        if (!doc) throw new HttpError(404, 'Scenario not found');
        const from = doc.position as number;

        const total = await collection.countDocuments({}, { session });
        const to    = Math.min(Math.max(1, requested), total);
        finalPosition = to;
        if (to === from) return;

        if (to < from) {
          // Moving up: everything from `to` up to just before `from` shifts down one.
          await collection.updateMany({ position: { $gte: to, $lt: from } }, { $inc: { position: 1 } }, { session });
        } else {
          // Moving down: everything after `from` up to `to` shifts up one.
          await collection.updateMany({ position: { $gt: from, $lte: to } }, { $inc: { position: -1 } }, { session });
        }
        await collection.updateOne({ _id: oid }, { $set: { position: to, updatedAt: new Date() } }, { session });
      });
    } finally {
      await session.endSession();
    }

    revalidateTag('scenarios', { expire: 0 });
    return NextResponse.json({ success: true, position: finalPosition });
  } catch (err) {
    const status  = err instanceof HttpError ? err.status : 500;
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ success: false, error: message }, { status });
  }
}

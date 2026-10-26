/**
 * app/api/simulation/view/route.js
 *
 * POST  /api/simulation/view
 * Logs a scenario view event to MongoDB simulationViews.
 * Called from LibraryBrowser when a user opens a scenario card.
 * Lightweight - no auth required, no PII stored.
 */

import { NextResponse } from 'next/server';
import { getSimulationViewsCollection } from '@/lib/mongodb/collections';

export async function POST(request) {
  try {
    const body = await request.json();
    const { scenarioId, category, title } = body;

    if (!scenarioId) {
      return NextResponse.json(
        { success: false, error: 'scenarioId is required.' },
        { status: 400 }
      );
    }

    const doc = {
      scenarioId: String(scenarioId),
      category: category || null,
      title: title || null,
      sessionId: body.sessionId || null,

      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const collection = await getSimulationViewsCollection();
    await collection.insertOne(doc);

    return NextResponse.json({ success: true }, { status: 201 });

  } catch (err) {
    console.error('[/api/simulation/view] Error:', err);
    return NextResponse.json(
      { success: false, error: 'Server error.' },
      { status: 500 }
    );
  }
}

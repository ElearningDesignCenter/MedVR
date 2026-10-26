/**
 * app/api/scenarios/route.js
 *
 * GET /api/scenarios
 * Query params:
 *   category   - filter by category id (e.g. 'emergency')
 *   difficulty - filter by difficulty ('Beginner'|'Intermediate'|'Advanced')
 *   search     - text search across title, description, tag
 *   page       - page number (default 1)
 *   limit      - items per page (default 9)
 */

import { NextResponse } from 'next/server';
import { getScenariosCollection } from '@/lib/mongodb/collections';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || 'all';
    const difficulty = searchParams.get('difficulty') || 'all';
    const search = searchParams.get('search') || '';
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit = Math.min(50, parseInt(searchParams.get('limit') || '9'));

    /* ── Build MongoDB filter ──────────────────────────────── */
    const filter = {};

    if (category && category !== 'all') {
      filter.category = category;
    }

    if (difficulty && difficulty !== 'all') {
      filter.difficulty = difficulty;
    }

    if (search.trim()) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tag: { $regex: search, $options: 'i' } },
        { patient: { $regex: search, $options: 'i' } },
      ];
    }

    /* ── Query MongoDB ─────────────────────────────────────── */
    const collection = await getScenariosCollection();
    const skip = (page - 1) * limit;

    const [scenarios, total] = await Promise.all([
      collection
        .find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
      collection.countDocuments(filter),
    ]);

    // Remove MongoDB _id from response (use our numeric id instead)
    const cleaned = scenarios.map(({ _id, ...s }) => s);

    return NextResponse.json({
      success: true,
      scenarios: cleaned,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });

  } catch (err) {
    console.error('[/api/scenarios] Error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch scenarios.' },
      { status: 500 }
    );
  }
}
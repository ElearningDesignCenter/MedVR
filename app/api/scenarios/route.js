/**
 * app/api/scenarios/route.js
 *
 * GET /api/scenarios
 * Query params:
 *   category   - filter by category id (e.g. 'emergency')
 *   difficulty - filter by difficulty ('Beginner'|'Intermediate'|'Advanced')
 *   search     - text search across title, description, tag
 *   page       - page number (default 1)
 *   limit      - items per page (default 9, max 50)
 *
 * Order: admin-defined `position` (1 = first), ties by id desc.
 * Keep this in sync with SCENARIO_SORT in app/api/admin/scenarios/route.ts.
 */

import { NextResponse } from 'next/server';
import { getScenariosCollection } from '@/lib/mongodb/collections';

const SCENARIO_SORT = { position: 1, id: -1 };

const toInt = (v, fallback) => {
  const n = parseInt(v ?? '', 10);
  return Number.isFinite(n) ? n : fallback;
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category   = searchParams.get('category')   || 'all';
    const difficulty = searchParams.get('difficulty') || 'all';
    const search     = (searchParams.get('search') || '').trim();
    const page       = Math.max(1, toInt(searchParams.get('page'), 1));
    const limit      = Math.min(50, Math.max(1, toInt(searchParams.get('limit'), 9)));

    /* ── Build MongoDB filter ──────────────────────────────── */
    // Public list never shows scenarios switched to Inactive in the admin.
    const filter = { active: { $ne: false } };

    if (category !== 'all')   filter.category   = category;
    if (difficulty !== 'all') filter.difficulty = difficulty;

    if (search) {
      const safe = escapeRegex(search);
      filter.$or = [
        { title:       { $regex: safe, $options: 'i' } },
        { description: { $regex: safe, $options: 'i' } },
        { tag:         { $regex: safe, $options: 'i' } },
      ];
    }

    /* ── Query MongoDB ─────────────────────────────────────── */
    const collection = await getScenariosCollection();
    const skip = (page - 1) * limit;

    const [scenarios, total] = await Promise.all([
      collection.find(filter).sort(SCENARIO_SORT).skip(skip).limit(limit).toArray(),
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
      { status: 500 },
    );
  }
}

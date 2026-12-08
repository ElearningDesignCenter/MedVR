/**
 * lib/scenarios/library.js
 *
 * Cached reads for the public Simulation Library.
 * One cache entry per (category, difficulty, search, page) for 5 minutes, so
 * repeat visits and back/forward navigation don't touch MongoDB at all.
 * Admin saves expire everything instantly via revalidateTag(SCENARIOS_TAG, { expire: 0 }).
 */

import { unstable_cache } from 'next/cache';
import { getScenariosCollection } from '@/lib/mongodb/collections';

export const SCENARIOS_TAG = 'scenarios';
export const ITEMS_PER_PAGE = 9;

const ACTIVE = { active: { $ne: false } };
const SORT = { position: 1, id: -1 };

// Only what a library card renders; keeps each response small.
const CARD_FIELDS = { _id: 0, id: 1, slug: 1, title: 1, description: 1, image: 1, category: 1, badge: 1 };

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getLibraryPage = unstable_cache(
  async (category = 'all', difficulty = 'all', search = '', page = 1) => {
    const filter = { ...ACTIVE };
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

    const col = await getScenariosCollection();
    const [scenarios, total] = await Promise.all([
      col.find(filter, { projection: CARD_FIELDS })
        .sort(SORT)
        .skip((page - 1) * ITEMS_PER_PAGE)
        .limit(ITEMS_PER_PAGE)
        .toArray(),
      col.countDocuments(filter),
    ]);

    return { scenarios, total, totalPages: Math.max(1, Math.ceil(total / ITEMS_PER_PAGE)) };
  },
  ['simulation-library-page-v1'],
  { revalidate: 300, tags: [SCENARIOS_TAG] },
);

export const getCategoryCounts = unstable_cache(
  async () => {
    const col = await getScenariosCollection();
    const rows = await col.aggregate([
      { $match: ACTIVE },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]).toArray();

    const counts = {};
    let all = 0;
    for (const { _id, count } of rows) { counts[_id] = count; all += count; }
    counts.all = all;
    return counts;
  },
  ['simulation-library-counts-v1'],
  { revalidate: 300, tags: [SCENARIOS_TAG] },
);

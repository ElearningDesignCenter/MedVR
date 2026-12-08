/**
 * lib/scenarios/positions.js
 *
 * Makes sure every scenario has a `position` (1 = first, no gaps).
 * Replaces the manual backfill script: runs automatically from the admin routes.
 *
 * Order it produces:
 *   - scenarios WITHOUT a position go on top, newest `id` first
 *     (on the very first run that's all of them → newest first)
 *   - scenarios that already have a position keep their order after those
 *
 * Cheap when nothing is missing: a single count query.
 *
 * @param {import('mongodb').Collection} col
 * @param {import('mongodb').ClientSession} [session]
 * @returns {Promise<boolean>} true if positions were (re)assigned
 */
export async function ensurePositions(col, session) {
  const missing = await col.countDocuments({ position: { $not: { $type: 'number' } } }, { session });
  if (!missing) return false;

  const docs = await col
    .find({}, { projection: { _id: 1, id: 1, position: 1 }, session })
    .toArray();

  docs.sort((a, b) => {
    const aHas = typeof a.position === 'number';
    const bHas = typeof b.position === 'number';
    if (aHas !== bHas) return aHas ? 1 : -1;          // unnumbered first
    if (aHas) return a.position - b.position;          // keep existing order
    return (b.id ?? 0) - (a.id ?? 0);                  // newest id first
  });

  await col.bulkWrite(
    docs.map((d, i) => ({ updateOne: { filter: { _id: d._id }, update: { $set: { position: i + 1 } } } })),
    { session, ordered: false },
  );
  return true;
}

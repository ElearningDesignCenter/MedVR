/**
 * app/api/admin/scenarios/route.ts
 *
 * Display order lives in `position` (1 = first). Positions are kept contiguous:
 *   - POST   puts the new scenario at position 1 and shifts everyone else down
 *   - DELETE closes the gap left behind
 *   - Moving a scenario is handled by ./reorder/route.ts
 *   - Scenarios without a position are numbered automatically (lib/scenarios/positions.js)
 * `id` is permanent and never renumbered.
 */

import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/options';
import { getScenariosCollection } from '@/lib/mongodb/collections';
import { ensurePositions } from '@/lib/scenarios/positions';
import { ObjectId, type Filter, type Document } from 'mongodb';

const SCENARIO_SORT = { position: 1, id: -1 } as const;

type Body = Record<string, any>;

async function requireAuth() {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error('Unauthorized');
}

function fail(err: unknown) {
  const message = err instanceof Error ? err.message : 'Server error';
  const status  = message === 'Unauthorized' ? 401 : 500;
  return NextResponse.json({ success: false, error: message }, { status });
}

// ── Sanitising helpers ─────────────────────────────────────────────
const str     = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');
const strList = (v: unknown): string[] => (Array.isArray(v) ? v.map(str).filter(Boolean) : []);
const slugify = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Feature flags → badge row on the detail page. Derived on every save so the
// badges can never drift from the checkboxes.
const FEATURE_BADGES = [
  { flag: 'hasAiPatient',    text: 'AI Patient Assessment',       image: '/solutions/ai-patient.png' },
  { flag: 'hasNLP',          text: 'Natural Language Processing', image: '/solutions/neural-language.png' },
  { flag: 'hasMultiplayer',  text: 'Multi-player Sessions',       image: '/solutions/multi-player.png' },
  { flag: 'hasPhysicsBased', text: 'Physics-based Interactions',  image: '/solutions/physics-based.png' },
] as const;

/**
 * Every field an admin can edit, cleaned. Single source of truth for POST and PATCH.
 * Server-managed fields (id, wpId, createdAt, updatedAt, publishedAt) are NOT here.
 */
function buildFields(body: Body) {
  const title    = str(body.title);
  const category = str(body.category);
  const flags    = Object.fromEntries(
    FEATURE_BADGES.map(({ flag }) => [flag, Boolean(body[flag])]),
  ) as Record<(typeof FEATURE_BADGES)[number]['flag'], boolean>;
  const extraCats = strList(body.categories).filter((c) => c !== category);

  return {
    // Basic
    title,
    slug:           slugify(str(body.slug) || title),
    category,
    categories:     [category, ...extraCats],
    tag:            str(body.tag) || category,
    simulationType: str(body.simulationType) || 'Procedural',
    duration:       str(body.duration),
    ageGroup:       str(body.ageGroup),
    targetAudience: str(body.targetAudience),
    difficulty:     str(body.difficulty) || 'Intermediate',
    badge:          str(body.badge),
    active:         body.active ?? true,
    // Media
    image:              str(body.image),
    bannerImage:        str(body.bannerImage),
    videoUrl:           str(body.videoUrl),
    customSectionImage: str(body.customSectionImage),
    trainingImage:      str(body.trainingImage),
    assessmentImage:    str(body.assessmentImage),
    // Content
    description: str(body.description),
    aboutCourse: str(body.aboutCourse),
    objectives:  strList(body.objectives),
    references:  strList(body.references),
    coreSkills: (Array.isArray(body.coreSkills) ? body.coreSkills : [])
      .map((s: any) => ({ title: str(s?.title), description: str(s?.description), image: str(s?.image) }))
      .filter((s: { title: string }) => s.title),
    // Features
    ...flags,
    tagBoxItems: FEATURE_BADGES.filter((b) => flags[b.flag]).map(({ text, image }) => ({ text, image })),
    customizationDescription: str(body.customizationDescription),
    customizationOptions:     strList(body.customizationOptions),
    extraAmenities: (Array.isArray(body.extraAmenities) ? body.extraAmenities : [])
      .map((a: any) => ({ title: str(a?.title), value: str(a?.value) }))
      .filter((a: { title: string; value: string }) => a.title && a.value),
    // Training & Assessment
    trainingDescription:   str(body.trainingDescription),
    trainingFeatures:      strList(body.trainingFeatures),
    assessmentDescription: str(body.assessmentDescription),
    assessmentFeatures:    strList(body.assessmentFeatures),
    // Meta
    wpUrl: str(body.wpUrl),
  };
}

export async function GET(request: Request) {
  try {
    await requireAuth();
    const { searchParams } = new URL(request.url);
    const search     = searchParams.get('search')     || '';
    const category   = searchParams.get('category')   || 'all';
    const difficulty = searchParams.get('difficulty') || 'all';
    const page       = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit      = 20;

    const filter: Filter<Document> = {};
    if (category   !== 'all') filter.category   = category;
    if (difficulty !== 'all') filter.difficulty = difficulty;
    if (search.trim()) {
      const safe = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { title:       { $regex: safe, $options: 'i' } },
        { tag:         { $regex: safe, $options: 'i' } },
        { description: { $regex: safe, $options: 'i' } },
      ];
    }

    const collection = await getScenariosCollection();
    if (await ensurePositions(collection)) revalidateTag('scenarios', { expire: 0 });
    const skip = (page - 1) * limit;
    const [scenarios, total] = await Promise.all([
      collection.find(filter).sort(SCENARIO_SORT).skip(skip).limit(limit).toArray(),
      collection.countDocuments(filter),
    ]);

    const cleaned = scenarios.map(({ _id, ...s }) => ({ ...s, _id: _id.toString() }));
    return NextResponse.json({ success: true, scenarios: cleaned, total, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    return fail(err);
  }
}

export async function POST(request: Request) {
  try {
    await requireAuth();
    const body   = await request.json();
    const fields = buildFields(body);
    if (!fields.title || !fields.category) {
      return NextResponse.json({ success: false, error: 'Title and category are required.' }, { status: 400 });
    }

    const collection = await getScenariosCollection();
    const last   = await collection.find().sort({ id: -1 }).limit(1).toArray();
    const nextId = last.length > 0 ? (last[0].id ?? 0) + 1 : 1;
    const now    = new Date();

    // New scenarios go to the top of the list.
    await ensurePositions(collection);
    await collection.updateMany({ position: { $type: 'number' } }, { $inc: { position: 1 } });

    const doc = { id: nextId, position: 1, ...fields, createdAt: now, updatedAt: now, publishedAt: now };
    const result = await collection.insertOne(doc);
    revalidateTag('scenarios', { expire: 0 });
    return NextResponse.json({ success: true, id: result.insertedId }, { status: 201 });
  } catch (err) {
    return fail(err);
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAuth();
    const { _id, ...updates }: Body = await request.json();
    if (!_id || !ObjectId.isValid(_id)) {
      return NextResponse.json({ success: false, error: 'Valid _id required' }, { status: 400 });
    }

    const collection = await getScenariosCollection();
    const oid      = new ObjectId(_id);
    const existing = await collection.findOne({ _id: oid });
    if (!existing) return NextResponse.json({ success: false, error: 'Scenario not found' }, { status: 404 });

    // Merge over the stored doc so partial PATCHes (e.g. an Active toggle) don't blank other fields,
    // then rebuild only the editable fields. id / wpId / createdAt / publishedAt are never touched.
    const fields = buildFields({ ...existing, ...updates });
    if (!fields.title || !fields.category) {
      return NextResponse.json({ success: false, error: 'Title and category are required.' }, { status: 400 });
    }

    await collection.updateOne({ _id: oid }, { $set: { ...fields, updatedAt: new Date() } });
    revalidateTag('scenarios', { expire: 0 });
    return NextResponse.json({ success: true });
  } catch (err) {
    return fail(err);
  }
}

export async function DELETE(request: Request) {
  try {
    await requireAuth();
    const { _id } = await request.json();
    if (!_id || !ObjectId.isValid(_id)) {
      return NextResponse.json({ success: false, error: 'Valid _id required' }, { status: 400 });
    }

    const collection = await getScenariosCollection();
    const oid = new ObjectId(_id);
    const doc = await collection.findOneAndDelete({ _id: oid }, { projection: { position: 1 } });

    // Close the gap so positions stay 1..N.
    if (doc && typeof doc.position === 'number') {
      await collection.updateMany({ position: { $gt: doc.position } }, { $inc: { position: -1 } });
    }
    revalidateTag('scenarios', { expire: 0 });
    return NextResponse.json({ success: true });
  } catch (err) {
    return fail(err);
  }
}

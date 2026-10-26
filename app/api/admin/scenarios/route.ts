/**
 * app/api/admin/scenarios/route.js
 */

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/options';
import { getScenariosCollection } from '@/lib/mongodb/collections';
import { ObjectId } from 'mongodb';

async function requireAuth() {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error('Unauthorized');
}

export async function GET(request) {
  try {
    await requireAuth();
    const { searchParams } = new URL(request.url);
    const search     = searchParams.get('search')     || '';
    const category   = searchParams.get('category')   || 'all';
    const difficulty = searchParams.get('difficulty') || 'all';
    const page       = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit      = 20;

    const filter: Record<string, any> = {};
    if (category   !== 'all') filter.category   = category;
    if (difficulty !== 'all') filter.difficulty = difficulty;
    if (search.trim()) {
      filter.$or = [
        { title:       { $regex: search, $options: 'i' } },
        { tag:         { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const collection = await getScenariosCollection();
    const skip = (page - 1) * limit;
    const [scenarios, total] = await Promise.all([
      collection.find(filter).sort({ id: 1 }).skip(skip).limit(limit).toArray(),
      collection.countDocuments(filter),
    ]);

    const cleaned = scenarios.map(({ _id, ...s }) => ({ ...s, _id: _id.toString() }));
    return NextResponse.json({ success: true, scenarios: cleaned, total, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: err.message === 'Unauthorized' ? 401 : 500 });
  }
}

export async function POST(request) {
  try {
    await requireAuth();
    const body = await request.json();
    if (!body.title || !body.category) {
      return NextResponse.json({ success: false, error: 'Title and category are required.' }, { status: 400 });
    }

    const collection = await getScenariosCollection();
    const last = await collection.find().sort({ id: -1 }).limit(1).toArray();
    const nextId = last.length > 0 ? (last[0].id ?? 0) + 1 : 1;

    const doc = {
      id:             nextId,
      // Basic
      title:          body.title.trim(),
      slug:           body.slug?.trim() || body.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      category:       body.category,
      tag:            body.tag?.trim() || body.category,
      simulationType: body.simulationType || 'Procedural',
      duration:       body.duration?.trim() || '',
      ageGroup:       body.ageGroup?.trim() || '',
      targetAudience: body.targetAudience?.trim() || '',
      difficulty:     body.difficulty || 'Intermediate',
      badge:          body.badge?.trim() || '',
      active:         body.active ?? true,
      // Media
      image:          body.image?.trim() || '',
      bannerImage:    body.bannerImage?.trim() || '',
      videoUrl:       body.videoUrl?.trim() || '',
      // Content
      description:    body.description?.trim() || '',
      aboutCourse:    body.aboutCourse?.trim() || '',
      objectives:     body.objectives || [],
      references:     body.references || [],
      coreSkills:     body.coreSkills || [],
      // Features
      hasAiPatient:   body.hasAiPatient ?? false,
      hasNLP:         body.hasNLP ?? false,
      hasMultiplayer: body.hasMultiplayer ?? false,
      hasPhysicsBased:body.hasPhysicsBased ?? false,
      customizationOptions: body.customizationOptions || [],
      // Training & Assessment
      trainingDescription:  body.trainingDescription?.trim() || '',
      trainingFeatures:     body.trainingFeatures || [],
      assessmentDescription:body.assessmentDescription?.trim() || '',
      assessmentFeatures:   body.assessmentFeatures || [],
      // Meta
      wpUrl:      body.wpUrl?.trim() || '',
      createdAt:  new Date(),
      updatedAt:  new Date(),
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

    // Auto-generate slug if title changed and no slug provided
    if (updates.title && !updates.slug) {
      updates.slug = updates.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    }

    const collection = await getScenariosCollection();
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

    const collection = await getScenariosCollection();
    await collection.deleteOne({ _id: new ObjectId(_id) });
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
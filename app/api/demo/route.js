/**
 * app/api/demo/route.js
 *
 * POST  /api/demo
 * Saves a demo booking request to MongoDB contactInquiries.
 * Used by any "Book a Demo" form added to the site.
 * (The Calendly redirect on /demo still works independently.)
 */

import { NextResponse } from 'next/server';
import { getInquiriesCollection } from '@/lib/mongodb/collections';

export async function POST(request) {
  try {
    const body = await request.json();

    /* ── Basic validation ───────────────────────────────────── */
    const { name, email, org } = body;

    if (!name || !email) {
      return NextResponse.json(
        { success: false, error: 'Name and email are required.' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Invalid email address.' },
        { status: 400 }
      );
    }

    /* ── Build document ─────────────────────────────────────── */
    const doc = {
      type:      'demo',
      name:      name.trim(),
      email:     email.trim().toLowerCase(),
      org:       org?.trim()   || null,
      role:      body.role?.trim()  || null,
      phone:     body.phone?.trim() || null,
      message:   body.message?.trim() || null,
      source:    body.source  || 'unknown',   // e.g. '/for-universities'
      status:    'new',
      createdAt: new Date(),
    };

    /* ── Insert into MongoDB ────────────────────────────────── */
    const collection = await getInquiriesCollection();
    const result = await collection.insertOne(doc);

    return NextResponse.json(
      { success: true, id: result.insertedId },
      { status: 201 }
    );

  } catch (err) {
    console.error('[/api/demo] Error:', err);
    return NextResponse.json(
      { success: false, error: 'Server error. Please try again.' },
      { status: 500 }
    );
  }
}

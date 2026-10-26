/**
 * app/api/contact/route.js
 *
 * POST  /api/contact
 * Accepts partner and general contact form submissions,
 * validates the payload, and saves to MongoDB contactInquiries.
 */

import { NextResponse } from 'next/server';
import { getInquiriesCollection } from '@/lib/mongodb/collections';

export async function POST(request) {
  try {
    const body = await request.json();

    /* ── Basic validation ───────────────────────────────────── */
    const { firstName, lastName, email, institution, institutionType, title } = body;

    if (!firstName || !lastName || !email || !institution || !institutionType || !title) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields.' },
        { status: 400 }
      );
    }

    // Simple email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Invalid email address.' },
        { status: 400 }
      );
    }

    /* ── Build document ─────────────────────────────────────── */
    const doc = {
      type: 'partner',
      firstName:       firstName.trim(),
      lastName:        lastName.trim(),
      name:            `${firstName.trim()} ${lastName.trim()}`,
      email:           email.trim().toLowerCase(),
      title:           title.trim(),
      institution:     institution.trim(),
      institutionType: institutionType.trim(),
      programSize:     body.programSize  || null,
      message:         body.message?.trim() || null,
      source:          '/partner-with-us',
      status:          'new',          // new | contacted | closed
      createdAt:       new Date(),
    };

    /* ── Insert into MongoDB ────────────────────────────────── */
    const collection = await getInquiriesCollection();
    const result = await collection.insertOne(doc);

    return NextResponse.json(
      { success: true, id: result.insertedId },
      { status: 201 }
    );

  } catch (err) {
    console.error('[/api/contact] Error:', err);
    return NextResponse.json(
      { success: false, error: 'Server error. Please try again.' },
      { status: 500 }
    );
  }
}

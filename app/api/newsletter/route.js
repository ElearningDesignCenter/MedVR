/**
 * app/api/newsletter/route.js
 *
 * POST  /api/newsletter
 * Captures email signups and saves to MongoDB newsletterSubscribers.
 * Prevents duplicate emails with upsert logic.
 */

import { NextResponse } from 'next/server';
import { getSubscribersCollection } from '@/lib/mongodb/collections';

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, name } = body;

    /* ── Validation ─────────────────────────────────────────── */
    if (!email) {
      return NextResponse.json(
        { success: false, error: 'Email is required.' },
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

    /* ── Upsert - no duplicate emails ───────────────────────── */
    const collection = await getSubscribersCollection();

    await collection.updateOne(
      { email: email.trim().toLowerCase() },
      {
        $set: {
          email:       email.trim().toLowerCase(),
          name:        name?.trim() || null,
          updatedAt:   new Date(),
        },
        $setOnInsert: {
          source:      body.source || 'unknown',
          status:      'active',
          createdAt:   new Date(),
        },
      },
      { upsert: true }
    );

    return NextResponse.json(
      { success: true },
      { status: 200 }
    );

  } catch (err) {
    console.error('[/api/newsletter] Error:', err);
    return NextResponse.json(
      { success: false, error: 'Server error. Please try again.' },
      { status: 500 }
    );
  }
}

/**
 * app/api/contact/route.js
 *
 * POST  /api/contact
 * Accepts partner and general contact form submissions,
 * validates the payload, saves to MongoDB, and emails support@medvr.education.
 */

import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { getInquiriesCollection } from '@/lib/mongodb/collections';

/* ── Nodemailer transporter (created once per cold start) ─────── */
const transporter = nodemailer.createTransport({
  host:   process.env.SMTP_HOST,
  port:   587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  tls: { rejectUnauthorized: false },
});

/* ── Email helper ─────────────────────────────────────────────── */
async function sendNotification(doc) {
  const isPartner = doc.type === 'partner';
  const subject = isPartner
    ? `New Partner Application – ${doc.name} (${doc.institution})`
    : `New Contact Form Submission – ${doc.name}`;

  const rows = isPartner
    ? [
      ['Name', doc.name],
      ['Email', doc.email],
      ['Job Title', doc.title],
      ['Institution', doc.institution],
      ['Institution Type', doc.institutionType],
      ['Learner Count', doc.programSize || '—'],
      ['Message', doc.message || '—'],
      ['Source', doc.source],
      ['Submitted', doc.createdAt.toUTCString()],
    ]
    : [
      ['Name', doc.name],
      ['Email', doc.email],
      ['Message', doc.message],
      ['Source', doc.source],
      ['Submitted', doc.createdAt.toUTCString()],
    ];

  const tableRows = rows
    .map(([label, value]) =>
      `<tr>
        <td style="padding:8px 12px;font-weight:600;white-space:nowrap;color:#374151;background:#f9fafb;">${label}</td>
        <td style="padding:8px 12px;color:#111827;">${value}</td>
      </tr>`
    )
    .join('');

  const html = `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;">
      <div style="background:#0f172a;padding:20px 24px;border-radius:8px 8px 0 0;">
        <h1 style="color:#fff;margin:0;font-size:18px;">MedVR Education</h1>
        <p style="color:#94a3b8;margin:4px 0 0;font-size:14px;">${subject}</p>
      </div>
      <table style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-top:none;">
        ${tableRows}
      </table>
      <p style="font-size:12px;color:#9ca3af;padding:16px 0 0;">
        This notification was sent from noreply@notification.medvr.education
      </p>
    </div>
  `;

  await transporter.sendMail({
    from: `"MedVR Education" <${process.env.SMTP_USER}>`,
    to:      'rarora@elearningdesigncenter.com',
    // to: 'anish@elearningdesigncenter.com',
    subject,
    html,
  });
}

/* ── Route handler ────────────────────────────────────────────── */
export async function POST(request) {
  try {
    const body = await request.json();
    const type = body.type === 'general' ? 'general' : 'partner';

    /* ── Basic validation ───────────────────────────────────── */
    const { firstName, lastName, email, institution, institutionType, title } = body;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (type === 'general') {
      if (!firstName || !lastName || !email || !body.message?.trim()) {
        return NextResponse.json(
          { success: false, error: 'Missing required fields.' },
          { status: 400 }
        );
      }
    } else if (!firstName || !lastName || !email || !institution || !institutionType || !title) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields.' },
        { status: 400 }
      );
    }

    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Invalid email address.' },
        { status: 400 }
      );
    }

    /* ── Build document ─────────────────────────────────────── */
    const doc = type === 'general'
      ? {
        type: 'general',
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        name: `${firstName.trim()} ${lastName.trim()}`,
        email: email.trim().toLowerCase(),
        institution: institution?.trim() || null,
        message: body.message.trim(),
        source: '/contact',
        status: 'new',
        createdAt: new Date(),
      }
      : {
        type: 'partner',
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        name: `${firstName.trim()} ${lastName.trim()}`,
        email: email.trim().toLowerCase(),
        title: title.trim(),
        institution: institution.trim(),
        institutionType: institutionType.trim(),
        programSize: body.programSize || null,
        message: body.message?.trim() || null,
        source: '/partner-with-us',
        status: 'new',
        createdAt: new Date(),
      };

    /* ── Insert into MongoDB ────────────────────────────────── */
    const collection = await getInquiriesCollection();
    const result = await collection.insertOne(doc);

    /* ── Send email notification (non-blocking — don't fail the
         response if email fails; just log it) ─────────────── */
    sendNotification(doc).catch((err) =>
      console.error('[/api/contact] Email notification failed:', err)
    );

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
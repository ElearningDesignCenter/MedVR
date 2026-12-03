/**
 * lib/adminAuth.js
 *
 * Server-side helper: returns the session if the request is from
 * an authenticated admin, or throws a NextResponse(401/403).
 *
 * Usage:
 *   const session = await requireAdmin();
 */

import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/options';
import { NextResponse } from 'next/server';

export async function requireAdmin() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    throw NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (session.user.role !== 'admin') {
    throw NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  return session;
}
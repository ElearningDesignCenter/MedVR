'use client';
/**
 * components/admin/SessionProvider.jsx
 * Wraps children with NextAuth SessionProvider.
 * Does NOT pass initial session - forces fresh fetch to avoid
 * stale session state after login/logout.
 */

import { SessionProvider } from 'next-auth/react';

export default function AdminSessionProvider({ children }) {
  return (
    <SessionProvider refetchOnWindowFocus={true} refetchInterval={60}>
      {children}
    </SessionProvider>
  );
}
/**
 * app/api/auth/[...nextauth]/route.js
 * NextAuth catch-all handler for GET and POST.
 */

import NextAuth from 'next-auth';
import { authOptions } from '@/lib/auth/options';

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
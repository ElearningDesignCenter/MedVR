/**
 * Legacy WordPress redirects, host-based X-Robots-Tag, and admin auth.
 * Next.js 16 runs this file as proxy (the former middleware convention).
 * Redirects are a single 301, including trailing-slash variants.
 */

import { getToken } from 'next-auth/jwt';
import { NextResponse } from 'next/server';
import { isNonProductionHost } from '@/lib/seo';
import { resolveLegacyRedirect } from '@/lib/redirects';

function applyRobots(response, host, pathname) {
  if (pathname.startsWith('/admin') || isNonProductionHost(host)) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  return response;
}

export async function proxy(request) {
  const { pathname, search } = request.nextUrl;
  const host = request.headers.get('host') || '';
  const hostname = host.split(':')[0].toLowerCase();

  if (hostname === 'www.medvr.education') {
    const url = request.nextUrl.clone();
    url.hostname = 'medvr.education';
    url.protocol = 'https:';
    url.port = '';
    return NextResponse.redirect(url, 301);
  }

  if (request.method === 'GET' || request.method === 'HEAD') {
    const destination = resolveLegacyRedirect(pathname);
    if (destination) {
      const url = destination.startsWith('http')
        ? new URL(destination)
        : new URL(`${destination}${search}`, request.url);
      const nextTarget = destination.startsWith('http')
        ? destination
        : `${url.pathname}${url.search}`;
      if (nextTarget !== `${pathname}${search}`) {
        return applyRobots(NextResponse.redirect(url, 301), host, pathname);
      }
    }
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-pathname', pathname);

  if (pathname.startsWith('/admin/login') || pathname.startsWith('/api/auth')) {
    return applyRobots(
      NextResponse.next({ request: { headers: requestHeaders } }),
      host,
      pathname,
    );
  }

  if (pathname.startsWith('/admin')) {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });

    if (!token) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return applyRobots(NextResponse.redirect(loginUrl), host, pathname);
    }
  }

  return applyRobots(
    NextResponse.next({ request: { headers: requestHeaders } }),
    host,
    pathname,
  );
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|css|js|map|txt|xml|woff2?|mp4|webm)$).*)',
  ],
};

import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { productionSiteUrl, sessionCookies, supabaseConfig } from '@/lib/env';
import { languagePath, pathLanguage, stripLanguage } from '@/lib/i18n/routing';
import { strictTransportSecurity } from '@/lib/security-headers';

export async function proxy(request: NextRequest) {
  const hostname = request.headers.get('host')?.toLowerCase().split(':', 1)[0];
  if (hostname === 'iguazu.dev') {
    const destination = new URL(productionSiteUrl);
    destination.pathname = request.nextUrl.pathname;
    destination.search = request.nextUrl.search;
    const response = NextResponse.redirect(destination, 308);
    if (process.env.NODE_ENV !== 'development') {
      response.headers.set('Strict-Transport-Security', strictTransportSecurity);
    }
    return response;
  }

  const language = pathLanguage(request.nextUrl.pathname);
  const pathname = stripLanguage(request.nextUrl.pathname);
  if (pathname === '/dev/design-system' && process.env.NODE_ENV !== 'development') {
    return new NextResponse(null, { status: 404, headers: { 'X-Robots-Tag': 'noindex' } });
  }
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-igua-language', language);
  requestHeaders.set('x-igua-path', pathname);
  requestHeaders.set(
    'x-igua-filtered',
    request.nextUrl.searchParams.has('q') || request.nextUrl.searchParams.has('tema')
      ? 'true'
      : 'false',
  );
  const nextResponse = () => {
    const response = NextResponse.next({ request: { headers: requestHeaders } });
    response.headers.set('Cache-Control', 'private, no-store');
    return response;
  };

  const config = supabaseConfig();
  const protectedPath = /^\/(dashboard|admin)(?:\/|$)/.test(pathname);
  let response = nextResponse();
  let signedIn = false;
  if (config && request.headers.has('cookie')) {
    const client = createServerClient(config.url, config.key, {
      cookieOptions: sessionCookies,
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(items, headers) {
          items.forEach(({ name, value }) => request.cookies.set(name, value));
          requestHeaders.set('cookie', request.headers.get('cookie') || '');
          response = nextResponse();
          items.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          if (headers)
            Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
        },
      },
    });
    const { data, error } = await client.auth.getClaims();
    signedIn = !error && !!data?.claims;
  }
  if (protectedPath && !signedIn) {
    const redirect = NextResponse.redirect(new URL(languagePath(language, '/login'), request.url));
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    redirect.headers.set('Cache-Control', 'private, no-store');
    return redirect;
  }
  return response;
}
export const config = {
  matcher: [
    { source: '/:path*', has: [{ type: 'host', value: 'iguazu\\.dev' }] },
    '/((?!_next|api(?:/|$)|auth(?:/|$)|brand(?:/|$)|social(?:/|$)|robots\\.txt|sitemap\\.xml|llms\\.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff2|ico|mp4|webm)$).*)',
  ],
};

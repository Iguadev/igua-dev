import assert from 'node:assert/strict';
import { request as requestHttp } from 'node:http';
import { request as requestHttps } from 'node:https';
const base = process.env.TEST_BASE_URL || 'http://localhost:3000';
for (const route of [
  '/',
  '/about',
  '/events',
  '/events?view=past',
  '/programs',
  '/projects',
  '/community',
  '/members',
  '/recursos',
  '/partners',
  '/join',
  '/login',
  '/privacy',
  '/robots.txt',
  '/sitemap.xml',
  '/opengraph-image',
  '/brand/symbol.svg',
  '/brand/symbol-reverse.svg',
  '/brand/wordmark.svg',
  '/brand/wordmark-reverse.svg',
]) {
  const response = await fetch(new URL(route, base));
  assert.equal(response.status, 200, route);
  if (response.headers.get('content-type')?.includes('text/html')) {
    const text = await response.text();
    assert.match(text, /<h1[ >]/, route);
    assert.doesNotMatch(text, /No pudimos cargar este espacio\./, route);
  }
}
for (const route of [
  '/dashboard',
  '/dashboard/profile',
  '/dashboard/events',
  '/dashboard/projects',
  '/dashboard/settings',
  '/admin',
  '/admin/events',
  '/admin/events/new',
  '/admin/members',
  '/admin/projects',
  '/admin/partners',
  '/admin/content',
  '/admin/settings',
]) {
  const response = await fetch(new URL(route, base), { redirect: 'manual' });
  assert.equal(response.status, 307, route);
  assert.equal(response.headers.get('location'), '/login', route);
}
for (const route of ['/events/no-such-event', '/projects/no-such-project', '/not-a-page']) {
  const response = await fetch(new URL(route, base));
  assert.ok([200, 404].includes(response.status), route);
  const text = await response.text();
  assert.match(text, /Por acá todavía no construimos/, route);
  assert.match(text, /noindex/, route);
}
for (const route of [
  '/api/jobs/email',
  '/api/admin/events/11111111-1111-4111-8111-111111111111/export',
])
  assert.equal((await fetch(new URL(route, base))).status, 401, route);
console.log(
  'PASS: 20 public responses, 13 protected redirects, 3 noindex missing-page views, 2 unauthorized APIs.',
);

const documentHeaders = { accept: 'text/html' };
const hsts = 'max-age=63072000; includeSubDomains; preload';
for (const [route, method] of [
  ['/', 'GET'],
  ['/en/about', 'HEAD'],
  ['/pt/recursos', 'HEAD'],
]) {
  const response = await fetch(new URL(route, base), { method, headers: documentHeaders });
  assert.equal(response.status, 200, route);
  assert.match(response.headers.get('cache-control') ?? '', /\bno-store\b/, route);
  assert.equal(response.headers.has('set-cookie'), false, route);
  assert.equal(response.headers.get('strict-transport-security'), hsts, route);
  const csp = response.headers.get('content-security-policy') ?? '';
  assert.match(csp, /frame-ancestors 'none'/, route);
  assert.match(csp, /object-src 'none'/, route);
  assert.doesNotMatch(csp, /'unsafe-eval'/, route);
  await response.body?.cancel();
}

for (const [route, headers] of [
  ['/about', { ...documentHeaders, cookie: 'preview=1' }],
  ['/about', { ...documentHeaders, authorization: 'Bearer preview' }],
  ['/about?_rsc', { rsc: '1' }],
  ['/pt/recursos?tema=security', documentHeaders],
  ['/events/no-such-event', documentHeaders],
  ['/join', documentHeaders],
  ['/en/login', documentHeaders],
  ['/en/dashboard', documentHeaders],
]) {
  const response = await fetch(new URL(route, base), {
    method: 'HEAD',
    headers,
    redirect: 'manual',
  });
  assert.match(response.headers.get('cache-control') ?? '', /\bno-store\b/, route);
}
console.log('PASS: session-aware HTML, RSC, filter and auth responses use no-store.');

for (const route of ['/en/about?source=preview', '/robots.txt', '/video/hero-desktop-v1.mp4']) {
  const apexUrl = new URL(route, base);
  const apex = await new Promise((resolve, reject) => {
    const request = apexUrl.protocol === 'https:' ? requestHttps : requestHttp;
    const outgoing = request(
      apexUrl,
      { method: 'HEAD', headers: { host: 'iguazu.dev' } },
      (response) => {
        response.resume();
        resolve(response);
      },
    );
    outgoing.on('error', reject);
    outgoing.end();
  });
  assert.equal(apex.statusCode, 308, route);
  assert.equal(apex.headers.location, `https://www.iguazu.dev${route}`, route);
  assert.equal(apex.headers['strict-transport-security'], hsts, route);
}
console.log('PASS: production CSP, HSTS and apex redirect.');

for (const [route, maxBytes] of [
  ['/video/hero-desktop-v1.mp4', 2_100_000],
  ['/video/hero-mobile-v1.mp4', 800_000],
]) {
  const response = await fetch(new URL(route, base), { headers: { range: 'bytes=0-0' } });
  assert.equal(response.status, 206, route);
  assert.equal(response.headers.get('cache-control'), 'public, max-age=31536000, immutable', route);
  assert.equal(response.headers.get('content-type'), 'video/mp4', route);
  const size = response.headers.get('content-range')?.match(/^bytes 0-0\/(\d+)$/)?.[1];
  assert.ok(size && Number(size) <= maxBytes, `${route} must stay within its media budget`);
  assert.equal((await response.arrayBuffer()).byteLength, 1, route);
}
console.log('PASS: hero media size, byte ranges and immutable caching.');

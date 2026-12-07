import type { NextConfig } from 'next';
import { withSentryConfig } from '@sentry/nextjs/config';
import { prefixedLanguages } from './src/lib/i18n/routing';
import { strictTransportSecurity } from './src/lib/security-headers';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL)
  : null;
const sentryUrl = URL.parse(process.env.NEXT_PUBLIC_SENTRY_DSN || '');
const isDev = process.env.NODE_ENV === 'development';
const previewToolbar = process.env.VERCEL_ENV === 'preview' ? ' https://vercel.live' : '';
const storagePath = '/storage/v1/object/';

// Next streams inline App Router bootstrap scripts. Keep their compatibility with cached HTML.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${previewToolbar}${isDev ? " 'unsafe-eval' https://va.vercel-scripts.com" : ''}`,
  "script-src-attr 'none'",
  `style-src 'self' 'unsafe-inline'${previewToolbar}`,
  `img-src 'self' data: blob: https://pollar.xyz/assets/ https://www.pollar.xyz/brandkit/${supabaseUrl ? ` ${supabaseUrl.origin}${storagePath}` : ''}${previewToolbar ? `${previewToolbar} https://vercel.com` : ''}`,
  `font-src 'self'${previewToolbar ? `${previewToolbar} https://assets.vercel.com` : ''}`,
  [
    "connect-src 'self' https://sdk.api.pollar.xyz https://authproxy.turnkey.com",
    sentryUrl && ['https:', 'http:'].includes(sentryUrl.protocol) && sentryUrl.origin,
    previewToolbar && 'https://vercel.live wss://ws-us3.pusher.com',
    isDev && 'ws: wss:',
  ]
    .filter(Boolean)
    .join(' '),
  `frame-src https://www.youtube-nocookie.com https://player.vimeo.com${previewToolbar}`,
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const config: NextConfig = {
  poweredByHeader: false,
  logging: { serverFunctions: false },
  devIndicators: { position: 'bottom-right' },
  experimental: { serverActions: { bodySizeLimit: '3mb' } },
  images: {
    remotePatterns: supabaseUrl
      ? [
          {
            protocol: supabaseUrl.protocol.replace(':', '') as 'http' | 'https',
            hostname: supabaseUrl.hostname,
            port: supabaseUrl.port,
            pathname: `${storagePath}**`,
          },
        ]
      : [],
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: `/:language(${prefixedLanguages.join('|')})/:path*`, destination: '/:path*' },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    return [
      {
        source: '/video/hero-:size(desktop|mobile)-v:version(\\d+)\\.mp4',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/:asset(video/hero-poster\\.jpg|campus/overview\\.mp4)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400' }],
      },
      {
        source: `/:language(${prefixedLanguages.join('|')})?/dashboard/:path*`,
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: contentSecurityPolicy },
          ...(!isDev
            ? [
                {
                  key: 'Strict-Transport-Security',
                  value: strictTransportSecurity,
                },
              ]
            : []),
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};
export default process.env.SENTRY_AUTH_TOKEN
  ? withSentryConfig(config, {
      silent: true,
      org: process.env.SENTRY_ORG,
      project: process.env.SENTRY_PROJECT,
    })
  : config;

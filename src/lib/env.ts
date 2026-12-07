import { z } from 'zod';
const publicSchema = z.object({ url: z.url(), key: z.string().min(10) });
export function supabaseConfig() {
  const result = publicSchema.safeParse({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    key: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
  if (!result.success) {
    if (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)
      throw new Error('Incomplete Supabase environment configuration');
    return null;
  }
  return result.data;
}
export function publicPageViewsConfigured() {
  return Boolean(process.env.SUPABASE_SECRET_KEY?.trim() && supabaseConfig());
}
export function pollarPublishableKey() {
  const key = (
    process.env.NEXT_PUBLIC_POLLAR_PUBLISHABLE_KEY || process.env.POLLAR_PUSHABLE_KEY
  )?.trim();
  return key && /^pub_(testnet|mainnet)_[\w-]+$/.test(key) ? key : null;
}
export const pollarSessionUrl = 'https://sdk.api.pollar.xyz/v3/auth/session/resume';
export const productionSiteUrl = 'https://www.iguazu.dev';
export const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL ? productionSiteUrl : 'http://localhost:3000'),
).origin;
export const sessionCookies = {
  httpOnly: true,
  sameSite: 'lax',
  secure: siteUrl.startsWith('https://'),
} as const;

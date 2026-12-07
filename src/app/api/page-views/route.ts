import { isTrackedPublicPath } from '@/features/admin/public-page-views';
import { publicPageViewsConfigured } from '@/lib/env';
import { serviceDb } from '@/lib/supabase/service';

export async function POST(request: Request) {
  if (!publicPageViewsConfigured()) return new Response(null, { status: 204 });

  const origin = request.headers.get('origin');
  const page = URL.parse(request.headers.get('referer') || '');
  const host = request.headers.get('host') || new URL(request.url).host;
  if (
    request.headers.get('sec-fetch-site') !== 'same-origin' ||
    !page ||
    origin !== page.origin ||
    host !== page.host ||
    !isTrackedPublicPath(page.pathname)
  ) {
    return new Response(null, { status: 403 });
  }

  const { error } = await serviceDb().rpc('record_public_page_view');
  return new Response(null, { status: error ? 503 : 204 });
}

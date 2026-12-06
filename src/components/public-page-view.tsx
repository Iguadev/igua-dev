'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { isTrackedPublicPath } from '@/features/admin/public-page-views';

export function PublicPageView() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || !isTrackedPublicPath(pathname)) {
      lastPath.current = null;
      return;
    }
    function recordVisibleNavigation() {
      if (document.visibilityState !== 'visible' || lastPath.current === pathname) return;
      lastPath.current = pathname;
      void fetch('/api/page-views', { method: 'POST', credentials: 'omit', keepalive: true }).catch(
        () => {},
      );
    }
    recordVisibleNavigation();
    document.addEventListener('visibilitychange', recordVisibleNavigation);
    return () => document.removeEventListener('visibilitychange', recordVisibleNavigation);
  }, [pathname]);

  return null;
}

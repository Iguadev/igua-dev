import { stripLanguage } from '@/lib/i18n/routing';

const publicPages = new Set([
  '/',
  '/about',
  '/events',
  '/programs',
  '/projects',
  '/community',
  '/reglamento',
  '/recursos',
  '/partners',
  '/join',
  '/privacy',
]);

export function isTrackedPublicPath(pathname: string) {
  const path = stripLanguage(pathname).replace(/\/$/, '') || '/';
  return publicPages.has(path) || /^\/(?:events|projects)\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path);
}

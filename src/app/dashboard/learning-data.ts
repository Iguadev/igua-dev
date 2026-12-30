import 'server-only';
import { cache } from 'react';
import { findResources } from '@/features/resources/catalog';
import { inBookmarkOrder } from '@/features/resources/learning-paths';
import { savedResources } from '@/features/resources/saved';
import { resourceCatalog } from '@/lib/data';
import { getI18n } from '@/lib/i18n/server';

export const learningData = cache(async () => {
  const [{ language, t }, catalog, saved] = await Promise.all([
    getI18n(),
    resourceCatalog().catch(() => null),
    savedResources(),
  ]);
  const resources = catalog && findResources('', 'all', t, language, catalog);
  const savedIds = saved.status === 'available' ? new Set<string>(saved.ids) : null;
  const bookmarks = resources && savedIds ? inBookmarkOrder(resources, savedIds) : [];
  return { resources, savedIds, bookmarks };
});

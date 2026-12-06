import type { MetadataRoute } from 'next';
import { events, projects } from '@/lib/data';
import { sitemapEntries } from '@/lib/sitemap';
import {
  archivedEvent,
  isMisionesArchiveEvent,
  misionesArchive,
} from '@/features/events/public-archive';
export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [publishedEvents, publishedProjects] = await Promise.all([events(), projects()]);
  const archived =
    !publishedEvents.some(isMisionesArchiveEvent) && archivedEvent(misionesArchive.slug);
  return sitemapEntries([
    ...(archived ? [{ path: `/events/${archived.slug}`, lastModified: archived.ends_at }] : []),
    ...publishedEvents.map((event) => ({
      path: `/events/${event.slug}`,
      lastModified: event.ends_at,
    })),
    ...publishedProjects.map((project) => ({ path: `/projects/${project.slug}` })),
  ]);
}

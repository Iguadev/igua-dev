import type { Event } from '@/lib/data';

export const misionesArchive = {
  id: 'archive-de-misiones-al-mundo',
  slug: 'de-misiones-al-mundo',
  title: 'De Misiones al mundo: Construyendo y escalando productos con AI y Blockchain',
  starts_at: '2026-12-03T19:00:00Z',
  ends_at: '2026-12-03T20:00:00Z',
  time_zone: 'America/Argentina/Cordoba',
  cover: '/events/de-misiones-al-mundo.png',
  venue: 'Silicon Misiones, Posadas',
};

export function isMisionesArchiveEvent(event: Pick<Event, 'slug' | 'title' | 'starts_at'>) {
  return (
    event.slug === misionesArchive.slug ||
    (event.title === misionesArchive.title &&
      Date.parse(event.starts_at) === Date.parse(misionesArchive.starts_at))
  );
}

export function archivedEvent(slug: string) {
  return slug === misionesArchive.slug && Date.parse(misionesArchive.ends_at) <= Date.now()
    ? misionesArchive
    : null;
}

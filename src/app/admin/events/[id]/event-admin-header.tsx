import Link from '@/components/localized-link';
import { getI18n } from '@/lib/i18n/server';

export async function EventAdminHeader({
  event,
  current,
  canManageTeam,
}: {
  event: { id: string; title: string };
  current: 'edit' | 'attendees' | 'organizers' | 'preview';
  canManageTeam: boolean;
}) {
  const { t } = await getI18n();
  const base = `/admin/events/${event.id}`;
  const links = [
    { page: 'edit', label: t('Detalles') },
    { page: 'attendees', label: t('Participantes') },
    ...(canManageTeam ? [{ page: 'organizers', label: t('Organizadores') }] : []),
    { page: 'preview', label: t('Vista previa') },
  ];
  return (
    <header className="grid gap-4">
      <Link href="/admin/events" className="text-link w-fit">
        {t('Volver a eventos')}
      </Link>
      <h1 className="break-words text-3xl font-semibold tracking-tight sm:text-4xl">
        {event.title}
      </h1>
      <nav className="filter-bar" aria-label={t('Gestión del evento')}>
        {links.map(({ page, label }) => (
          <Link
            key={page}
            href={`${base}/${page}`}
            className={`filter${current === page ? ' active' : ''}`}
            aria-current={current === page ? 'page' : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

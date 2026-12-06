import Link from '@/components/localized-link';
import { EventCardGrid } from '@/components/event-card-grid';
import { PublicPageMotion } from '@/components/public-page-motion';
import { Button } from '@/components/ui/button';
import { FeedbackState } from '@/components/ui/feedback-state';
import { JsonLd } from '@/components/json-ld';
import { isMisionesArchiveEvent, misionesArchive } from '@/features/events/public-archive';
import { publicEventCards, type PublicEventCard } from '@/features/events/public-cards';
import { events } from '@/lib/data';
import { productionSiteUrl } from '@/lib/env';
import { languagePath, languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { itemListEntities, localizeMetadata } from '@/lib/seo';
import { eventTimeZone } from '@/lib/utils';
import styles from './events-index.module.css';

const pageMetadata = {
  title: 'Encuentros y eventos',
  description:
    'Encuentros, talleres y espacios para construir tecnología en Puerto Iguazú. Explorá la agenda de IGUA.DEV.',
  alternates: { canonical: '/events' },
};

export async function generateMetadata() {
  const { language } = await getI18n();
  return localizeMetadata(pageMetadata, language);
}

export default async function Events({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; category?: string; q?: string | string[] }>;
}) {
  const [{ t, language }, query, all] = await Promise.all([getI18n(), searchParams, events()]);
  const past = query.view === 'past';
  const now = Date.now();
  const search = typeof query.q === 'string' ? query.q.trim().slice(0, 100) : '';
  const keyword = search.toLocaleLowerCase(languageTags[language]);
  const categories = [...new Set(all.map((event) => event.category))].sort(
    new Intl.Collator(languageTags[language]).compare,
  );
  const category = categories.find((value) => value === query.category);
  const hasArchivedEvent =
    Date.parse(misionesArchive.ends_at) <= now && !all.some(isMisionesArchiveEvent);
  const showArchivedEvent =
    past &&
    !category &&
    hasArchivedEvent &&
    [misionesArchive.title, misionesArchive.venue]
      .join(' ')
      .toLocaleLowerCase(languageTags[language])
      .includes(keyword);
  const selected = all.filter(
    (event) =>
      (past
        ? event.status === 'completed' || Date.parse(event.ends_at) <= now
        : event.status === 'published' && Date.parse(event.ends_at) > now) &&
      (!category || event.category === category) &&
      [event.title, event.category, event.venues?.name]
        .filter(Boolean)
        .join(' ')
        .toLocaleLowerCase(languageTags[language])
        .includes(keyword),
  );
  const cards = await publicEventCards(selected);
  if (showArchivedEvent) {
    cards.push({ ...misionesArchive, url: `/events/${misionesArchive.slug}` });
  }
  const ordered = cards.sort(
    (left, right) =>
      (past ? -1 : 1) * (Date.parse(left.starts_at) - Date.parse(right.starts_at)) ||
      left.id.localeCompare(right.id),
  );
  const monthYear = new Intl.DateTimeFormat(languageTags[language], {
    month: 'long',
    year: 'numeric',
    timeZone: eventTimeZone,
  });
  const byMonth = past
    ? Map.groupBy(ordered, (entry) => monthYear.format(new Date(entry.starts_at)))
    : new Map<string, PublicEventCard[]>();
  const archive = [...byMonth].map(([month, entries], index) => ({
    month,
    entries,
    id: `archive-month-${index}`,
  }));
  const next = past ? undefined : ordered[0];
  function href(newPast: boolean, newCategory?: string, newSearch = search) {
    const query = new URLSearchParams();
    if (newPast) query.set('view', 'past');
    if (newCategory) query.set('category', newCategory);
    if (newSearch) query.set('q', newSearch);
    return `/events${query.size ? `?${query}` : ''}`;
  }
  return (
    <PublicPageMotion className={`container page-content ${styles.page}`}>
      {ordered.length > 0 && (
        <JsonLd
          data={itemListEntities(
            language,
            '/events',
            t('Encuentros y eventos'),
            ordered.map((event) => ({
              name: event.title,
              url: new URL(languagePath(language, event.url), productionSiteUrl).href,
            })),
          )}
        />
      )}
      <header className={styles.header} data-public-enter>
        <h1>{t('Encuentros y eventos')}</h1>
        <p>{t('Talleres y encuentros de la comunidad tecnológica de Puerto Iguazú.')}</p>
      </header>
      <div className={styles.discovery} data-scroll-motion>
        <nav className={styles.views} aria-label={t('Filtrar eventos')}>
          <Link aria-current={!past ? 'page' : undefined} href={href(false, category)}>
            {t('Próximos encuentros')}
          </Link>
          <Link aria-current={past ? 'page' : undefined} href={href(true, category)}>
            {t('Encuentros anteriores')}
          </Link>
        </nav>
        {(all.length > 0 || (past && hasArchivedEvent) || search) && (
          <search>
            <form className={styles.search} action={languagePath(language, '/events')}>
              {past && <input type="hidden" name="view" value="past" />}
              {category && <input type="hidden" name="category" value={category} />}
              <label htmlFor="event-search" className="sr-only">
                {t('Buscar eventos')}
              </label>
              <input
                id="event-search"
                name="q"
                type="search"
                maxLength={100}
                defaultValue={search}
                placeholder={t('Buscar eventos')}
              />
              <Button variant="outline" type="submit">
                {t('Buscar')}
              </Button>
            </form>
          </search>
        )}
        {categories.length > 1 && (
          <nav className={styles.categories} aria-label={t('Categoría')}>
            <Link href={href(past)} aria-current={!category ? 'page' : undefined}>
              {t('Todos')}
            </Link>
            {categories.map((value) => (
              <Link
                key={value}
                aria-current={value === category ? 'page' : undefined}
                href={href(past, value)}
              >
                {value}
              </Link>
            ))}
          </nav>
        )}
      </div>
      {next && (
        <EventCardGrid
          cards={ordered}
          heading="h2"
          nextLabel={
            Date.parse(next.starts_at) <= now ? t('Encuentro en curso') : t('Próximo encuentro')
          }
        />
      )}
      {archive.length > 1 && (
        <nav className={styles.archiveMonths} aria-label={t('Meses del archivo')}>
          {archive.map(({ month, id }) => (
            <a href={`#${id}`} className="text-link" key={id}>
              {month}
            </a>
          ))}
        </nav>
      )}
      {archive.map(({ month, entries, id }) => (
        <section key={id} className={styles.archive} aria-labelledby={id}>
          <h2 id={id}>{month}</h2>
          <EventCardGrid cards={entries} />
        </section>
      ))}
      {!ordered.length && (
        <FeedbackState
          data-scroll-motion
          variant="empty"
          title={
            category || search
              ? t('No hay eventos para esta búsqueda.')
              : past
                ? t('Todavía no hay encuentros anteriores.')
                : t('Todavía no hay encuentros programados.')
          }
          description={
            category || search
              ? t('Podés elegir otro tema o cambiar la búsqueda.')
              : past
                ? t(
                    'Acá vas a encontrar los encuentros anteriores, sus recursos y lo que aprendimos juntos.',
                  )
                : t('Cuando se publique el próximo, lo vas a encontrar acá.')
          }
          action={
            <Button variant="outline" asChild>
              {search || category ? (
                <Link href={href(past, undefined, '')}>{t('Limpiar filtros')}</Link>
              ) : (
                <Link href={href(!past)}>
                  {past ? t('Ver próximos encuentros') : t('Encuentros anteriores')}
                </Link>
              )}
            </Button>
          }
        />
      )}
    </PublicPageMotion>
  );
}

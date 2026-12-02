import Image from 'next/image';
import { ArrowUpRight, CalendarDays, MapPin } from 'lucide-react';
import { languagePath, languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { itemListEntities, localizeMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';
import { productionSiteUrl } from '@/lib/env';
import Link from '@/components/localized-link';
import { PageIntro, EmptyState, EventCards } from '@/components/sections';
import { events } from '@/lib/data';
import { LumaCheckout } from './luma-checkout';

const lumaEvent = {
  id: 'evt-v09bwXaHcuJBYMm',
  title: 'De Misiones al mundo: Construyendo y escalando productos con AI y Blockchain',
  url: 'https://luma.com/9npmaat5',
  startsAt: '2026-12-03T19:00:00Z',
  endsAt: Date.parse('2026-12-03T20:00:00Z'),
  timeZone: 'America/Argentina/Cordoba',
};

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
  searchParams: Promise<{ view?: string; category?: string }>;
}) {
  const [{ t, language }, query, all] = await Promise.all([getI18n(), searchParams, events()]);
  const past = query.view === 'past';
  const now = Date.now();
  const lumaEventIsPast = lumaEvent.endsAt <= now;
  const showLumaEvent = !query.category && past === lumaEventIsPast;
  const categories = [...new Set(all.map((e) => e.category))];
  const selected = all.filter(
    (e) =>
      (past
        ? e.status === 'completed' || Date.parse(e.ends_at) <= now
        : e.status === 'published' && Date.parse(e.ends_at) > now) &&
      (!query.category || e.category === query.category),
  );
  return (
    <div className="container page-content">
      {selected.length ? (
        <JsonLd
          data={itemListEntities(
            language,
            '/events',
            t('Encuentros y eventos'),
            selected.map((event) => ({
              name: event.title,
              url: new URL(languagePath(language, `/events/${event.slug}`), productionSiteUrl).href,
            })),
          )}
        />
      ) : null}
      <PageIntro
        label={t('Nos encontramos para hacer')}
        title={t('Buenas conversaciones. Mejores conexiones.')}
      >
        <p>
          {t(
            'Talleres, meetups y sesiones de construcción. Un espacio para pasar de “tengo una idea” a “mirá lo que hicimos”.',
          )}
        </p>
      </PageIntro>
      <nav className="filter-bar" aria-label={t('Filtrar eventos')}>
        <Link
          className={`filter ${!past ? 'active' : ''}`}
          href={languagePath(language, '/events')}
        >
          {t('Próximos encuentros')}
        </Link>
        <Link
          className={`filter ${past ? 'active' : ''}`}
          href={languagePath(language, '/events?view=past')}
        >
          {t('Encuentros anteriores')}
        </Link>
        {categories.map((category) => (
          <Link
            className={`filter ${category === query.category ? 'active' : ''}`}
            key={category}
            href={`/events?view=${past ? 'past' : 'upcoming'}&category=${encodeURIComponent(category)}`}
          >
            {category}
          </Link>
        ))}
      </nav>
      {showLumaEvent ? (
        <article className="featured-event" aria-labelledby="luma-event-title">
          <div className="featured-event-art">
            <Image
              src="/events/de-misiones-al-mundo.png"
              alt="Misiones Tech Week · Igua.dev"
              fill
              sizes="(max-width: 720px) 100vw, 40vw"
            />
          </div>
          <div className="featured-event-content">
            <h2 id="luma-event-title" lang="es-AR">
              {lumaEvent.title}
            </h2>
            <ul className="featured-event-details">
              <li>
                <CalendarDays size={18} aria-hidden="true" />
                <time dateTime={lumaEvent.startsAt}>
                  {new Intl.DateTimeFormat(languageTags[language], {
                    dateStyle: 'long',
                    timeStyle: 'short',
                    timeZone: lumaEvent.timeZone,
                    hourCycle: language === 'en' ? undefined : 'h23',
                  }).formatRange(new Date(lumaEvent.startsAt), new Date(lumaEvent.endsAt))}
                </time>
              </li>
              <li>
                <MapPin size={18} aria-hidden="true" />
                <span>Silicon Misiones, Posadas</span>
              </li>
            </ul>
            {past ? (
              <a href={lumaEvent.url} className="text-link">
                {t('Ver evento en Luma')}
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            ) : (
              <LumaCheckout eventId={lumaEvent.id} href={lumaEvent.url}>
                {t('Inscribite al evento')}
              </LumaCheckout>
            )}
          </div>
        </article>
      ) : null}
      {selected.length ? (
        <EventCards events={selected} />
      ) : showLumaEvent ? null : past ? (
        <div className="info-panel">
          <h2>{t('La historia está por empezar.')}</h2>
          <p>
            {t(
              'Acá vas a encontrar los encuentros anteriores, sus recursos y lo que aprendimos juntos.',
            )}
          </p>
          <Link href={languagePath(language, '/events')} className="text-link">
            {t('Ver próximos encuentros')}
          </Link>
        </div>
      ) : (
        <EmptyState />
      )}
    </div>
  );
}

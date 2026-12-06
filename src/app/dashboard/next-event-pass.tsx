import { ArrowUpRight, CalendarCheck, CalendarDays, Clock3, MapPin, Video } from 'lucide-react';
import Link from '@/components/localized-link';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FeedbackState } from '@/components/ui/feedback-state';
import type { NextRegisteredEvent } from '@/features/events/next-registered-event';
import { languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { eventDate } from '@/lib/utils';
import overviewStyles from './campus-overview.module.css';
import styles from './next-event-pass.module.css';

export async function NextEventPass({
  event,
}: {
  event: NextRegisteredEvent | 'unavailable' | null;
}) {
  if (!event) return null;

  const { t, language } = await getI18n();
  const heading = (
    <h2 id="campus-next-event" className={overviewStyles.sectionHeading}>
      {t('Mi próximo evento')}
    </h2>
  );

  if (event === 'unavailable') {
    return (
      <section aria-labelledby="campus-next-event">
        {heading}
        <FeedbackState
          variant="error"
          title={t('No pudimos cargar tus inscripciones.')}
          description={t('Revisá tu conexión e intentá de nuevo en un momento.')}
          action={
            <Button variant="outline" asChild>
              <Link href="/dashboard/events">{t('Mis inscripciones')}</Link>
            </Button>
          }
        />
      </section>
    );
  }

  const confirmed = event.registrationStatus === 'confirmed';
  const RegistrationIcon = confirmed ? CalendarCheck : Clock3;
  const online = event.modality === 'online';
  const LocationIcon = online ? Video : MapPin;
  const location = online ? t('Online') : (event.venue ?? t('Lugar a confirmar'));

  return (
    <section aria-labelledby="campus-next-event">
      {heading}
      <article className={styles.pass} aria-labelledby="next-event-title">
        <header className={styles.details}>
          <h3 id="next-event-title" className={styles.title}>
            {event.title}
          </h3>
          <ul className={styles.metadata} role="list">
            <li>
              <CalendarDays size={17} aria-hidden="true" />
              <time dateTime={event.starts_at}>
                {eventDate(event.starts_at, event.time_zone, languageTags[language])}
              </time>
            </li>
            <li>
              <LocationIcon size={17} aria-hidden="true" />
              <span>
                {location}
                {event.modality === 'hybrid' && <> · {t('Híbrido')}</>}
              </span>
            </li>
          </ul>
        </header>
        <footer className={styles.stub}>
          <StatusBadge tone={confirmed ? 'success' : 'warning'}>
            <RegistrationIcon aria-hidden="true" />
            <span className="sr-only">{t('Inscripción')} </span>
            {confirmed ? t('Confirmada') : t('Lista de espera')}
          </StatusBadge>
          <Button variant={confirmed ? 'default' : 'outline'} asChild>
            <Link
              href={`/events/${event.slug}`}
              aria-labelledby="next-event-action next-event-title"
            >
              <span id="next-event-action">{t('Ver encuentro')}</span>
              <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
            </Link>
          </Button>
        </footer>
      </article>
    </section>
  );
}

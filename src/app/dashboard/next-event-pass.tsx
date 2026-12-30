import { ArrowUpRight, CalendarCheck, CalendarDays, Clock3, MapPin, Video } from 'lucide-react';
import { CalendarDownload } from '@/components/calendar-download';
import Link from '@/components/localized-link';
import { Button } from '@/components/ui/button';
import { siteUrl } from '@/lib/env';
import { languagePath, languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { eventDate } from '@/lib/utils';
import type { FeaturedEvent } from './overview';
import overview from './campus-overview.module.css';
import styles from './next-event-pass.module.css';

export async function NextEventPass({ event, now }: { event: FeaturedEvent; now: number }) {
  const { t, language } = await getI18n();
  const confirmed = event.registrationStatus === 'confirmed';
  const waiting = event.registrationStatus === 'waitlisted';
  const StatusIcon = confirmed ? CalendarCheck : waiting ? Clock3 : CalendarDays;
  const online = event.modality === 'online';
  const LocationIcon = online ? Video : MapPin;
  const location = online ? t('Online') : event.venue;
  const href = `/events/${event.slug}`;
  const started = Date.parse(event.starts_at) <= now;

  return (
    <div className={overview.featureCopy}>
      <span className={overview.featureLabel} data-waiting={waiting || undefined}>
        <StatusIcon size={18} aria-hidden="true" />
        {confirmed
          ? t('Inscripción confirmada')
          : waiting
            ? t('Lista de espera')
            : t('Próximo encuentro')}
      </span>
      <h2 id="next-event-title">{event.title}</h2>
      <div className={styles.metadata}>
        <time dateTime={event.starts_at}>
          <Clock3 size={16} aria-hidden="true" />
          {started && <strong>{t('En curso')}</strong>}
          {eventDate(event.starts_at, event.time_zone, languageTags[language])}
        </time>
        <span>
          <LocationIcon size={16} aria-hidden="true" />
          {event.modality === 'hybrid'
            ? [location, t('Híbrido')].filter(Boolean).join(' · ')
            : (location ?? t('Lugar a confirmar'))}
        </span>
      </div>
      <div className={overview.actions}>
        <Button asChild>
          <Link
            href={event.registrationStatus ? `${href}#inscripcion-evento` : href}
            aria-labelledby="next-event-action next-event-title"
          >
            <span id="next-event-action">
              {event.registrationStatus ? t('Ver inscripción') : t('Ver encuentro')}
            </span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </Button>
        {confirmed && !started && (
          <CalendarDownload
            title={event.title}
            eventUrl={new URL(languagePath(language, href), siteUrl).href}
            startsAt={event.starts_at}
            endsAt={event.ends_at}
            location={location ?? undefined}
          />
        )}
      </div>
    </div>
  );
}

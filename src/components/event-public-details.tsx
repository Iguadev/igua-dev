import { ChevronDown, ExternalLink, MapPin, UserRound } from 'lucide-react';
import { Symbol } from '@/components/brand';
import { Card, CardContent } from '@/components/ui/card';
import type { Event } from '@/lib/data';
import { languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { cn } from '@/lib/utils';
import styles from './public-event-content.module.css';

export async function EventVenue({ event }: { event: Pick<Event, 'modality' | 'venues'> }) {
  const { t } = await getI18n();
  if (event.modality === 'online') return <>{t('Online')}</>;
  return (
    <>
      {event.modality === 'hybrid' && <span className="block">{t('Híbrido')}</span>}
      {event.venues?.name || t('Lugar a confirmar')}
      {event.venues && (
        <details className={styles.directions}>
          <summary>
            <MapPin size={16} aria-hidden="true" />
            {t('Cómo llegar')}
            <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <address>{event.venues.address}</address>
          {event.venues.map_url && (
            <a
              href={event.venues.map_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link"
            >
              {t('Ver mapa')}
              <ExternalLink size={15} aria-hidden="true" />
            </a>
          )}
        </details>
      )}
    </>
  );
}

export async function EventOrganizers({
  organizers,
  compact = false,
}: {
  organizers: readonly { kind: string; display_name: string }[];
  compact?: boolean;
}) {
  const { t } = await getI18n();
  if (!organizers.length) return null;
  return (
    <section
      className={cn(styles.section, compact && styles.compactPeople)}
      aria-labelledby="event-organizers"
    >
      <h2 id="event-organizers">{t('Organizadores')}</h2>
      <ul className={cn(styles.organizers, compact && styles.organizersCompact)} role="list">
        {organizers.map(({ kind, display_name }, index) => {
          const organizer = (
            <>
              <span className={styles.avatar} aria-hidden="true">
                {kind === 'igua' ? (
                  <Symbol className={styles.organizerMark} />
                ) : (
                  display_name
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((word) => Array.from(word)[0])
                    .join('')
                    .toUpperCase()
                )}
              </span>
              <span>{display_name}</span>
            </>
          );
          return (
            <li
              key={`${index}-${display_name}`}
              className={compact ? styles.organizerRow : undefined}
            >
              {compact ? (
                organizer
              ) : (
                <Card className="py-0">
                  <CardContent className={styles.organizer}>{organizer}</CardContent>
                </Card>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export async function EventAttendees({ count }: { count: number }) {
  const { language, t } = await getI18n();
  const total = new Intl.NumberFormat(languageTags[language]).format(count);
  const avatarCount = Math.min(count, 5);

  return (
    <section
      className={cn(styles.section, styles.compactPeople)}
      aria-labelledby="event-attendees-title"
    >
      <h2 id="event-attendees-title">{t('Asistirán')}</h2>
      <div className={styles.attendeeSummary}>
        {avatarCount > 0 && (
          <span
            className={styles.attendeeAvatars}
            data-slot="event-attendee-avatars"
            aria-hidden="true"
          >
            {Array.from({ length: avatarCount }, (_, index) => (
              <span key={index} className={styles.attendeeAvatar}>
                <UserRound size={13} strokeWidth={1.75} aria-hidden="true" />
              </span>
            ))}
          </span>
        )}
        <p className={styles.attendeeTotal}>
          <strong>{total}</strong>{' '}
          {count === 1 ? t('persona confirmada') : t('personas confirmadas')}
        </p>
      </div>
    </section>
  );
}

import Image from 'next/image';
import { ArrowUpRight, CalendarDays, MapPin, Video } from 'lucide-react';
import type { PublicEventCard } from '@/features/events/public-cards';
import { languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import Link from './localized-link';
import { Wordmark } from './brand';
import { Skeleton } from './ui/skeleton';
import styles from './event-card-grid.module.css';

export async function EventCardGrid({
  cards,
  heading: Heading = 'h3',
  nextLabel,
  showRegistration = false,
}: {
  cards: readonly PublicEventCard[];
  heading?: 'h2' | 'h3';
  nextLabel?: string;
  showRegistration?: boolean;
}) {
  const { t, language } = await getI18n();

  return (
    <div className={styles.grid} data-event-grid>
      {cards.map((event, index) => {
        const featured = index === 0 && Boolean(nextLabel);
        const status = event.cancelled
          ? t('Cancelado')
          : featured
            ? nextLabel
            : showRegistration
              ? t(event.registrationOpen ? 'Inscripciones abiertas' : 'Inscripciones cerradas')
              : undefined;
        const date = new Intl.DateTimeFormat(languageTags[language], {
          dateStyle: 'medium',
          timeStyle: 'short',
          timeZone: event.time_zone,
        }).format(new Date(event.starts_at));
        const PlaceIcon = event.online ? Video : MapPin;
        const titleId = `event-${event.id}-title`;
        const factsId = `event-${event.id}-facts`;

        return (
          <article
            className={styles.card}
            data-featured={featured || undefined}
            data-scroll-motion="card"
            key={event.id}
          >
            <Link
              className={styles.action}
              href={event.url}
              aria-labelledby={titleId}
              aria-describedby={factsId}
            >
              <div className={styles.media}>
                {event.cover ? (
                  <Image
                    src={event.cover}
                    alt=""
                    fill
                    preload={featured}
                    sizes="(max-width: 35.99rem) 100vw, (max-width: 57.99rem) 50vw, (max-width: 80rem) 33vw, 24rem"
                    unoptimized={event.cover.startsWith('http')}
                  />
                ) : (
                  <div className={styles.brand} aria-hidden="true">
                    <Wordmark />
                    <span>{t('Eventos')}</span>
                  </div>
                )}
              </div>
              <div className={styles.content}>
                {(status || event.category) && (
                  <p className={styles.metadata}>
                    {status && <span className={event.cancelled ? undefined : styles.status}>{status}</span>}
                    {status && event.category && <span aria-hidden="true">·</span>}
                    {event.category && <span className={styles.category}>{event.category}</span>}
                  </p>
                )}
                <div className={styles.titleRow}>
                  <Heading id={titleId} className={styles.title} title={event.title}>
                    {event.title}
                  </Heading>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </div>
                <ul id={factsId} className={styles.facts} role="list">
                  <li>
                    <CalendarDays size={15} aria-hidden="true" />
                    <time dateTime={event.starts_at}>{date}</time>
                  </li>
                  <li>
                    <PlaceIcon size={15} aria-hidden="true" />
                    <span title={event.venue}>{event.venue}</span>
                  </li>
                </ul>
              </div>
            </Link>
          </article>
        );
      })}
    </div>
  );
}

export function EventCardGridSkeleton({ label }: { label: string }) {
  return (
    <div className={`${styles.grid} ${styles.loading}`} role="status" aria-label={label}>
      {[0, 1, 2].map((index) => (
        <Skeleton key={index} className={styles.card} aria-hidden="true" />
      ))}
    </div>
  );
}

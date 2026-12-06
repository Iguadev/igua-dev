import { ChevronDown, ExternalLink, MapPin, UsersRound } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import type { Event } from '@/lib/data';
import { getI18n } from '@/lib/i18n/server';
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
}: {
  organizers: readonly { display_name: string }[];
}) {
  const { t } = await getI18n();
  if (!organizers.length) return null;
  return (
    <section className={styles.section} aria-labelledby="event-organizers">
      <h2 id="event-organizers">{t('Organizadores')}</h2>
      <ul className={styles.organizers} role="list">
        {organizers.map(({ display_name }, index) => (
          <li key={`${index}-${display_name}`}>
            <Card className="py-0">
              <CardContent className={styles.organizer}>
                <span className={styles.avatar} aria-hidden="true">
                  {display_name === 'IGUA.DEV' ? (
                    <UsersRound size={19} />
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
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}

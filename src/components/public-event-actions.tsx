import { CalendarPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { eventCalendar } from '@/features/events/calendar';
import { getI18n } from '@/lib/i18n/server';
import { ShareEventButton } from './share-event-button';
import styles from './public-event-actions.module.css';

export async function PublicEventActions({
  title,
  eventUrl,
  startsAt,
  endsAt,
  location,
  showCalendar = true,
}: Parameters<typeof eventCalendar>[0] & { showCalendar?: boolean }) {
  const { t } = await getI18n();
  const calendar = showCalendar
    ? eventCalendar({ title, eventUrl, startsAt, endsAt, location })
    : null;

  return (
    <div className={styles.actions}>
      {calendar && (
        <Button variant="outline" asChild>
          <a
            download={calendar.filename}
            href={`data:text/calendar;charset=utf-8,${encodeURIComponent(calendar.content)}`}
          >
            <CalendarPlus size={17} aria-hidden="true" />
            {t('Agregar al calendario')}
          </a>
        </Button>
      )}
      <ShareEventButton
        title={title}
        eventUrl={eventUrl}
        label={t('Invitar a un amigo')}
        copied={t('Enlace copiado')}
        fallback={t('Copiá este enlace para compartirlo.')}
        fieldLabel={t('Enlace del evento')}
      />
    </div>
  );
}

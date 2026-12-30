import { getI18n } from '@/lib/i18n/server';
import { CalendarDownload } from './calendar-download';
import { ShareEventButton } from './share-event-button';
import styles from './public-event-actions.module.css';

export async function PublicEventActions({
  showCalendar = true,
  ...event
}: Parameters<typeof CalendarDownload>[0] & { showCalendar?: boolean }) {
  const { t } = await getI18n();
  return (
    <div className={styles.actions}>
      {showCalendar && <CalendarDownload {...event} />}
      <ShareEventButton
        title={event.title}
        eventUrl={event.eventUrl}
        label={t('Invitar a un amigo')}
        copied={t('Enlace copiado')}
        fallback={t('Copiá este enlace para compartirlo.')}
        fieldLabel={t('Enlace del evento')}
      />
    </div>
  );
}

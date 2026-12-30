import { CalendarPlus } from 'lucide-react';
import { eventCalendar } from '@/features/events/calendar';
import { getI18n } from '@/lib/i18n/server';
import { Button } from './ui/button';

export async function CalendarDownload(props: Parameters<typeof eventCalendar>[0]) {
  const { t } = await getI18n();
  const calendar = eventCalendar(props);
  if (!calendar) return null;

  return (
    <Button variant="outline" asChild>
      <a
        download={calendar.filename}
        href={`data:text/calendar;charset=utf-8,${encodeURIComponent(calendar.content)}`}
      >
        <CalendarPlus size={17} aria-hidden="true" />
        {t('Agregar al calendario')}
      </a>
    </Button>
  );
}

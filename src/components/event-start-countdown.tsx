'use client';

import { useEffect, useState } from 'react';
import { useI18n } from '@/components/i18n/provider';
import { languageTags } from '@/lib/i18n/routing';

const minute = 60_000;
const maximumTimeout = 2_147_483_647;

function remainingTime(milliseconds: number, locale: string) {
  const totalMinutes = Math.ceil(milliseconds / minute);
  const days = Math.floor(totalMinutes / 1_440);
  const hours = Math.floor((totalMinutes % 1_440) / 60);
  const minutes = totalMinutes % 60;
  const units = [
    ['day', days],
    ['hour', hours],
    ['minute', minutes],
  ] as const;

  const labels = units
    .filter(([, value]) => value > 0)
    .map(([unit, value]) =>
      new Intl.NumberFormat(locale, {
        style: 'unit',
        unit,
        unitDisplay: unit === 'day' ? 'long' : 'short',
      }).format(value),
    );
  return new Intl.ListFormat(locale, { style: 'short', type: 'unit' }).format(labels);
}

export function EventStartCountdown({
  startsAt,
  endsAt,
  serverNow,
}: {
  startsAt: string;
  endsAt: string;
  serverNow: number;
}) {
  const { language, t } = useI18n();
  const [now, setNow] = useState(serverNow);
  const start = Date.parse(startsAt);
  const end = Date.parse(endsAt);
  const validSchedule = Number.isFinite(start) && Number.isFinite(end) && start < end;

  useEffect(() => {
    if (!validSchedule) return;
    let timer: number | undefined;

    function refreshClock() {
      window.clearTimeout(timer);
      if (document.hidden) return;

      const current = Date.now();
      setNow(current);
      if (current >= end) {
        document.removeEventListener('visibilitychange', refreshClock);
        return;
      }
      const untilStart = start - current;
      const nextChange = untilStart > 0 ? untilStart % minute || minute : end - current;
      timer = window.setTimeout(refreshClock, Math.min(nextChange, maximumTimeout));
    }

    document.addEventListener('visibilitychange', refreshClock);
    refreshClock();
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', refreshClock);
    };
  }, [start, end, validSchedule]);

  if (!validSchedule) return null;
  const upcoming = now < start;
  const label = upcoming ? t('Empieza en') : now < end ? t('En curso') : t('Finalizado');
  return (
    <p
      role="timer"
      aria-live="off"
      data-slot="event-start-countdown"
      className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm"
    >
      <span className="text-muted-foreground">{label}</span>
      {upcoming && (
        <span className="font-medium tabular-nums">
          {remainingTime(start - now, languageTags[language])}
        </span>
      )}
    </p>
  );
}

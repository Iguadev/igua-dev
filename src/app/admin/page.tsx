import { Suspense } from 'react';
import { notFound, redirect } from 'next/navigation';
import { Plus } from 'lucide-react';
import Link from '@/components/localized-link';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { adminAccess } from '@/features/admin/event-access';
import { requireMember } from '@/features/auth/guards';
import { publicPageViewsConfigured } from '@/lib/env';
import { getI18n } from '@/lib/i18n/server';
import { languagePath, languageTags } from '@/lib/i18n/routing';
import { eventTimeZone } from '@/lib/utils';
import { Agenda } from './agenda';
import { periods, readComparison, readDashboardMetrics } from './metrics';
import styles from './overview.module.css';

type Access = NonNullable<Awaited<ReturnType<typeof adminAccess>>>;
type Metrics = Awaited<ReturnType<typeof readDashboardMetrics>>;

export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ period?: string | string[] }>;
}) {
  const [access, { t, language }, query] = await Promise.all([
    adminAccess(),
    getI18n(),
    searchParams,
    requireMember(),
  ]);
  if (!access) notFound();
  if (!access.globalStaff) redirect(languagePath(language, '/admin/events'));

  const period = periods.find((value) => value === query.period) ?? '30';
  const now = Date.now();
  const date = new Intl.DateTimeFormat(languageTags[language], {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: eventTimeZone,
  });
  const fallback = (
    <div role="status">
      <span className="sr-only">{t('Cargando…')}</span>
      <Skeleton className="h-52 rounded-panel" />
    </div>
  );

  return (
    <div className={styles.dashboard}>
      <header className={styles.header}>
        <div>
          <h1>{t('Resumen')}</h1>
          <p>
            {date.format(now)} <span>{t('Horario de Iguazú (UTC−3)')}</span>
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/events/new">
            <Plus size={18} aria-hidden />
            {t('Crear evento')}
          </Link>
        </Button>
      </header>
      <Suspense fallback={fallback}>
        <Agenda access={access} now={now} />
      </Suspense>
      <Suspense fallback={fallback}>
        <Activity access={access} period={period} />
      </Suspense>
    </div>
  );
}

async function Activity({ access, period }: { access: Access; period: string }) {
  const [{ t, language }, metrics, comparison] = await Promise.all([
    getI18n(),
    readDashboardMetrics(access).catch(() => null),
    readComparison(access, Number(period)).catch(() => undefined),
  ]);
  const locale = languageTags[language];
  const number = new Intl.NumberFormat(locale);
  const signed = new Intl.NumberFormat(locale, { signDisplay: 'exceptZero' });
  const shortDate = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const range = (start: string, end: string) =>
    shortDate.formatRange(new Date(start), new Date(end));
  const { events, accounts, accountTotal, pageViews, legacySchema } = metrics ?? {};
  const unavailable = (
    <p role="status" className={styles.muted}>
      {t('No pudimos cargar estos datos. Recargá la página para volver a intentarlo.')}
    </p>
  );
  return (
    <>
      <div className={styles.split}>
        <section className={styles.panel} aria-labelledby="period-title" id="periodos">
          <div className={styles.sectionHead}>
            <h2 id="period-title">{t('Comparar períodos')}</h2>
            <nav className={styles.periods} aria-label={t('Duración del período')}>
              {periods.map((value) => (
                <Link
                  key={value}
                  href={{ pathname: '/admin', query: { period: value } }}
                  scroll={false}
                  aria-current={period === value ? 'true' : undefined}
                >
                  {t('{count} días').replace('{count}', number.format(Number(value)))}
                </Link>
              ))}
            </nav>
          </div>
          {comparison ? (
            <>
              <div className={styles.ranges}>
                <span>
                  {t('Período actual')}
                  <b>{range(comparison.currentStart, comparison.currentEnd)}</b>
                </span>
                <span>
                  {t('Período anterior')}
                  <b>{range(comparison.previousStart, comparison.previousEnd)}</b>
                </span>
              </div>
              <table className={styles.comparison} aria-labelledby="period-title">
                <thead>
                  <tr>
                    <th scope="col">{t('Métrica')}</th>
                    <th scope="col">{t('Actual')}</th>
                    <th scope="col">{t('Anterior')}</th>
                    <th scope="col">{t('Cambio')}</th>
                  </tr>
                </thead>
                <tbody>
                  {(
                    [
                      [t('Cuentas nuevas'), comparison.accounts],
                      [t('Visitas al sitio'), comparison.pageViews],
                      [t('Inscripciones confirmadas'), comparison.registrations],
                      [t('Asistencias registradas'), comparison.attendance],
                    ] as const
                  ).map(([label, values]) => {
                    if (!values) return null;
                    const [current, previous] = values;
                    const delta = current === null || previous === null ? null : current - previous;
                    return (
                      <tr key={label}>
                        <th scope="row">{label}</th>
                        <td>{current === null ? '—' : number.format(current)}</td>
                        <td>{previous === null ? '—' : number.format(previous)}</td>
                        <td data-trend={delta ? (delta > 0 ? 'up' : 'down') : undefined}>
                          {delta === null ? '—' : signed.format(delta)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {comparison.pageViews?.includes(null) && (
                <p className={styles.muted}>
                  {t('Las visitas todavía no tienen datos completos para ambos períodos.')}
                </p>
              )}
            </>
          ) : comparison === null ? (
            <p className={styles.muted}>{t('Fuente pendiente')}</p>
          ) : (
            unavailable
          )}
        </section>

        {accountTotal != null && (
          <section className={styles.panel} aria-labelledby="community-title">
            <div className={styles.sectionHead}>
              <h2 id="community-title">{t('Comunidad')}</h2>
              <Link href="/admin/members">
                {t('Usuarios')}
                <span aria-hidden>↗</span>
              </Link>
            </div>
            <div className={styles.community}>
              <div>
                <strong>{number.format(accountTotal)}</strong>
                {t('Cuentas registradas')}
              </div>
              {accounts && (
                <div>
                  <strong>{number.format(accounts.current)}</strong>
                  {t('Altas este mes')}
                </div>
              )}
            </div>
            {accounts && (
              <figure className={styles.figure}>
                <figcaption>
                  {t('Altas por mes')}
                  <span className="sr-only">
                    {t('Últimos seis meses, incluido el mes en curso.')}
                  </span>
                </figcaption>
                <MonthlyChart months={accounts.months} locale={locale} />
              </figure>
            )}
            <div className={styles.source}>
              <div>
                <span>{t('Visitas este mes')}</span>
                {pageViews?.firstRecordedOn && (
                  <small>
                    {t('Datos desde el {date}').replace(
                      '{date}',
                      shortDate.format(new Date(pageViews.firstRecordedOn)),
                    )}
                  </small>
                )}
              </div>
              <strong>
                {pageViews?.firstRecordedOn
                  ? number.format(pageViews.current)
                  : pageViews && publicPageViewsConfigured()
                    ? t('Esperando primeras visitas')
                    : t('Fuente pendiente')}
              </strong>
            </div>
            <div className={styles.source}>
              <span>{t('Inscripciones a cursos')}</span>
              <span>{t('Fuente pendiente')}</span>
            </div>
          </section>
        )}
      </div>
      {!metrics && unavailable}
      {legacySchema && (
        <p role="status" className={styles.muted}>
          {t(
            'La base de datos todavía muestra las métricas básicas. Las secciones nuevas se habilitan con la actualización.',
          )}
        </p>
      )}
      {events && (
        <section className={styles.events} aria-labelledby="event-metrics">
          <h2 id="event-metrics">{t('Eventos')}</h2>
          <dl className={styles.totals}>
            <div>
              <dt>{t('Próximos eventos')}</dt>
              <dd>{number.format(events.upcoming)}</dd>
            </div>
            <div>
              <dt>{t('Inscripciones confirmadas')}</dt>
              <dd>{number.format(events.confirmed)}</dd>
            </div>
            <div>
              <dt>{t('Asistencias registradas')}</dt>
              <dd>{number.format(events.attended)}</dd>
            </div>
          </dl>
          {!legacySchema && (
            <>
              <p className={styles.muted}>
                {t('Rankings de eventos realizados en los últimos seis meses.')}
              </p>
              <div className={styles.rankings}>
                <Ranking
                  title={t('Eventos con más inscripciones')}
                  items={events.byConfirmed}
                  number={number}
                  empty={t('Todavía no hay inscripciones confirmadas en este período.')}
                />
                <Ranking
                  title={t('Eventos con más asistencia')}
                  items={events.byAttendance}
                  number={number}
                  empty={t('Todavía no hay asistencias registradas en este período.')}
                />
              </div>
            </>
          )}
        </section>
      )}
    </>
  );
}

function MonthlyChart({
  months,
  locale,
}: {
  months: NonNullable<Metrics['accounts']>['months'];
  locale: string;
}) {
  const number = new Intl.NumberFormat(locale);
  const monthFormat = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' });
  const max = Math.max(1, ...months.map(({ count }) => count));
  return (
    <ol className={styles.chart}>
      {months.map(({ month, count }) => (
        <li key={month}>
          <strong>{number.format(count)}</strong>
          <span aria-hidden>
            <span style={{ height: `${(count / max) * 100}%` }} />
          </span>
          <time dateTime={month.slice(0, 7)}>{monthFormat.format(new Date(month))}</time>
        </li>
      ))}
    </ol>
  );
}

function Ranking({
  title,
  items,
  number,
  empty,
}: {
  title: string;
  items: Metrics['events']['byConfirmed'];
  number: Intl.NumberFormat;
  empty: string;
}) {
  return (
    <section>
      <h3>{title}</h3>
      {items.length ? (
        <ol>
          {items.map(({ id, title, count }) => (
            <li key={id}>
              <Link href={`/admin/events/${id}/attendees`}>
                <span>{title}</span>
                <strong>{number.format(count)}</strong>
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <p className={styles.muted}>{empty}</p>
      )}
    </section>
  );
}

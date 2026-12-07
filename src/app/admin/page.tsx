import { notFound, redirect } from 'next/navigation';
import {
  Activity,
  CalendarDays,
  ClipboardCheck,
  Eye,
  GraduationCap,
  UserPlus,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { z } from 'zod';
import Link from '@/components/localized-link';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { adminAccess } from '@/features/admin/event-access';
import { requireMember } from '@/features/auth/guards';
import { publicPageViewsConfigured } from '@/lib/env';
import { getI18n } from '@/lib/i18n/server';
import { languagePath, languageTags } from '@/lib/i18n/routing';
import styles from './admin.module.css';

const rankedEvent = z.object({ id: z.uuid(), title: z.string(), count: z.number() });
const dashboardMetrics = z.object({
  accounts: z
    .object({
      total: z.number(),
      current: z.number(),
      previous: z.number(),
      months: z.array(z.object({ month: z.iso.date(), count: z.number() })),
    })
    .nullable(),
  pageViews: z.object({ current: z.number(), firstRecordedOn: z.iso.date().nullable() }).nullable(),
  events: z.object({
    upcoming: z.number(),
    confirmed: z.number(),
    attended: z.number(),
    byConfirmed: z.array(rankedEvent),
    byAttendance: z.array(rankedEvent),
  }),
});

const periods = ['7', '30', '90'] as const;
const periodCount = z.number().int().nonnegative().nullable();
const comparisonPair = z.tuple([periodCount, periodCount]);
const periodComparison = z.object({
  currentStart: z.iso.date(),
  currentEnd: z.iso.date(),
  previousStart: z.iso.date(),
  previousEnd: z.iso.date(),
  accounts: comparisonPair.nullable(),
  pageViews: comparisonPair.nullable(),
  registrations: comparisonPair,
  attendance: comparisonPair,
});

async function readComparison(
  access: NonNullable<Awaited<ReturnType<typeof adminAccess>>>,
  days: number,
) {
  const result = await access.client.rpc('admin_period_comparison', { p_days: days });
  if (result.error?.code === 'PGRST202') return null;
  const parsed = periodComparison.safeParse(result.data);
  if (result.error || !parsed.success) throw new Error('Could not load period comparison');
  return parsed.data;
}

async function readDashboardMetrics(access: NonNullable<Awaited<ReturnType<typeof adminAccess>>>) {
  const { client, fullAdmin } = access;
  const result = await client.rpc('admin_dashboard_metrics');
  if (result.error?.code !== 'PGRST202') {
    const parsed = dashboardMetrics.safeParse(result.data);
    if (result.error || !parsed.success) throw new Error('Could not load admin dashboard metrics');
    return {
      ...parsed.data,
      accountTotal: parsed.data.accounts?.total ?? null,
      legacySchema: false,
    };
  }

  const [upcoming, confirmed, attended, accounts] = await Promise.all([
    client
      .from('events')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'published')
      .gte('starts_at', new Date().toISOString()),
    client
      .from('event_registrations')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'confirmed'),
    client
      .from('event_registrations')
      .select('id', { count: 'exact', head: true })
      .not('attended_at', 'is', null),
    fullAdmin ? client.from('profiles').select('id', { count: 'exact', head: true }) : null,
  ]);
  if (
    upcoming.error ||
    upcoming.count === null ||
    confirmed.error ||
    confirmed.count === null ||
    attended.error ||
    attended.count === null ||
    (accounts && (accounts.error || accounts.count === null))
  )
    throw new Error('Could not load basic admin dashboard metrics');

  return {
    accounts: null,
    pageViews: null,
    events: {
      upcoming: upcoming.count,
      confirmed: confirmed.count,
      attended: attended.count,
      byConfirmed: [],
      byAttendance: [],
    },
    accountTotal: accounts?.count ?? null,
    legacySchema: true,
  };
}

function Metric({
  icon: Icon,
  label,
  children,
  hint,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <Card className="gap-3">
      <CardHeader>
        <CardTitle className={styles.metricLabel}>
          <Icon aria-hidden="true" size={17} strokeWidth={1.75} />
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className={styles.metricValue}>{children}</div>
        {hint && <span className={styles.metricHint}>{hint}</span>}
      </CardContent>
    </Card>
  );
}

function Ranking({
  title,
  items,
  number,
  empty,
}: {
  title: string;
  items: z.infer<typeof rankedEvent>[];
  number: Intl.NumberFormat;
  empty: string;
}) {
  return (
    <Card className="gap-2">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length ? (
          <ol className={styles.ranking}>
            {items.map(({ id, title: eventTitle, count }) => (
              <li key={id}>
                <Link href={`/admin/events/${id}/edit`}>
                  <span>{eventTitle}</span>
                  <strong>{number.format(count)}</strong>
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <p className={styles.muted}>{empty}</p>
        )}
      </CardContent>
    </Card>
  );
}

export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ period?: string | string[] }>;
}) {
  await requireMember();
  const [access, { t, language }, query] = await Promise.all([
    adminAccess(),
    getI18n(),
    searchParams,
  ]);
  if (!access) notFound();
  if (!access.globalStaff) redirect(languagePath(language, '/admin/events'));

  const period = periods.find((value) => value === query.period) ?? '30';
  const [{ accounts, pageViews, events, accountTotal, legacySchema }, comparison] =
    await Promise.all([readDashboardMetrics(access), readComparison(access, Number(period))]);

  const locale = languageTags[language];
  const number = new Intl.NumberFormat(locale);
  const monthFormat = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' });
  const longDate = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' });
  const trackingConfigured = publicPageViewsConfigured();
  const signedNumber = new Intl.NumberFormat(locale, { signDisplay: 'exceptZero' });
  const maxCount = Math.max(1, ...(accounts?.months.map(({ count }) => count) ?? []));

  return (
    <div className={styles.dashboard}>
      <header>
        <h1>{t('Resumen')}</h1>
        <p className={styles.muted}>{t('Actividad de IGUA.DEV en horario de Iguazú.')}</p>
      </header>

      {legacySchema && (
        <p role="status" className={styles.muted}>
          {t(
            'La base de datos todavía muestra las métricas básicas. Las secciones nuevas se habilitan con la actualización.',
          )}
        </p>
      )}

      <Card id="periodos">
        <CardHeader className="gap-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="grid gap-1">
              <CardTitle>{t('Comparar períodos')}</CardTitle>
              <CardDescription>{t('Dos períodos de igual duración, hasta ayer.')}</CardDescription>
            </div>
            <nav className="filter-bar" aria-label={t('Duración del período')}>
              {periods.map((value) => (
                <Link
                  key={value}
                  href={{ pathname: '/admin', query: { period: value }, hash: 'periodos' }}
                  aria-current={value === period ? 'true' : undefined}
                  className={`filter${value === period ? ' active' : ''}`}
                >
                  {t('{count} días').replace('{count}', number.format(Number(value)))}
                </Link>
              ))}
            </nav>
          </div>
        </CardHeader>
        <CardContent className="grid gap-3">
          {comparison ? (
            <>
              <div
                className="data-table-wrap"
                tabIndex={0}
                role="region"
                aria-label={t('Comparar períodos')}
              >
                <table className={`data-table ${styles.comparisonTable}`}>
                  <thead>
                    <tr>
                      <th scope="col">{t('Métrica')}</th>
                      <th scope="col">
                        {t('Período actual')}
                        <span className={styles.periodDates}>
                          {longDate.formatRange(
                            new Date(comparison.currentStart),
                            new Date(comparison.currentEnd),
                          )}
                        </span>
                      </th>
                      <th scope="col">
                        {t('Período anterior')}
                        <span className={styles.periodDates}>
                          {longDate.formatRange(
                            new Date(comparison.previousStart),
                            new Date(comparison.previousEnd),
                          )}
                        </span>
                      </th>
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
                      if (values === null) return null;
                      const [current, previous] = values;
                      return (
                        <tr key={label}>
                          <th scope="row">{label}</th>
                          <td>{current === null ? '—' : number.format(current)}</td>
                          <td>{previous === null ? '—' : number.format(previous)}</td>
                          <td>
                            {current === null || previous === null
                              ? '—'
                              : signedNumber.format(current - previous)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {comparison.pageViews?.some((value) => value === null) && (
                <p className={styles.muted}>
                  {t('Las visitas todavía no tienen datos completos para ambos períodos.')}
                </p>
              )}
            </>
          ) : (
            <p className={styles.muted}>{t('Fuente pendiente')}</p>
          )}
        </CardContent>
      </Card>

      {accountTotal !== null && (
        <section className={styles.dashboardSection} aria-labelledby="igua-community-metrics">
          <h2 className={styles.sectionTitle} id="igua-community-metrics">
            {t('Comunidad')}
          </h2>
          <div className={styles.metricGrid}>
            <Metric icon={Users} label={t('Cuentas registradas')}>
              {number.format(accountTotal)}
            </Metric>
            {accounts && (
              <Metric icon={UserPlus} label={t('Altas este mes')}>
                {number.format(accounts.current)}
              </Metric>
            )}
            <Metric
              icon={Eye}
              label={t('Visitas este mes')}
              hint={
                pageViews?.firstRecordedOn
                  ? t('Datos desde el {date}').replace(
                      '{date}',
                      longDate.format(new Date(pageViews.firstRecordedOn)),
                    )
                  : undefined
              }
            >
              {pageViews?.firstRecordedOn ? (
                number.format(pageViews.current)
              ) : (
                <Badge variant="secondary">
                  {t(
                    pageViews && trackingConfigured
                      ? 'Esperando primeras visitas'
                      : 'Fuente pendiente',
                  )}
                </Badge>
              )}
            </Metric>
            <Metric icon={GraduationCap} label={t('Inscripciones a cursos')}>
              <Badge variant="secondary">{t('Fuente pendiente')}</Badge>
            </Metric>
          </div>

          {accounts && (
            <Card>
              <CardHeader>
                <CardTitle>{t('Altas por mes')}</CardTitle>
                <CardDescription>
                  {t('Últimos seis meses, incluido el mes en curso.')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ol className={styles.chart}>
                  {accounts.months.map(({ month, count }) => (
                    <li key={month} className={styles.chartPoint}>
                      <strong>{number.format(count)}</strong>
                      <span className={styles.barTrack} aria-hidden="true">
                        <span
                          className={styles.bar}
                          style={{ blockSize: `${(count / maxCount) * 100}%` }}
                        />
                      </span>
                      <time dateTime={month.slice(0, 7)}>
                        {monthFormat.format(new Date(month))}
                      </time>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          )}
        </section>
      )}

      <section className={styles.dashboardSection} aria-labelledby="igua-event-metrics">
        <h2 className={styles.sectionTitle} id="igua-event-metrics">
          {t('Eventos')}
        </h2>
        <div className={styles.metricGrid}>
          <Metric icon={CalendarDays} label={t('Próximos eventos')}>
            {number.format(events.upcoming)}
          </Metric>
          <Metric icon={ClipboardCheck} label={t('Inscripciones confirmadas')}>
            {number.format(events.confirmed)}
          </Metric>
          <Metric icon={Activity} label={t('Asistencias registradas')}>
            {number.format(events.attended)}
          </Metric>
        </div>
        {!legacySchema && (
          <>
            <p className={styles.muted}>
              {t('Rankings de eventos realizados en los últimos seis meses.')}
            </p>
            <div className={styles.panelGrid}>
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
    </div>
  );
}

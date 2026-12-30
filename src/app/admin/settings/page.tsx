import {
  Activity,
  ChartNoAxesColumn,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Database,
  History,
  Mail,
  Server,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { redirect } from 'next/navigation';
import Link from '@/components/localized-link';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/badge';
import {
  auditActions,
  auditHref,
  auditPageSize,
  auditQuery,
  auditResources,
} from '@/features/admin/audit';
import { requireStaff } from '@/features/auth/guards';
import { publicPageViewsConfigured, supabaseConfig } from '@/lib/env';
import { languagePath, languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { rateLimitConfigured } from '@/lib/rate-limit';
import { eventTimeZone } from '@/lib/utils';
import styles from './settings.module.css';

type AuditEntry = {
  id: string;
  action: string;
  created_at: string;
  table_name: string;
  record_id: string | null;
  actor: { display_name: string } | null;
};
type Params = Record<string, string | string[] | undefined>;

export default async function Settings({ searchParams }: { searchParams: Promise<Params> }) {
  const [{ t, language }, member, params] = await Promise.all([
    getI18n(),
    requireStaff(true),
    searchParams,
  ]);
  const filters = auditQuery(params);
  const { resource, action, page, start, end } = filters;
  let query = member.client
    .from('audit_logs')
    .select(
      'id,created_at,action,table_name,record_id,actor:profiles!audit_logs_actor_id_fkey(display_name)',
      { count: 'exact' },
    );
  if (resource) query = query.eq('table_name', resource);
  if (action) query = query.eq('action', action);
  const result = await query
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .range(start, end)
    .overrideTypes<AuditEntry[], { merge: false }>();
  if (page > 1 && (result.status === 416 || result.data?.length === 0))
    redirect(languagePath(language, auditHref(filters, 1)));
  const { data, count } = result;
  const hasNext = count === null ? data?.length === auditPageSize : count > end + 1;
  const locale = languageTags[language];
  const day = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: eventTimeZone });
  const time = new Intl.DateTimeFormat(locale, {
    timeStyle: 'short',
    timeZone: eventTimeZone,
    hourCycle: language === 'en' ? 'h12' : 'h23',
  });
  const number = new Intl.NumberFormat(locale);
  const database = !!supabaseConfig();
  const email =
    database &&
    !!process.env.SUPABASE_SECRET_KEY?.trim() &&
    !!process.env.RESEND_API_KEY?.trim() &&
    !!process.env.RESEND_FROM?.trim();
  const services = [
    [Database, t('Base de datos'), database, t('Requiere la URL de Supabase y la clave pública.')],
    [
      ShieldCheck,
      t('Protección de formularios'),
      rateLimitConfigured(),
      t(
        'Requiere la clave del servidor y un secreto de al menos 32 caracteres para limitar solicitudes.',
      ),
    ],
    [
      Mail,
      t('Correo transaccional'),
      email,
      t('Requiere la clave del servidor, la clave de Resend y un remitente.'),
    ],
    [
      Clock3,
      t('Procesamiento de correo'),
      email && !!process.env.CRON_SECRET?.trim(),
      t('Requiere correo transaccional y el secreto de la tarea programada.'),
    ],
    [
      ChartNoAxesColumn,
      t('Visitas al sitio'),
      publicPageViewsConfigured(),
      t('Requiere la conexión a Supabase y la clave del servidor.'),
    ],
    [
      Activity,
      t('Monitoreo'),
      !!process.env.NEXT_PUBLIC_SENTRY_DSN?.trim(),
      t('Requiere el identificador de conexión de Sentry.'),
    ],
  ] as const;
  return (
    <div className={styles.screen}>
      <header className={styles.header}>
        <h1>{t('Configuración')}</h1>
        <a href="#activity">
          <History size={16} aria-hidden />
          {t('Historial de cambios')}
        </a>
      </header>
      <div className={styles.columns}>
        <section aria-labelledby="services-title" className={styles.services}>
          <h2 id="services-title">
            <Server size={19} aria-hidden />
            {t('Servicios')}
          </h2>
          <p className={styles.note}>
            {t(
              'Se revisa la configuración del entorno. No se prueban las conexiones ni se muestran claves.',
            )}
          </p>
          <div className={styles.connections}>
            {services.map(([Icon, label, ready, help]) => (
              <details key={label}>
                <summary>
                  <Icon size={18} aria-hidden />
                  <span>{label}</span>
                  <StatusBadge tone={ready ? 'success' : 'warning'}>
                    {ready ? t('Configurado') : t('Pendiente')}
                  </StatusBadge>
                  <ChevronDown size={15} aria-hidden />
                </summary>
                <p className={styles.note}>{help}</p>
              </details>
            ))}
          </div>
        </section>
        <section id="activity" aria-labelledby="audit-title" className={styles.activity}>
          <h2 id="audit-title">
            <History size={20} aria-hidden />
            {t('Historial de cambios')}
          </h2>
          <form
            className={`form ${styles.filters}`}
            method="get"
            action={languagePath(language, '/admin/settings#activity')}
            key={`${action}-${resource}`}
          >
            <div>
              <label htmlFor="resource">{t('Recurso')}</label>
              <select name="resource" id="resource" defaultValue={resource ?? ''}>
                <option value="">{t('Todos')}</option>
                {Object.entries(auditResources).map(([value, label]) => (
                  <option key={value} value={value}>
                    {t(label)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="action">{t('Acción')}</label>
              <select name="action" id="action" defaultValue={action ?? ''}>
                <option value="">{t('Todas')}</option>
                {Object.entries(auditActions).map(([value, label]) => (
                  <option key={value} value={value}>
                    {t(label)}
                  </option>
                ))}
              </select>
            </div>
            <Button size="sm" variant="outline" type="submit">
              <SlidersHorizontal size={16} aria-hidden />
              {t('Filtrar')}
            </Button>
          </form>
          <div className={styles.meta}>
            <span>{t('Horario de Iguazú (UTC−3)')}</span>
            {action || resource ? (
              <Link href="/admin/settings#activity">{t('Limpiar filtros')}</Link>
            ) : (
              count !== null && (
                <span>{t('Resultados: {count}').replace('{count}', number.format(count))}</span>
              )
            )}
          </div>
          {result.error || !data ? (
            <p className={styles.note} role="alert">
              {t('No pudimos cargar estos datos. Recargá la página para volver a intentarlo.')}
            </p>
          ) : !data.length ? (
            <p role="status" className={styles.empty}>
              {resource || action
                ? t('No hay cambios con estos filtros.')
                : t('No hay cambios registrados.')}
            </p>
          ) : (
            Object.entries(
              Object.groupBy(data, (entry) => day.format(new Date(entry.created_at))),
            ).map(([date, entries]) => (
              <section className={styles.group} key={date}>
                <h3>{date}</h3>
                {entries?.map((entry) => (
                  <details key={entry.id}>
                    <summary>
                      <time dateTime={entry.created_at}>
                        {time.format(new Date(entry.created_at))}
                      </time>
                      <span className={styles.change}>
                        <strong>
                          {Object.hasOwn(auditResources, entry.table_name)
                            ? t(auditResources[entry.table_name as keyof typeof auditResources])
                            : entry.table_name}
                        </strong>
                        <span>
                          {Object.hasOwn(auditActions, entry.action)
                            ? t(auditActions[entry.action as keyof typeof auditActions])
                            : entry.action}
                        </span>
                      </span>
                      <span className={styles.actor}>
                        {entry.actor?.display_name || t('Autor no disponible')}
                      </span>
                      <ChevronDown size={15} aria-hidden />
                    </summary>
                    <dl>
                      <div>
                        <dt>{t('Acción')}</dt>
                        <dd>{entry.action}</dd>
                      </div>
                      <div>
                        <dt>{t('Recurso')}</dt>
                        <dd>{entry.table_name}</dd>
                      </div>
                      {entry.record_id && (
                        <div>
                          <dt>{t('ID del registro')}</dt>
                          <dd>{entry.record_id}</dd>
                        </div>
                      )}
                    </dl>
                  </details>
                ))}
              </section>
            ))
          )}
          {!result.error && (page > 1 || hasNext) && (
            <nav className={styles.pages} aria-label={t('Páginas del historial')}>
              {page > 1 && (
                <Button asChild variant="outline" size="sm">
                  <Link href={auditHref(filters, page - 1)}>
                    <ChevronLeft size={15} aria-hidden />
                    {t('Anterior')}
                  </Link>
                </Button>
              )}
              <span aria-current="page">
                {number.format(page)}
                {count !== null && ' / ' + number.format(Math.ceil(count / auditPageSize))}
              </span>
              {hasNext && (
                <Button asChild variant="outline" size="sm">
                  <Link href={auditHref(filters, page + 1)}>
                    {t('Siguiente')}
                    <ChevronRight size={15} aria-hidden />
                  </Link>
                </Button>
              )}
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}

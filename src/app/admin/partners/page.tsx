import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Building2,
  CalendarDays,
  Handshake,
  Laptop,
  Mail,
  MapPin,
  Plus,
  Users,
} from 'lucide-react';
import { redirect, notFound } from 'next/navigation';
import { z } from 'zod';
import Link from '@/components/localized-link';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getI18n } from '@/lib/i18n/server';
import { languageTags, languagePath } from '@/lib/i18n/routing';
import { eventTimeZone } from '@/lib/utils';
import { requireStaff } from '@/features/auth/guards';
import { staffMutation } from '@/features/admin/actions';
import {
  inquiryLabels,
  inquiryCategory,
  reviewHref,
  reviewQuery,
  reviewSearch,
  type ReviewParams,
  type ReviewFilters,
} from '@/features/admin/review-list';
import { ReviewList } from '../review-list';
import { ReviewForm } from '../review-form';
import styles from '../review.module.css';
import { PartnerEditor, type Partner } from './partner-editor';

const path = '/admin/partners';
const directoryHref = path + '?view=directory';
const newHref = directoryHref + '&new=1';
const statuses = ['new', 'contacted', 'closed'] as const;
const tones = { new: 'warning', contacted: 'info', closed: 'neutral' } as const;
const icons = {
  technology: Laptop,
  education: BookOpen,
  community: Users,
  event: CalendarDays,
  venue: MapPin,
};
type Inquiry = {
  id: string;
  name: string;
  email: string;
  organization: string;
  category: string;
  message: string;
  status: (typeof statuses)[number];
  created_at: string;
};
type Props = { query: ReviewParams; client: Awaited<ReturnType<typeof requireStaff>>['client'] };

function CategoryIcon({ category }: { category: string }) {
  const Icon = Object.hasOwn(icons, category) ? icons[category as keyof typeof icons] : Handshake;
  return <Icon size={21} aria-hidden />;
}

export default async function Partners({ searchParams }: { searchParams: Promise<ReviewParams> }) {
  const [{ t }, member, query] = await Promise.all([getI18n(), requireStaff(true), searchParams]);
  const directory = query.view === 'directory';
  if (directory && query.new === '1') {
    const source = z.uuid().safeParse(query.from);
    const inquiry = source.success
      ? await member.client
          .from('partnership_inquiries')
          .select('organization,category')
          .eq('id', source.data)
          .maybeSingle()
      : null;
    if (inquiry?.error) throw new Error('Could not load inquiry');
    if (inquiry && !inquiry.data) notFound();
    return (
      <div className={styles.screen}>
        <Link className={styles.link} href={directoryHref}>
          <ArrowLeft size={16} aria-hidden />
          {t('Volver al directorio')}
        </Link>
        <h1>{t('Nueva alianza')}</h1>
        <div className={styles.creation}>
          <PartnerEditor
            initialName={inquiry?.data?.organization}
            initialCategory={inquiry?.data ? inquiryCategory(inquiry.data.category) : undefined}
            returnTo={directoryHref}
          />
        </div>
      </div>
    );
  }
  return (
    <div className={styles.screen}>
      <header className={styles.header}>
        <h1>{t('Alianzas')}</h1>
        <Button asChild>
          <Link href={newHref}>
            <Plus size={18} aria-hidden />
            {t('Nueva alianza')}
          </Link>
        </Button>
      </header>
      <div className={styles.tabs}>
        <nav aria-label={t('Alianzas')}>
          <Link href={path} aria-current={!directory ? 'page' : undefined}>
            <Mail size={17} aria-hidden />
            {t('Consultas')}
          </Link>
          <Link href={directoryHref} aria-current={directory ? 'page' : undefined}>
            <Building2 size={17} aria-hidden />
            {t('Directorio')}
          </Link>
        </nav>
        <Link className={styles.link} href="/partners#confirmed-partners">
          {t('Ver página pública')}
          <ArrowUpRight size={15} aria-hidden />
        </Link>
      </div>
      {directory ? (
        <Directory query={query} client={member.client} />
      ) : (
        <Inquiries query={query} client={member.client} />
      )}
    </div>
  );
}

async function Inquiries({ query, client }: Props) {
  const { t, language } = await getI18n();
  const { keyword, page, start, end, id } = reviewQuery(query);
  const status = statuses.find((value) => value === query.status);
  const filters: ReviewFilters = status ? { status } : {};
  let request = client
    .from('partnership_inquiries')
    .select('id,organization,name,email,category,status,message,created_at', { count: 'exact' });
  if (status) request = request.eq('status', status);
  if (keyword) request = request.ilike('organization', reviewSearch(keyword));
  const result = await request
    .order('created_at', { ascending: false })
    .order('id')
    .range(start, end)
    .overrideTypes<Inquiry[], { merge: false }>();
  if (page > 1 && (result.status === 416 || result.data?.length === 0))
    redirect(languagePath(language, reviewHref(path, filters, keyword)));
  if (result.error || !result.data) throw new Error('Could not load inquiries');
  const inquiries = result.data;
  const selected = inquiries.find((i) => i.id === id) ?? inquiries[0];
  const date = new Intl.DateTimeFormat(languageTags[language], {
    dateStyle: 'medium',
    timeZone: eventTimeZone,
  });
  const states = { new: t('Nuevas'), contacted: t('Contactadas'), closed: t('Cerradas') };
  return (
    <>
      <nav className="filter-bar" aria-label={t('Estado de las consultas')}>
        {[undefined, ...statuses].map((value) => (
          <Link
            key={value ?? 'all'}
            className={value === status ? 'filter active' : 'filter'}
            aria-current={value === status ? 'page' : undefined}
            href={reviewHref(path, value ? { status: value } : {}, keyword)}
          >
            {value ? states[value] : t('Todas')}
          </Link>
        ))}
      </nav>
      <ReviewList
        path={path}
        filters={filters}
        page={page}
        keyword={keyword}
        selected={id}
        total={result.count}
        label={t('Consultas')}
        search={t('Buscar organización')}
        sort={t('Más recientes primero')}
        empty={
          status
            ? t('No hay consultas en este estado.')
            : t('Todavía no hay consultas de colaboración.')
        }
        rows={inquiries.map((i) => ({
          id: i.id,
          title: i.organization,
          subtitle: (
            <>
              <span data-status={i.status}>{t(inquiryLabels[i.status])}</span>
              <time dateTime={i.created_at}>{date.format(new Date(i.created_at))}</time>
            </>
          ),
          mark: <CategoryIcon category={i.category} />,
        }))}
      >
        {selected && (
          <>
            <div className={styles.identity}>
              <span className={styles.emblem}>
                <CategoryIcon category={selected.category} />
              </span>
              <div>
                <h2>{selected.organization}</h2>
                <div className={styles.byline}>
                  <span>{t(inquiryCategory(selected.category))}</span>
                </div>
              </div>
            </div>
            <div className={styles.body}>
              <div className={styles.meta}>
                <StatusBadge tone={tones[selected.status]}>
                  {t(inquiryLabels[selected.status])}
                </StatusBadge>
                <time dateTime={selected.created_at}>
                  {t('Recibida el {date}').replace(
                    '{date}',
                    date.format(new Date(selected.created_at)),
                  )}
                </time>
              </div>
              <div className={styles.contact}>
                <strong>{selected.name}</strong>
                <a
                  className={styles.link}
                  href={'mailto:' + encodeURIComponent(selected.email).replace('%40', '@')}
                >
                  <Mail size={16} aria-hidden />
                  {selected.email}
                </a>
              </div>
              <p className={styles.message}>{selected.message}</p>
            </div>
            <ReviewForm
              action={staffMutation}
              key={selected.status}
              className={styles.followUp}
              submit={t('Actualizar consulta')}
              success={t('Consulta actualizada.')}
              returnTo={status ? reviewHref(path, filters, keyword, page) : undefined}
            >
              <input type="hidden" name="action" value="inquiry" />
              <input type="hidden" name="id" value={selected.id} />
              <input type="hidden" name="previous_status" value={selected.status} />
              <div>
                <label htmlFor="inquiry-status">{t('Estado')}</label>
                <select id="inquiry-status" name="status" defaultValue={selected.status}>
                  {statuses.map((value) => (
                    <option key={value} value={value}>
                      {t(inquiryLabels[value])}
                    </option>
                  ))}
                </select>
              </div>
            </ReviewForm>
            <div className={styles.prepare}>
              <Link className={styles.link} href={newHref + '&from=' + selected.id}>
                <Plus size={16} aria-hidden />
                {t('Preparar alianza')}
              </Link>
              <p className={styles.note}>
                {t(
                  'Solo se copian la organización y la categoría. Los datos de contacto quedan en esta consulta.',
                )}
              </p>
            </div>
          </>
        )}
      </ReviewList>
    </>
  );
}

async function Directory({ client, query }: Props) {
  const { t, language } = await getI18n();
  const { keyword, page, start, end, id } = reviewQuery(query);
  const visibility = ['public', 'hidden'].find((value) => value === query.visibility);
  const filters: ReviewFilters = { view: 'directory', ...(visibility ? { visibility } : {}) };
  let request = client
    .from('partners')
    .select('id,name,website,category,approved,updated_at', { count: 'exact' });
  if (visibility) request = request.eq('approved', visibility === 'public');
  if (keyword) request = request.ilike('name', reviewSearch(keyword));
  const result = await request
    .order('created_at', { ascending: false })
    .order('id')
    .range(start, end)
    .overrideTypes<Partner[], { merge: false }>();
  if (page > 1 && (result.status === 416 || result.data?.length === 0))
    redirect(languagePath(language, reviewHref(path, filters, keyword)));
  if (result.error || !result.data) throw new Error('Could not load partners');
  const partners = result.data;
  const selected = partners.find((p) => p.id === id) ?? partners[0];
  return (
    <>
      <nav className="filter-bar" aria-label={t('Visibilidad de las alianzas')}>
        {(
          [
            [undefined, t('Todas')],
            ['public', t('Publicadas')],
            ['hidden', t('Ocultas')],
          ] as const
        ).map(([value, label]) => (
          <Link
            key={value ?? 'all'}
            className={value === visibility ? 'filter active' : 'filter'}
            aria-current={value === visibility ? 'page' : undefined}
            href={reviewHref(
              path,
              { view: 'directory', ...(value ? { visibility: value } : {}) },
              keyword,
            )}
          >
            {label}
          </Link>
        ))}
      </nav>
      <ReviewList
        path={path}
        filters={filters}
        page={page}
        keyword={keyword}
        selected={id}
        total={result.count}
        label={t('Directorio')}
        search={t('Buscar organización')}
        sort={t('Más recientes primero')}
        empty={
          visibility
            ? t('No hay alianzas con esta visibilidad.')
            : t('Todavía no hay alianzas guardadas.')
        }
        rows={partners.map((p) => ({
          id: p.id,
          title: p.name,
          subtitle: (
            <span data-status={p.approved ? 'published' : 'hidden'}>
              {p.approved ? t('Publicada') : t('Oculta')}
            </span>
          ),
          mark: <Building2 size={20} aria-hidden />,
        }))}
      >
        {selected && (
          <PartnerEditor
            key={selected.updated_at}
            partner={selected}
            returnTo={reviewHref(path, filters, keyword, page)}
          />
        )}
      </ReviewList>
    </>
  );
}

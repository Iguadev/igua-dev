'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, BookOpen, Eye, FileText, Plus } from 'lucide-react';
import { useI18n } from '@/components/i18n/provider';
import Link from '@/components/localized-link';
import { ProgramIcon } from '@/components/program-icon';
import programStyles from '@/components/program-cards.module.css';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { staffMutation } from '@/features/admin/actions';
import type { PageRecord, ProgramRecord } from '@/features/admin/editor';
import { languagePath, languageTags } from '@/lib/i18n/routing';
import { eventTimeZone } from '@/lib/utils';
import { ReviewForm } from '../review-form';
import styles from './editor.module.css';

const base = '/admin/content';
const programPath = base + '?view=programs';

export function ContentEditor({
  program,
  record,
  defaults,
  options,
}: {
  program: boolean;
  record?: PageRecord | ProgramRecord;
  defaults?: { slug: string; title: string; body: string };
  options: { slug: string; label: string }[];
}) {
  const { t, language } = useI18n();
  const router = useRouter();
  const original = {
    slug: record?.slug ?? defaults?.slug ?? '',
    title: record?.title ?? defaults?.title ?? '',
    text: record ? ('body' in record ? record.body : record.description) : (defaults?.body ?? ''),
    published: record && 'published' in record ? record.published : false,
    status: record && 'status' in record ? record.status : 'draft',
    accent: record && 'accent' in record ? record.accent : 'green',
    order: String(record && 'sort_order' in record ? record.sort_order : 0),
  };
  const [draft, setDraft] = useState(original);
  const { slug, title, text, published, status, accent, order } = draft;
  const isNew = !record && !defaults;
  const changed = (Object.keys(original) as (keyof typeof original)[]).some(
    (key) => draft[key] !== original[key],
  );
  const pagePath = slug === 'about' ? '/about' : slug === 'origin' ? '/' : null;
  const path = program
    ? '/programs' +
      (record && 'status' in record && record.status !== 'draft' ? '#' + record.slug : '')
    : pagePath;
  const editorUrl = (key: string) =>
    base + '?' + new URLSearchParams({ [program ? 'program' : 'page']: key });
  const limit = program ? 2000 : 15000;
  const statuses = {
    draft: t('Borrador'),
    planned: t('En preparación'),
    active: t('Activo'),
    archived: t('Archivado'),
  };
  const accents = {
    green: t('Verde'),
    purple: t('Ocre'),
    blue: t('Terracota'),
    orange: t('Arena'),
  };
  const visible = program ? status !== 'draft' : published;
  const selectedLabel = program ? t('Programa') : t('Página');
  const newLabel = program ? t('Nuevo programa') : t('Nueva página');
  const confirmLeave = () =>
    !changed || window.confirm(t('Tenés cambios sin guardar. ¿Querés descartarlos?'));
  const guard = (event: { preventDefault: () => void }) => {
    if (!confirmLeave()) event.preventDefault();
  };
  useEffect(() => {
    if (!changed) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = true;
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [changed]);

  return (
    <div className={styles.screen}>
      <header className={styles.header}>
        <h1>{t('Contenido')}</h1>
        {!isNew && (
          <Button asChild>
            <Link href={program ? programPath + '&new=1' : base + '?new=1'} onNavigate={guard}>
              <Plus size={18} aria-hidden />
              {newLabel}
            </Link>
          </Button>
        )}
      </header>
      <nav className={styles.tabs} aria-label={t('Contenido')}>
        <Link href={base} aria-current={!program ? 'page' : undefined} onNavigate={guard}>
          <FileText size={17} aria-hidden />
          {t('Páginas')}
        </Link>
        <Link href={programPath} aria-current={program ? 'page' : undefined} onNavigate={guard}>
          <BookOpen size={17} aria-hidden />
          {t('Programas')}
        </Link>
      </nav>
      <div className={styles.columns}>
        <section className={styles.edit} aria-label={t('Editar contenido')}>
          <div className={styles.picker} data-program={program}>
            {options.length ? (
              <select
                aria-label={selectedLabel}
                value={original.slug}
                onChange={(e) => {
                  if (confirmLeave())
                    router.push(languagePath(language, editorUrl(e.target.value)));
                }}
              >
                {isNew && (
                  <option value="" disabled>
                    {newLabel}
                  </option>
                )}
                {options.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.label}
                  </option>
                ))}
              </select>
            ) : (
              <h2>{newLabel}</h2>
            )}
            <StatusBadge tone={visible ? 'success' : 'neutral'}>
              {program
                ? statuses[status]
                : visible
                  ? t('Publicada')
                  : defaults && !changed
                    ? t('Texto original')
                    : t('Borrador')}
            </StatusBadge>
          </div>
          <ReviewForm
            action={staffMutation}
            className={styles.form}
            success={program ? t('Programa guardado.') : t('Contenido guardado.')}
            submit={program ? t('Guardar programa') : t('Guardar contenido')}
            disabled={!changed}
            returnTo={!record || program ? editorUrl(slug) : undefined}
          >
            <input type="hidden" name="action" value={program ? 'program' : 'content'} />
            {record && (
              <>
                <input type="hidden" name="id" value={record.id} />
                <input type="hidden" name="revision" value={record.updated_at} />
              </>
            )}
            {isNew ? (
              <div>
                <label htmlFor="slug">
                  {program ? t('Identificador del programa') : t('Identificador de la página')}
                </label>
                <input
                  id="slug"
                  name="slug"
                  value={slug}
                  onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                  required
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  maxLength={program ? 100 : 80}
                  aria-describedby="slug-help"
                />
                <small id="slug-help">
                  {t('Usá minúsculas, números y guiones. El identificador se conserva al editar.')}
                </small>
              </div>
            ) : (
              <input type="hidden" name="slug" value={slug} />
            )}
            <div>
              <label htmlFor="title">{program ? t('Nombre del programa') : t('Título')}</label>
              <input
                id="title"
                name="title"
                required
                minLength={3}
                maxLength={150}
                value={title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="copy">{program ? t('Descripción') : t('Contenido')}</label>
              <textarea
                id="copy"
                name={program ? 'description' : 'body'}
                required
                minLength={20}
                maxLength={limit}
                value={text}
                onChange={(e) => setDraft({ ...draft, text: e.target.value })}
                aria-describedby="length-help"
              />
              <div className={styles.count} id="length-help">
                <span>{t('Mínimo 20 caracteres')}</span>
                <span>
                  {text.length} / {limit}
                </span>
              </div>
            </div>
            {program ? (
              <div className={styles.properties}>
                <div>
                  <label htmlFor="accent">{t('Identidad visual')}</label>
                  <select
                    name="accent"
                    id="accent"
                    value={accent}
                    onChange={(e) =>
                      setDraft({ ...draft, accent: e.target.value as ProgramRecord['accent'] })
                    }
                  >
                    {Object.entries(accents).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="program-status">{t('Estado')}</label>
                  <select
                    id="program-status"
                    name="status"
                    value={status}
                    onChange={(e) =>
                      setDraft({ ...draft, status: e.target.value as ProgramRecord['status'] })
                    }
                  >
                    {Object.entries(statuses).map(([key, label]) => (
                      <option value={key} key={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="sort_order">{t('Orden')}</label>
                  <input
                    id="sort_order"
                    name="sort_order"
                    type="number"
                    min={0}
                    max={100}
                    required
                    value={order}
                    onChange={(e) => setDraft({ ...draft, order: e.target.value })}
                  />
                </div>
              </div>
            ) : (
              <label className={styles.publish}>
                <input
                  type="checkbox"
                  name="published"
                  checked={published}
                  onChange={(e) => setDraft({ ...draft, published: e.target.checked })}
                />
                <span>{t('Publicar contenido')}</span>
              </label>
            )}
            <div className={styles.saveStatus} role="status">
              {changed ? (
                t('Cambios sin guardar')
              ) : record ? (
                <time dateTime={record.updated_at}>
                  {t('Actualizado el {date}').replace(
                    '{date}',
                    new Intl.DateTimeFormat(languageTags[language], {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                      hourCycle: language === 'en' ? 'h12' : 'h23',
                      timeZone: eventTimeZone,
                    }).format(new Date(record.updated_at)),
                  )}
                </time>
              ) : null}
            </div>
          </ReviewForm>
        </section>
        <section className={styles.preview} aria-labelledby="preview-title">
          <div className={styles.previewHeader}>
            <h2 id="preview-title">
              <Eye size={17} aria-hidden />
              {t('Vista previa')}
            </h2>
            {path && (
              <Link href={path} target="_blank" rel="noopener noreferrer">
                {t('Ver página pública')}
                <ArrowUpRight size={16} aria-hidden />
              </Link>
            )}
          </div>
          {program ? (
            <article className={programStyles.card} data-accent={accent} data-status={status}>
              <div className={programStyles.top}>
                <div className={programStyles.mark}>
                  <ProgramIcon slug={slug} />
                </div>
                <span className={programStyles.status}>{statuses[status]}</span>
              </div>
              <h2>{title || t('Nombre del programa')}</h2>
              <p>{text || t('Descripción')}</p>
            </article>
          ) : (
            <article className={styles.paper}>
              <h3>{title || t('Título')}</h3>
              <p>{text || t('Contenido')}</p>
            </article>
          )}
          <p className={styles.hint}>
            {program
              ? visible
                ? t('El programa se mostrará en Inicio y en Programas, incluso si está archivado.')
                : t('Los programas en borrador no se muestran en el sitio.')
              : !path
                ? t(
                    'Esta página no tiene una ubicación en el sitio. Guardarla no crea una ruta pública.',
                  )
                : published
                  ? t('El texto publicado se usa en los tres idiomas.')
                  : t(
                      'Mientras sea un borrador, el sitio mostrará el texto original en cada idioma.',
                    )}
          </p>
        </section>
      </div>
    </div>
  );
}

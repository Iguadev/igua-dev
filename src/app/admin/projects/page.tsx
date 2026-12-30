import Image from 'next/image';
import { ArrowUpRight, Boxes, Code2, Globe2, LockKeyhole, Users } from 'lucide-react';
import { redirect } from 'next/navigation';
import Link from '@/components/localized-link';
import { getI18n } from '@/lib/i18n/server';
import { languagePath, languageTags } from '@/lib/i18n/routing';
import { eventTimeZone } from '@/lib/utils';
import { requireStaff } from '@/features/auth/guards';
import {
  reviewHref,
  reviewQuery,
  reviewSearch,
  type ReviewParams,
} from '@/features/admin/review-list';
import { missingProjectOptionalColumn, projectReviewColumnSets } from '@/features/projects/columns';
import { projectStatusLabels, projectVisibilityLabels } from '@/features/projects/labels';
import { ProjectTeam } from '@/features/projects/team';
import { ReviewList } from '../review-list';
import styles from '../review.module.css';
import { ProjectDecision } from './project-decision';

type ProjectStatus = keyof typeof projectStatusLabels;
type ReviewProject = {
  id: string;
  owner_id: string;
  slug: string;
  title: string;
  description: string;
  visibility: keyof typeof projectVisibilityLabels;
  github_url: string | null;
  demo_url: string | null;
  cta_label?: string | null;
  cta_url?: string | null;
  logo_path?: string | null;
  updated_at: string;
  rejection_reason: string | null;
  profiles: { display_name: string } | null;
  project_technologies: { name: string }[];
};

const path = '/admin/projects';

export default async function Projects({ searchParams }: { searchParams: Promise<ReviewParams> }) {
  const [{ t, language }, member, query] = await Promise.all([
    getI18n(),
    requireStaff(true),
    searchParams,
  ]);
  const status =
    typeof query.estado === 'string' && Object.hasOwn(projectStatusLabels, query.estado)
      ? (query.estado as ProjectStatus)
      : 'pending';
  const { keyword, page, start, end, id } = reviewQuery(query);
  const filter = { estado: status };
  const listHref = reviewHref(path, filter, keyword, page);
  const read = (columns: string) => {
    let request = member.client
      .from('projects')
      .select(columns, { count: 'exact' })
      .eq('status', status);
    if (keyword) request = request.ilike('title', reviewSearch(keyword));
    return request
      .order('updated_at', { ascending: status === 'pending' })
      .order('id')
      .range(start, end)
      .overrideTypes<ReviewProject[], { merge: false }>();
  };
  let result = await read(projectReviewColumnSets[0]);
  for (const columns of projectReviewColumnSets.slice(1)) {
    if (!missingProjectOptionalColumn(result.error)) break;
    result = await read(columns);
  }
  const { data, count, error } = result;
  if (page > 1 && (result.status === 416 || data?.length === 0))
    redirect(languagePath(language, reviewHref(path, filter, keyword)));
  if (error || !data) throw new Error('Could not load submissions');
  const selected = typeof query.equipo === 'string' ? query.equipo : id;
  const project = data.find((item) => item.id === selected) ?? data[0];
  const logos = new Map<string, string>();
  const paths = [...new Set(data.flatMap((item) => (item.logo_path ? [item.logo_path] : [])))];
  if (paths.length) {
    const signed = await member.client.storage.from('covers').createSignedUrls(paths, 600);
    for (const { path, signedUrl } of signed.data ?? [])
      if (path && signedUrl) logos.set(path, signedUrl);
  }
  function projectMark(item: ReviewProject) {
    const url = item.logo_path && logos.get(item.logo_path);
    return url ? (
      <Image src={url} alt="" width={64} height={64} unoptimized />
    ) : (
      <Boxes size={21} aria-hidden />
    );
  }
  const date = new Intl.DateTimeFormat(languageTags[language], {
    dateStyle: 'medium',
    timeZone: eventTimeZone,
  });
  const labels = {
    pending: t('Pendientes'),
    published: t('Aprobados'),
    rejected: t('Rechazados'),
    draft: t('Borradores'),
  };
  const teamOpen = project && query.equipo === project.id;
  const isPublic = project?.visibility === 'public';
  return (
    <div className={styles.screen}>
      <header className={styles.header}>
        <h1>{t('Proyectos')}</h1>
        <Link href="/projects" className={styles.link}>
          {t('Ver proyectos')}
          <ArrowUpRight size={15} aria-hidden />
        </Link>
      </header>
      <nav className="filter-bar" aria-label={t('Estado de revisión')}>
        {Object.entries(labels).map(([key, label]) => (
          <Link
            key={key}
            className={key === status ? 'filter active' : 'filter'}
            aria-current={key === status ? 'page' : undefined}
            href={reviewHref(path, { estado: key }, keyword)}
          >
            {label}
          </Link>
        ))}
      </nav>
      <ReviewList
        path={path}
        filters={filter}
        page={page}
        keyword={keyword}
        selected={selected}
        total={count}
        label={t('Proyectos')}
        search={t('Buscar por título')}
        sort={status === 'pending' ? t('Más antiguos primero') : t('Más recientes primero')}
        empty={
          status === 'pending'
            ? t('No hay proyectos pendientes de revisión.')
            : t('No hay proyectos en este estado.')
        }
        rows={data.map((item) => ({
          id: item.id,
          title: item.title,
          subtitle: item.profiles?.display_name || t(projectVisibilityLabels[item.visibility]),
          mark: projectMark(item),
        }))}
      >
        {project && (
          <>
            <div className={styles.identity} data-paper={isPublic}>
              <span className={styles.emblem} aria-hidden>
                {projectMark(project)}
              </span>
              <div>
                <h2>{project.title}</h2>
                <div className={styles.byline}>
                  {project.profiles?.display_name && <span>{project.profiles.display_name}</span>}
                  <span>
                    {isPublic ? (
                      <Globe2 size={15} aria-hidden />
                    ) : (
                      <LockKeyhole size={15} aria-hidden />
                    )}
                    {t(projectVisibilityLabels[project.visibility])}
                  </span>
                </div>
              </div>
            </div>
            <div className={styles.body}>
              <div className={styles.meta}>
                <span>{t(projectStatusLabels[status])}</span>
                <time dateTime={project.updated_at}>
                  {t('Actualizado el {date}').replace(
                    '{date}',
                    date.format(new Date(project.updated_at)),
                  )}
                </time>
              </div>
              <p className={styles.message}>{project.description}</p>
              {!!project.project_technologies.length && (
                <ul className={styles.tags} aria-label={t('Tecnologías')}>
                  {project.project_technologies.map(({ name }) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
              )}
              <div className={styles.links}>
                {project.github_url && (
                  <a href={project.github_url} target="_blank" rel="noopener noreferrer">
                    <Code2 size={16} aria-hidden />
                    {t('Repositorio')}
                    <ArrowUpRight size={15} aria-hidden />
                  </a>
                )}
                {project.demo_url && (
                  <a href={project.demo_url} target="_blank" rel="noopener noreferrer">
                    {t('Demo')}
                    <ArrowUpRight size={15} aria-hidden />
                  </a>
                )}
                {project.cta_url && project.cta_label && (
                  <a href={project.cta_url} target="_blank" rel="noopener noreferrer">
                    {project.cta_label}
                    <ArrowUpRight size={15} aria-hidden />
                  </a>
                )}
                {status === 'published' && isPublic && (
                  <Link href={`/projects/${project.slug}`}>{t('Ver proyecto')}</Link>
                )}
                <Link
                  href={reviewHref(
                    path,
                    filter,
                    keyword,
                    page,
                    teamOpen ? { id: project.id } : { equipo: project.id },
                  )}
                  aria-expanded={!!teamOpen}
                  scroll={false}
                >
                  <Users size={16} aria-hidden />
                  {teamOpen ? t('Ocultar equipo') : t('Gestionar equipo')}
                </Link>
              </div>
              {teamOpen && (
                <div className={styles.team}>
                  <ProjectTeam project={project.id} owner={project.owner_id} />
                </div>
              )}
              {project.rejection_reason && (
                <div className={styles.reason}>
                  <h3>{t('Motivo del rechazo')}</h3>
                  <p className={styles.message}>{project.rejection_reason}</p>
                </div>
              )}
            </div>
            {status === 'pending' && (
              <ProjectDecision
                key={project.updated_at}
                id={project.id}
                revision={project.updated_at}
                isPublic={isPublic}
                returnTo={listHref}
              />
            )}
          </>
        )}
      </ReviewList>
    </div>
  );
}

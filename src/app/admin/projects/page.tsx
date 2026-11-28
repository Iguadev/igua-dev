import { getI18n } from '@/lib/i18n/server';
import { languagePath } from '@/lib/i18n/routing';
import { requireStaff } from '@/features/auth/guards';
import { PageIntro } from '@/components/sections';
import { ActionForm } from '@/components/action-form';
import { reviewProject } from '@/features/projects/actions';
import { projectStatusLabels, projectVisibilityLabels } from '@/features/projects/labels';
import { ProjectTeam } from '@/features/projects/team';

const pageSize = 25;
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
  updated_at: string;
  rejection_reason: string | null;
  profiles: { display_name: string } | null;
  project_technologies: { name: string }[];
};

export default async function Projects({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string; pagina?: string; equipo?: string }>;
}) {
  const [{ t, language }, member, query] = await Promise.all([
    getI18n(),
    requireStaff(true),
    searchParams,
  ]);
  const status =
    typeof query.estado === 'string' && Object.hasOwn(projectStatusLabels, query.estado)
      ? (query.estado as ProjectStatus)
      : 'pending';
  const page =
    typeof query.pagina === 'string' && /^\d{1,6}$/.test(query.pagina)
      ? Math.max(1, Number(query.pagina))
      : 1;
  const start = (page - 1) * pageSize;
  const { data, count, error } = await member.client
    .from('projects')
    .select(
      'id, owner_id, slug, visibility, title, description, github_url, demo_url, updated_at, rejection_reason, profiles(display_name), project_technologies(name)',
      { count: 'exact' },
    )
    .eq('status', status)
    .order('updated_at', { ascending: status === 'pending' })
    .order('id')
    .range(start, start + pageSize - 1)
    .overrideTypes<ReviewProject[], { merge: false }>();
  if (error) throw new Error('Could not load submissions');

  function queuePath(nextStatus = status, nextPage = page, team?: string) {
    const params = new URLSearchParams({ estado: nextStatus });
    if (nextPage > 1) params.set('pagina', String(nextPage));
    if (team) params.set('equipo', team);
    return languagePath(language, `/admin/projects?${params}${team ? `#proyecto-${team}` : ''}`);
  }

  return (
    <>
      <PageIntro label={t('Moderación')} title={t('Proyectos de la comunidad.')} />
      <nav className="tags" aria-label={t('Estado de revisión')}>
        {Object.entries(projectStatusLabels).map(([key, label]) => (
          <a
            key={key}
            className={key === status ? 'badge' : 'text-link'}
            aria-current={key === status ? 'page' : undefined}
            href={queuePath(key as typeof status, 1)}
          >
            {t(label)}
          </a>
        ))}
      </nav>
      {!data.length && <div className="notice">{t('No hay proyectos en este estado.')}</div>}
      <div className="stack">
        {data.map((p) => (
          <article key={p.id} id={`proyecto-${p.id}`} className="info-panel stack">
            <div className="tags">
              <span className="badge">{t(projectVisibilityLabels[p.visibility])}</span>
              {p.profiles?.display_name && <span>{p.profiles.display_name}</span>}
            </div>
            <h2>{p.title}</h2>
            <p style={{ whiteSpace: 'pre-line' }}>{p.description}</p>
            <div className="tags">
              {p.project_technologies.map(({ name }) => (
                <span key={name} className="badge">
                  {name}
                </span>
              ))}
            </div>
            <div className="tags">
              {p.github_url && (
                <a
                  href={p.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link"
                >
                  {t('Repositorio ↗')}
                </a>
              )}
              {p.demo_url && (
                <a
                  href={p.demo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link"
                >
                  {t('Demo ↗')}
                </a>
              )}
              {status === 'published' && p.visibility === 'public' && (
                <a href={languagePath(language, `/projects/${p.slug}`)} className="text-link">
                  {t('Ver proyecto')}
                </a>
              )}
              {query.equipo !== p.id && (
                <a href={queuePath(status, page, p.id)} className="text-link">
                  {t('Gestionar equipo')}
                </a>
              )}
            </div>
            {query.equipo === p.id && <ProjectTeam project={p.id} owner={p.owner_id} />}
            {p.rejection_reason && (
              <p className="notice">
                <strong>{t('Motivo del rechazo')}</strong>
                {' · '}
                {p.rejection_reason}
              </p>
            )}
            {status === 'pending' && (
              <ActionForm
                action={reviewProject}
                submit={t('Guardar moderación')}
                key={p.updated_at}
              >
                <input type="hidden" name="id" value={p.id} />
                <input type="hidden" name="revision" value={p.updated_at} />
                <div>
                  <label htmlFor={`status-${p.id}`}>{t('Decisión')}</label>
                  <select id={`status-${p.id}`} name="status" defaultValue="" required>
                    <option value="" disabled>
                      {t('Elegí una decisión')}
                    </option>
                    <option value="published">{t('Aprobar')}</option>
                    <option value="rejected">{t('Rechazar')}</option>
                  </select>
                </div>
                <div>
                  <label htmlFor={`reason-${p.id}`}>{t('Motivo del rechazo')}</label>
                  <textarea id={`reason-${p.id}`} name="reason" maxLength={1000} />
                  <small>
                    {t('Si rechazás el proyecto, explicá qué debería revisar el equipo.')}
                  </small>
                </div>
              </ActionForm>
            )}
          </article>
        ))}
      </div>
      {(page > 1 || (count ?? 0) > start + pageSize) && (
        <nav className="tags" aria-label={t('Páginas de proyectos')}>
          {page > 1 && <a href={queuePath(status, page - 1)}>{t('Anterior')}</a>}
          {(count ?? 0) > start + pageSize && (
            <a href={queuePath(status, page + 1)}>{t('Siguiente')}</a>
          )}
        </nav>
      )}
    </>
  );
}

import { languagePath } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { requireMember } from '@/features/auth/guards';
import { PageIntro } from '@/components/sections';
import { ActionForm, Field, TextArea } from '@/components/action-form';
import { saveProject } from '@/features/projects/actions';
import { projectStatusLabels, projectVisibilityLabels } from '@/features/projects/labels';
import { ProjectTeam, TeamAction } from '@/features/projects/team';
async function ProjectForm({
  project,
}: {
  project?: {
    id: string;
    title: string;
    description: string;
    github_url: string | null;
    demo_url: string | null;
    visibility: string;
    project_technologies: { name: string }[];
  };
}) {
  const { t } = await getI18n();
  return (
    <ActionForm
      action={saveProject}
      submit={project ? t('Guardar y reenviar a revisión') : t('Enviar proyecto a revisión')}
    >
      {project && <input type="hidden" name="id" value={project.id} />}
      <Field
        name="title"
        label={t('Nombre del proyecto')}
        defaultValue={project?.title}
        required
        minLength={3}
        maxLength={100}
      />
      <TextArea
        name="description"
        label={t('Qué hace y qué estás construyendo')}
        defaultValue={project?.description}
        required
        minLength={30}
        maxLength={5000}
      />
      <Field
        name="technologies"
        label={t('Tecnologías, separadas por comas')}
        defaultValue={project?.project_technologies.map((t) => t.name).join(', ')}
        maxLength={300}
      />
      <Field
        name="github_url"
        label={t('Repositorio (opcional)')}
        type="url"
        defaultValue={project?.github_url || ''}
      />
      <Field
        name="demo_url"
        label={t('Demo (opcional)')}
        type="url"
        defaultValue={project?.demo_url || ''}
      />
      <div>
        <label htmlFor="visibility">{t('Visibilidad')}</label>
        <select name="visibility" id="visibility" defaultValue={project?.visibility || 'private'}>
          <option value="private">{t('Privado, para el equipo y moderación')}</option>
          <option value="public">{t('Público después de la aprobación')}</option>
        </select>
      </div>
    </ActionForm>
  );
}

type ProjectSummary = {
  id: string;
  owner_id: string;
  slug: string;
  title: string;
  status: keyof typeof projectStatusLabels;
  visibility: keyof typeof projectVisibilityLabels;
  rejection_reason: string | null;
};

export default async function MyProjects({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; equipo?: string }>;
}) {
  const [{ t, language }, member, query] = await Promise.all([
    getI18n(),
    requireMember(),
    searchParams,
  ]);
  const [owned, memberships, inbox] = await Promise.all([
    member.client
      .from('projects')
      .select('id, owner_id, slug, title, status, visibility, rejection_reason')
      .eq('owner_id', member.user.id)
      .order('created_at', { ascending: false })
      .overrideTypes<ProjectSummary[], { merge: false }>(),
    member.client
      .from('project_members')
      .select('projects!inner(id, owner_id, slug, title, status, visibility, rejection_reason)')
      .eq('member_id', member.user.id)
      .eq('state', 'accepted')
      .neq('projects.owner_id', member.user.id)
      .overrideTypes<{ projects: ProjectSummary }[], { merge: false }>(),
    member.client.rpc('project_invitations'),
  ]);
  if (owned.error || memberships.error || inbox.error) throw new Error('Could not load projects');
  const shared = memberships.data.map((membership) => membership.projects);
  const projects = [...owned.data, ...shared];
  const invitations: { project_id: string; title: string }[] = inbox.data;
  const team = projects.find((project) => project.id === query.equipo);
  const editing = team ? undefined : owned.data.find((project) => project.id === query.edit);
  const activeProject = editing ?? team;
  const details = activeProject
    ? await member.client
        .from('projects')
        .select(
          'id, title, description, github_url, demo_url, visibility, project_technologies(name)',
        )
        .eq('id', activeProject.id)
        .maybeSingle()
    : null;
  if (details?.error) throw new Error('Could not load project');
  const project = details?.data ?? undefined;
  const dashboard = languagePath(language, '/dashboard/projects');

  return (
    <>
      <PageIntro label={t('Construí en voz alta')} title={t('Mis proyectos.')}>
        <p>
          {t(
            'Mostrá tu trabajo y encontrá oportunidades para colaborar. Cada edición vuelve a revisión antes de publicarse.',
          )}
        </p>
      </PageIntro>
      {!member.profile?.onboarded ? (
        <div className="notice">
          <a href={languagePath(language, '/dashboard/profile')}>{t('Completá tu perfil')}</a>
          {' ' + t('antes de enviar un proyecto.')}
        </div>
      ) : (
        <section className="info-panel form">
          <div>
            <label htmlFor="my-member-code">{t('Tu código de integrante')}</label>
            <input
              id="my-member-code"
              value={member.user.id}
              readOnly
              aria-describedby="member-code-help"
            />
            <small id="member-code-help">
              {t(
                'Compartí este código con el responsable para sumarte a un proyecto que ya existe.',
              )}
            </small>
          </div>
        </section>
      )}
      {invitations.length > 0 && (
        <section className="stack">
          <h2 className="section-title">{t('Invitaciones a proyectos')}</h2>
          {invitations.map((invitation) => (
            <article className="info-panel stack" key={invitation.project_id}>
              <h3>{invitation.title}</h3>
              <div className="tags">
                <TeamAction
                  project={invitation.project_id}
                  operation="accept"
                  submit={t('Aceptar invitación')}
                />
                <TeamAction
                  project={invitation.project_id}
                  operation="decline"
                  submit={t('Rechazar invitación')}
                />
              </div>
            </article>
          ))}
        </section>
      )}
      {projects.length > 0 && (
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('Proyecto')}</th>
                <th>{t('Estado')}</th>
                <th>{t('Acción')}</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.id}>
                  <td>
                    <strong>{p.title}</strong>
                    <div>{p.owner_id === member.user.id ? t('Responsable') : t('Integrante')}</div>
                  </td>
                  <td>
                    {t(projectStatusLabels[p.status])} / {t(projectVisibilityLabels[p.visibility])}
                    {p.rejection_reason && <p>{p.rejection_reason}</p>}
                  </td>
                  <td>
                    <div className="tags">
                      {p.owner_id === member.user.id && (
                        <a href={`${dashboard}?edit=${p.id}#proyecto`}>{t('Editar')}</a>
                      )}
                      <a href={`${dashboard}?equipo=${p.id}#proyecto`}>{t('Ver equipo')}</a>
                      {p.status === 'published' && p.visibility === 'public' && (
                        <a href={languagePath(language, `/projects/${p.slug}`)}>
                          {t('Ver proyecto')}
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {team && project && (
        <div id="proyecto" className="stack">
          <h2 className="section-title">{team.title}</h2>
          <p style={{ whiteSpace: 'pre-line' }}>{project.description}</p>
          <div className="tags">
            {project.github_url && (
              <a href={project.github_url} target="_blank" rel="noopener noreferrer">
                {t('Repositorio ↗')}
              </a>
            )}
            {project.demo_url && (
              <a href={project.demo_url} target="_blank" rel="noopener noreferrer">
                {t('Demo ↗')}
              </a>
            )}
          </div>
          <ProjectTeam project={team.id} owner={team.owner_id} />
        </div>
      )}
      {member.profile?.onboarded && (
        <section id={team ? undefined : 'proyecto'}>
          <h2 className="section-title">
            {editing ? t('Editar proyecto') : t('Compartí un proyecto')}
          </h2>
          {editing && (
            <p>
              <a href={`${dashboard}#proyecto`}>{t('Compartí un proyecto')}</a>
            </p>
          )}
          <ProjectForm key={editing?.id || 'new'} project={editing ? project : undefined} />
        </section>
      )}
    </>
  );
}

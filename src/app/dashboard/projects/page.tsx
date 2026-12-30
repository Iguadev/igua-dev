import Image from 'next/image';
import {
  ArrowLeft,
  ArrowUpRight,
  FolderGit2,
  Globe,
  LockKeyhole,
  Pencil,
  UsersRound,
} from 'lucide-react';
import { getI18n } from '@/lib/i18n/server';
import { requireMember } from '@/features/auth/guards';
import { ActionForm } from '@/components/action-form';
import Link from '@/components/localized-link';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge, StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { FeedbackState } from '@/components/ui/feedback-state';
import type { FeedbackTone } from '@/components/ui/feedback-tone';
import { InputField, TextareaField } from '@/components/ui/field';
import { saveProject, saveProjectCover, saveProjectLogo } from '@/features/projects/actions';
import {
  missingProjectOptionalColumn,
  projectDetailColumnSets,
} from '@/features/projects/columns';
import { projectStatusLabels, projectVisibilityLabels } from '@/features/projects/labels';
import { ProjectTeam, TeamAction } from '@/features/projects/team';
import { CampusBanner } from '../campus-banner';
import { CampusViews } from '../campus-views';
import { MemberCode } from './member-code';
import { ProjectVisibilityField } from './project-visibility-field';
import styles from './projects.module.css';

export async function generateMetadata() {
  const { t } = await getI18n();
  return {
    title: { absolute: `${t('Mis proyectos')} | IGUA.DEV` },
    description: t('Administrá tus proyectos y colaboraciones en IGUA.DEV.'),
  };
}

type ProjectDetails = {
  id: string;
  title: string;
  description: string;
  github_url: string | null;
  demo_url: string | null;
  cta_label?: string | null;
  cta_url?: string | null;
  cover_path: string | null;
  logo_path?: string | null;
  visibility: string;
  project_technologies: { name: string }[];
};

async function ProjectForm({
  project,
  logoUrl,
}: {
  project?: ProjectDetails;
  logoUrl?: string | null;
}) {
  const { t } = await getI18n();
  return (
    <ActionForm
      action={saveProject}
      submit={project ? t('Guardar y reenviar a revisión') : t('Enviar proyecto a revisión')}
      className={styles.projectForm}
      preserveDraftOnError
    >
      {project && <input type="hidden" name="id" value={project.id} />}
      <fieldset className={styles.fieldGroup}>
        <legend>{t('Datos del proyecto')}</legend>
        <InputField
          name="title"
          label={t('Nombre del proyecto')}
          defaultValue={project?.title}
          required
          minLength={3}
          maxLength={100}
        />
        <TextareaField
          name="description"
          label={t('Qué hace y qué estás construyendo')}
          help={t('Al menos 30 caracteres.')}
          defaultValue={project?.description}
          required
          minLength={30}
          maxLength={5000}
          rows={5}
        />
        <InputField
          name="technologies"
          label={t('Tecnologías, separadas por comas')}
          help={t('Usá hasta 15 tecnologías, de hasta 40 caracteres cada una.')}
          defaultValue={project?.project_technologies.map(({ name }) => name).join(', ')}
          maxLength={300}
        />
      </fieldset>
      <fieldset className={styles.fieldGroup}>
        <legend>{t('Logo del proyecto')}</legend>
        <p className={styles.fieldHelp}>
          {t('Subí el logo del proyecto. Se va a ver en la tarjeta cuando el proyecto se apruebe.')}
        </p>
        {logoUrl && (
          <div className={styles.logoPreview}>
            <Image src={logoUrl} alt="" fill unoptimized />
          </div>
        )}
        <InputField
          type="file"
          name="project-logo"
          label={t('Elegí una imagen PNG, JPG o WebP de hasta 2 MB.')}
          accept="image/png,image/jpeg,image/webp"
        />
      </fieldset>
      <fieldset className={styles.fieldGroup}>
        <legend>{t('Enlaces')}</legend>
        <div className={styles.formLinks}>
          <InputField
            name="github_url"
            label={t('Repositorio (opcional)')}
            type="url"
            defaultValue={project?.github_url || ''}
          />
          <InputField
            name="demo_url"
            label={t('Sitio o demo (opcional)')}
            help={t('Este enlace se usa como segundo botón en la tarjeta pública.')}
            type="url"
            defaultValue={project?.demo_url || ''}
          />
        </div>
      </fieldset>
      <fieldset className={styles.fieldGroup}>
        <legend>{t('Llamado a la acción')}</legend>
        <p className={styles.fieldHelp}>
          {t(
            'Si querés, agregá un botón con un enlace. En Proyectos aparece al girar la tarjeta, junto con un resumen de la descripción. Si cargaste una demo, también vas a ver un botón para visitar el sitio.',
          )}
        </p>
        <div className={styles.formLinks}>
          <InputField
            name="cta_label"
            label={t('Texto del botón (opcional)')}
            help={t('Usá entre 2 y 40 caracteres.')}
            defaultValue={project?.cta_label || ''}
            maxLength={40}
          />
          <InputField
            name="cta_url"
            label={t('Enlace del botón (opcional)')}
            type="url"
            defaultValue={project?.cta_url || ''}
          />
        </div>
      </fieldset>
      <fieldset className={styles.fieldGroup}>
        <legend>{t('Publicación')}</legend>
        <ProjectVisibilityField
          name="visibility"
          label={t('Visibilidad')}
          defaultValue={project?.visibility || 'private'}
          options={[
            { value: 'private', label: t('Privado, para el equipo y moderación') },
            { value: 'public', label: t('Público después de la aprobación') },
          ]}
        />
      </fieldset>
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

async function ProjectCoverForm({
  project,
}: {
  project: { id: string; cover_path: string | null };
}) {
  const { t } = await getI18n();
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('Captura del proyecto')}</CardTitle>
        <p className="text-caption text-muted-foreground">
          {t(
            'Subí una captura que puedas compartir. Se verá en la galería cuando el proyecto se apruebe.',
          )}
        </p>
      </CardHeader>
      <CardContent className="grid gap-4">
        <ActionForm action={saveProjectCover} submit={t('Guardar portada')}>
          <input type="hidden" name="project" value={project.id} />
          <InputField
            type="file"
            name="project-cover"
            label={t('Elegí una imagen PNG, JPG o WebP de hasta 2 MB.')}
            accept="image/png,image/jpeg,image/webp"
            required
          />
        </ActionForm>
        {project.cover_path && (
          <ActionForm action={saveProjectCover} submit={t('Quitar portada')} danger>
            <input type="hidden" name="project" value={project.id} />
            <input type="hidden" name="remove" value="true" />
          </ActionForm>
        )}
      </CardContent>
    </Card>
  );
}

const projectStatusTones = {
  pending: 'warning',
  published: 'success',
  rejected: 'destructive',
  draft: 'neutral',
} satisfies Record<ProjectSummary['status'], FeedbackTone>;

async function ProjectList({
  owned,
  shared,
  dashboard,
  share,
}: {
  owned: ProjectSummary[];
  shared: ProjectSummary[];
  dashboard: string;
  share?: string;
}) {
  const { t } = await getI18n();
  const groups = [
    { id: 'owned', projects: owned, label: t('Proyectos propios'), Icon: FolderGit2 },
    { id: 'shared', projects: shared, label: t('Proyectos en colaboración'), Icon: UsersRound },
  ];

  return (
    <section
      className={styles.projectSections}
      id="lista-proyectos"
      tabIndex={-1}
      aria-labelledby="project-list-title"
    >
      <h2 className="sr-only" id="project-list-title">
        {t('Mis proyectos')}
      </h2>
      {owned.length > 0 || shared.length > 0 ? (
        groups
          .filter(({ projects }) => projects.length > 0)
          .map(({ id, projects, label, Icon }) => (
            <section key={id} className={styles.section} aria-labelledby={`project-group-${id}`}>
              <div className={styles.sectionHeading}>
                <h3 id={`project-group-${id}`}>{label}</h3>
              </div>
              <ul className={styles.projectList} role="list">
                {projects.map((entry) => {
                  const isOwner = id === 'owned';
                  const publicProject = entry.visibility === 'public';
                  const titleId = `project-title-${entry.id}`;

                  return (
                    <li key={entry.id}>
                      <Card className={styles.projectCard}>
                        <CardHeader className={styles.projectHeader}>
                          <span className={styles.projectIcon} aria-hidden="true">
                            <Icon size={18} />
                          </span>
                          <div className={styles.projectIdentity}>
                            <h4 className={styles.projectTitle} id={titleId}>
                              {entry.title}
                            </h4>
                            <div className={styles.metadata}>
                              <StatusBadge tone={projectStatusTones[entry.status]}>
                                {t(projectStatusLabels[entry.status])}
                              </StatusBadge>
                              <Badge variant="outline">
                                {publicProject ? (
                                  <Globe aria-hidden="true" />
                                ) : (
                                  <LockKeyhole aria-hidden="true" />
                                )}
                                {t(projectVisibilityLabels[entry.visibility])}
                              </Badge>
                            </div>
                          </div>
                        </CardHeader>
                        {entry.rejection_reason && (
                          <CardContent>
                            <dl className={styles.reviewNote}>
                              <dt>{t('Motivo del rechazo')}</dt>
                              <dd>{entry.rejection_reason}</dd>
                            </dl>
                          </CardContent>
                        )}
                        <CardFooter className={`${styles.projectActions} ${styles.cardActions}`}>
                          {isOwner && (
                            <Button variant="secondary" size="sm" asChild>
                              <Link
                                href={`${dashboard}?edit=${entry.id}#proyecto`}
                                prefetch={false}
                                aria-describedby={titleId}
                              >
                                <Pencil size={16} aria-hidden="true" />
                                {t('Editar')}
                              </Link>
                            </Button>
                          )}
                          <Button variant={isOwner ? 'outline' : 'secondary'} size="sm" asChild>
                            <Link
                              href={`${dashboard}?equipo=${entry.id}#proyecto`}
                              prefetch={false}
                              aria-describedby={titleId}
                            >
                              <UsersRound size={16} aria-hidden="true" />
                              {t('Ver equipo')}
                            </Link>
                          </Button>
                          {entry.status === 'published' && publicProject && (
                            <Button variant="outline" size="sm" asChild>
                              <Link
                                href={`/projects/${entry.slug}`}
                                prefetch={false}
                                aria-describedby={titleId}
                              >
                                {t('Ver proyecto')}
                                <ArrowUpRight size={16} aria-hidden="true" />
                              </Link>
                            </Button>
                          )}
                        </CardFooter>
                      </Card>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
      ) : (
        <FeedbackState
          variant="empty"
          title={t('Todavía no tenés proyectos.')}
          description={t('Compartí tu trabajo o sumate a un proyecto con una invitación.')}
          action={
            share && (
              <Button asChild>
                <Link href={share}>{t('Compartir un proyecto')}</Link>
              </Button>
            )
          }
          className={styles.empty}
        />
      )}
    </section>
  );
}

export default async function MyProjects({
  searchParams,
}: {
  searchParams: Promise<{
    tab?: string | string[];
    edit?: string | string[];
    equipo?: string | string[];
  }>;
}) {
  const [{ t }, member, query] = await Promise.all([getI18n(), requireMember(), searchParams]);
  const creating =
    query.tab === 'compartir' && query.edit === undefined && query.equipo === undefined;
  const [ownedResult, memberships, inbox] = creating
    ? []
    : await Promise.all([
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
  if (ownedResult?.error || memberships?.error || inbox?.error)
    throw new Error('Could not load projects');
  const owned = ownedResult?.data ?? [];
  const shared = memberships?.data.map((membership) => membership.projects) ?? [];
  const projects = [...owned, ...shared];
  const invitations: { project_id: string; title: string }[] = inbox?.data ?? [];
  const team = projects.find((project) => project.id === query.equipo);
  const editing = team ? undefined : owned.find((project) => project.id === query.edit);
  const activeProject = editing ?? team;
  const details = activeProject
    ? await (async () => {
        const read = (columns: string) =>
          member.client
            .from('projects')
            .select(columns)
            .eq('id', activeProject.id)
            .maybeSingle()
            .overrideTypes<ProjectDetails, { merge: false }>();
        let result = await read(projectDetailColumnSets[0]);
        for (const columns of projectDetailColumnSets.slice(1)) {
          if (!missingProjectOptionalColumn(result.error)) break;
          result = await read(columns);
        }
        return result;
      })()
    : null;
  if (details?.error) throw new Error('Could not load project');
  const project = details?.data ?? undefined;
  const logoUrl = project?.logo_path
    ? (await member.client.storage.from('covers').createSignedUrl(project.logo_path, 600)).data
        ?.signedUrl
    : null;
  const dashboard = '/dashboard/projects';
  const share = `${dashboard}?tab=compartir`;
  const sharing = Boolean(editing) || (query.equipo === undefined && query.tab === 'compartir');
  const onboarded = member.profile?.onboarded;

  return (
    <>
      <CampusBanner
        section="projects"
        title={t('Mis proyectos.')}
        description={t(
          'Mostrá tu trabajo y encontrá oportunidades para colaborar. Cada edición vuelve a revisión antes de publicarse.',
        )}
      >
        {onboarded && (
          <MemberCode
            code={member.user.id}
            label={t('Tu código de integrante')}
            help={t(
              'Compartí este código con el responsable para sumarte a un proyecto que ya existe.',
            )}
            copy={t('Copiar código de integrante')}
            copied={t('Código copiado.')}
            fallback={t('Seleccioná el código y copialo manualmente.')}
          />
        )}
      </CampusBanner>
      <CampusViews
        label={t('Vistas de proyectos')}
        current={sharing ? 'compartir' : 'proyectos'}
        focusFragments={['proyecto', 'lista-proyectos']}
        items={[
          { id: 'proyectos', label: t('Mis proyectos'), href: dashboard },
          { id: 'compartir', label: t('Compartir un proyecto'), href: share },
        ]}
        legacy={
          !sharing && query.equipo === undefined && query.edit === undefined
            ? { hash: '#proyecto', href: `${share}#proyecto` }
            : undefined
        }
      >
        {!onboarded && (
          <Alert id={sharing ? 'proyecto' : undefined}>
            <AlertDescription>
              <Link href="/dashboard/profile">{t('Completá tu perfil')}</Link>
              {' ' + t('antes de enviar un proyecto.')}
            </AlertDescription>
          </Alert>
        )}
        {sharing ? (
          onboarded && (
            <section
              id="proyecto"
              className={styles.formSection}
              tabIndex={-1}
              aria-labelledby="project-form-title"
            >
              <div className={styles.sectionHeading}>
                <h2 id="project-form-title">
                  {editing ? t('Editar proyecto') : t('Compartí un proyecto')}
                </h2>
                {editing && (
                  <Button variant="outline" size="sm" asChild>
                    <Link href={share}>{t('Compartir un proyecto')}</Link>
                  </Button>
                )}
              </div>
              <Card>
                <CardContent>
                  <ProjectForm
                    key={editing?.id || 'new'}
                    project={editing ? project : undefined}
                    logoUrl={editing ? logoUrl : null}
                  />
                </CardContent>
              </Card>
              {editing && project?.logo_path && (
                <ActionForm action={saveProjectLogo} submit={t('Quitar logo')} danger>
                  <input type="hidden" name="project" value={project.id} />
                  <input type="hidden" name="remove" value="true" />
                </ActionForm>
              )}
              {editing && project && <ProjectCoverForm project={project} />}
            </section>
          )
        ) : (
          <div className={styles.projectSections}>
            {team && project && (
              <section
                id="proyecto"
                className={styles.section}
                tabIndex={-1}
                aria-labelledby="project-team-title"
              >
                <div className={styles.sectionHeading}>
                  <h2 id="project-team-title">{team.title}</h2>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`${dashboard}#lista-proyectos`}>
                      <ArrowLeft size={16} aria-hidden="true" />
                      {t('Volver a mis proyectos')}
                    </Link>
                  </Button>
                </div>
                <p className={styles.description}>{project.description}</p>
                {(project.github_url || project.demo_url || project.cta_url) && (
                  <div className={styles.projectActions}>
                    {project.github_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={project.github_url} target="_blank" rel="noopener noreferrer">
                          {t('Repositorio')}
                          <ArrowUpRight size={16} aria-hidden="true" />
                          <span className="sr-only">{' ' + t('Abre en una pestaña nueva.')}</span>
                        </a>
                      </Button>
                    )}
                    {project.demo_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={project.demo_url} target="_blank" rel="noopener noreferrer">
                          {t('Demo')}
                          <ArrowUpRight size={16} aria-hidden="true" />
                          <span className="sr-only">{' ' + t('Abre en una pestaña nueva.')}</span>
                        </a>
                      </Button>
                    )}
                    {project.cta_url && project.cta_label && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={project.cta_url} target="_blank" rel="noopener noreferrer">
                          {project.cta_label}
                          <ArrowUpRight size={16} aria-hidden="true" />
                          <span className="sr-only">{' ' + t('Abre en una pestaña nueva.')}</span>
                        </a>
                      </Button>
                    )}
                  </div>
                )}
                <ProjectTeam project={team.id} owner={team.owner_id} />
              </section>
            )}
            <ProjectList
              owned={owned}
              shared={shared}
              dashboard={dashboard}
              share={onboarded ? share : undefined}
            />
            {invitations.length > 0 && (
              <section className={styles.section} aria-labelledby="project-invitations-title">
                <div className={styles.sectionHeading}>
                  <h2 id="project-invitations-title">{t('Invitaciones a proyectos')}</h2>
                </div>
                <ul className={styles.projectList} role="list">
                  {invitations.map((invitation) => (
                    <li key={invitation.project_id}>
                      <Card>
                        <CardHeader>
                          <CardTitle>{invitation.title}</CardTitle>
                        </CardHeader>
                        <CardFooter className={`${styles.projectActions} ${styles.cardActions}`}>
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
                        </CardFooter>
                      </Card>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </CampusViews>
    </>
  );
}

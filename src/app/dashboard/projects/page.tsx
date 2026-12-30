import Image from 'next/image';
import {
  ArrowLeft,
  ArrowUpRight,
  CircleAlert,
  FolderGit2,
  Globe,
  LockKeyhole,
  Mail,
  Pencil,
  Plus,
  UsersRound,
} from 'lucide-react';
import { z } from 'zod';
import Link from '@/components/localized-link';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FeedbackState } from '@/components/ui/feedback-state';
import { requireMember } from '@/features/auth/guards';
import { projectStatusLabels, projectVisibilityLabels } from '@/features/projects/labels';
import { ProjectTeam, TeamAction } from '@/features/projects/team';
import { languagePath } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { CampusViews } from '../campus-views';
import ui from '../campus-sections.module.css';
import { memberProject, memberProjects, type Invitation, type ProjectSummary } from './data';
import { MemberCode } from './member-code';
import { ProjectForm, ProjectImages } from './project-form';
import styles from './projects.module.css';

export async function generateMetadata() {
  const { t } = await getI18n();
  return {
    title: { absolute: `${t('Mis proyectos')} | IGUA.DEV` },
    description: t('Administrá tus proyectos y colaboraciones en IGUA.DEV.'),
  };
}

const dashboard = '/dashboard/projects';
const share = `${dashboard}?tab=compartir`;
const tones = {
  pending: 'warning',
  published: 'success',
  rejected: 'destructive',
  draft: 'neutral',
} as const;

type Query = { tab?: string | string[]; edit?: string | string[]; equipo?: string | string[] };

export default async function MyProjects({ searchParams }: { searchParams: Promise<Query> }) {
  const [{ t, language }, query, member] = await Promise.all([
    getI18n(),
    searchParams,
    requireMember(),
  ]);
  const detail = query.equipo ?? query.edit;
  const creating = query.tab === 'compartir' && detail === undefined;
  return (
    <div className={ui.page}>
      <header className={ui.heading}>
        <h1>{t('Proyectos')}</h1>
        <Button variant="outline" size="sm" asChild>
          {detail !== undefined ? (
            <Link href={dashboard} prefetch={false} aria-label={t('Volver a mis proyectos')}>
              <ArrowLeft size={16} aria-hidden="true" />
              <span className={styles.fullLabel}>{t('Volver a mis proyectos')}</span>
              <span className={styles.shortLabel}>{t('Mis proyectos')}</span>
            </Link>
          ) : (
            <Link href="/projects" aria-label={t('Proyectos de la comunidad')}>
              <FolderGit2 size={17} aria-hidden="true" />
              <span className={styles.fullLabel}>{t('Proyectos de la comunidad')}</span>
              <span className={styles.shortLabel}>{t('Comunidad')}</span>
            </Link>
          )}
        </Button>
      </header>
      {detail !== undefined ? (
        <ProjectView id={detail} edit={query.equipo === undefined} />
      ) : (
        <CampusViews
          label={t('Vistas de proyectos')}
          current={creating ? 'compartir' : 'proyectos'}
          focusFragments={['proyecto', 'lista-proyectos']}
          items={[
            { id: 'proyectos', label: t('Mis proyectos'), href: dashboard },
            { id: 'compartir', label: t('Compartir un proyecto'), href: share },
          ]}
          legacy={
            !creating
              ? { hash: '#proyecto', href: languagePath(language, `${share}#proyecto`) }
              : undefined
          }
        >
          {creating ? (
            <section id="proyecto" tabIndex={-1} className={ui.group} data-no-swipe>
              <h2 className="sr-only">{t('Compartí un proyecto')}</h2>
              <ProjectForm key="new" />
            </section>
          ) : (
            <Portfolio code={member.user.id} />
          )}
        </CampusViews>
      )}
    </div>
  );
}

async function ProjectError({ href, message }: { href: string; message: string }) {
  const { t, language } = await getI18n();
  return (
    <div className={ui.notice} role="alert">
      <CircleAlert size={22} aria-hidden="true" />
      <div>{message}</div>
      <a href={languagePath(language, href)} className={ui.link}>
        {t('Volver a intentar')}
      </a>
    </div>
  );
}

async function Portfolio({ code }: { code: string }) {
  const [{ t }, { owned, shared, invitations }] = await Promise.all([getI18n(), memberProjects()]);
  return (
    <div className={ui.sections} id="lista-proyectos" tabIndex={-1}>
      {invitations === null ? (
        <ProjectError href={dashboard} message={t('No pudimos cargar tus invitaciones.')} />
      ) : (
        invitations.length > 0 && <Invitations invitations={invitations} />
      )}
      {(!owned || !shared) && (
        <ProjectError href={dashboard} message={t('No pudimos cargar todos tus proyectos.')} />
      )}
      {owned?.length === 0 && shared?.length === 0 && (
        <section className={ui.notice}>
          <FolderGit2 size={27} aria-hidden="true" />
          <div>
            <h2 className={ui.title}>{t('Todavía no tenés proyectos.')}</h2>
            <p>{t('Compartí tu trabajo o sumate a un proyecto con una invitación.')}</p>
          </div>
          <Button asChild>
            <Link href={share}>
              <Plus size={17} aria-hidden="true" />
              {t('Compartir un proyecto')}
            </Link>
          </Button>
        </section>
      )}
      {!!owned?.length && <ProjectList projects={owned} owned />}
      {!!shared?.length && <ProjectList projects={shared} owned={false} />}
      <section className={styles.join}>
        <UsersRound size={24} aria-hidden="true" />
        <div>
          <h2 className={ui.title}>{t('Sumate a un equipo')}</h2>
          <p>{t('Compartí tu código con quien dirige el proyecto para recibir una invitación.')}</p>
        </div>
        <MemberCode
          code={code}
          label={t('Tu código de integrante')}
          copy={t('Copiar código de integrante')}
          copied={t('Código copiado.')}
          fallback={t('Seleccioná el código y copialo manualmente.')}
        />
      </section>
    </div>
  );
}

async function Invitations({ invitations }: { invitations: Invitation[] }) {
  const { t } = await getI18n();
  return (
    <section className={ui.group} aria-labelledby="invitation-title">
      <h2 className={ui.title} id="invitation-title">
        {t('Invitaciones a proyectos')}
      </h2>
      <ul className={`${ui.list} ${styles.invitations}`} role="list">
        {invitations.map((invitation) => (
          <li className={styles.row} key={invitation.project_id}>
            <Mail size={22} aria-hidden="true" />
            <h3>{invitation.title}</h3>
            <div className={ui.actions}>
              <TeamAction
                project={invitation.project_id}
                operation="accept"
                submit={t('Aceptar invitación')}
              />
              <TeamAction
                project={invitation.project_id}
                operation="decline"
                confirmFor={invitation.title}
                submit={t('Rechazar invitación')}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

async function ReviewNote({ reason }: { reason: string }) {
  const { t } = await getI18n();
  return (
    <dl className={styles.reviewNote}>
      <dt>{t('Motivo del rechazo')}</dt>
      <dd>{reason}</dd>
    </dl>
  );
}

function Technologies({ items }: { items: ProjectSummary['project_technologies'] }) {
  if (!items.length) return null;
  return (
    <ul role="list" className={styles.stack}>
      {items.map(({ name }) => (
        <li key={name}>{name}</li>
      ))}
    </ul>
  );
}

async function ProjectList({ projects, owned }: { projects: ProjectSummary[]; owned: boolean }) {
  const { t } = await getI18n();
  const id = owned ? 'owned' : 'shared';
  const Icon = owned ? FolderGit2 : UsersRound;
  return (
    <section className={ui.group} aria-labelledby={id}>
      <h2 className={ui.title} id={id}>
        {owned ? t('Proyectos propios') : t('Proyectos en colaboración')}
      </h2>
      <ul role="list" className={ui.list}>
        {projects.map((entry) => {
          const live = entry.status === 'published' && entry.visibility === 'public';
          const Visibility = entry.visibility === 'public' ? Globe : LockKeyhole;
          const titleId = `project-${entry.id}`;
          return (
            <li key={entry.id} className={styles.row}>
              <span className={styles.projectIcon} data-group={id}>
                <Icon size={21} aria-hidden="true" />
              </span>
              <div className={styles.info}>
                <h3 id={titleId}>
                  {live ? (
                    <Link href={`/projects/${entry.slug}`} prefetch={false}>
                      {entry.title} <ArrowUpRight size={16} aria-hidden="true" />
                      <span className="sr-only"> {t('Ver proyecto')}</span>
                    </Link>
                  ) : (
                    entry.title
                  )}
                </h3>
                <div className={styles.metadata}>
                  <StatusBadge tone={tones[entry.status]}>
                    {t(projectStatusLabels[entry.status])}
                  </StatusBadge>
                  <span>
                    <Visibility size={14} aria-hidden="true" />
                    {t(projectVisibilityLabels[entry.visibility])}
                  </span>
                </div>
                <Technologies items={entry.project_technologies} />
              </div>
              <div className={ui.actions}>
                {owned && (
                  <Button asChild variant="outline" size="sm">
                    <Link
                      href={`${dashboard}?edit=${entry.id}`}
                      prefetch={false}
                      aria-describedby={titleId}
                    >
                      <Pencil size={16} aria-hidden="true" />
                      {t('Editar')}
                    </Link>
                  </Button>
                )}
                <Button asChild variant="secondary" size="sm">
                  <Link
                    href={`${dashboard}?equipo=${entry.id}`}
                    prefetch={false}
                    aria-describedby={titleId}
                  >
                    <UsersRound size={16} aria-hidden="true" />
                    {t('Ver equipo')}
                  </Link>
                </Button>
              </div>
              {entry.rejection_reason && <ReviewNote reason={entry.rejection_reason} />}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

async function ProjectView({ id, edit }: { id: string | string[]; edit: boolean }) {
  const [{ t }, result] = await Promise.all([
    getI18n(),
    typeof id === 'string' && z.uuid().safeParse(id).success ? memberProject(id, edit) : null,
  ]);
  if (result?.status === 'error')
    return (
      <ProjectError
        href={`${dashboard}?${edit ? 'edit' : 'equipo'}=${id}`}
        message={t('No pudimos cargar el proyecto.')}
      />
    );
  if (!result || result.status === 'missing')
    return (
      <FeedbackState
        variant="empty"
        title={t('Proyecto no disponible')}
        description={t('Revisá el enlace o volvé a la lista de tus proyectos.')}
      />
    );
  const { project, logoUrl, coverUrl } = result;
  const links = [
    { url: project.github_url, label: t('Repositorio') },
    { url: project.demo_url, label: t('Demo') },
    { url: project.cta_url, label: project.cta_label },
  ];
  return (
    <section id="proyecto" tabIndex={-1} className={ui.group} aria-labelledby="project-view-title">
      {edit ? (
        <>
          <h2 className={ui.title} id="project-view-title">
            {t('Editar proyecto')}
          </h2>
          {project.rejection_reason && <ReviewNote reason={project.rejection_reason} />}
          <ProjectForm key={project.id} project={project} logoUrl={logoUrl} />
          <ProjectImages project={project} coverUrl={coverUrl} />
        </>
      ) : (
        <div className={styles.teamLayout}>
          <div className={styles.summary}>
            {logoUrl && (
              <div className={styles.previewIcon}>
                <Image src={logoUrl} alt="" fill unoptimized />
              </div>
            )}
            <h2 id="project-view-title">{project.title}</h2>
            <p>{project.description}</p>
            <Technologies items={project.project_technologies} />
            <div className={ui.actions}>
              {links.map(
                ({ url, label }, index) =>
                  url &&
                  label && (
                    <a
                      key={index}
                      className={ui.link}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {label}
                      <ArrowUpRight size={16} aria-hidden="true" />
                      <span className="sr-only">{t('Abre en una pestaña nueva.')}</span>
                    </a>
                  ),
              )}
            </div>
          </div>
          <div className={styles.team}>
            <ProjectTeam
              project={project.id}
              owner={project.owner_id}
              projectName={project.title}
            />
          </div>
        </div>
      )}
    </section>
  );
}

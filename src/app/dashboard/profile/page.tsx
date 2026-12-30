import Image from 'next/image';
import { Suspense } from 'react';
import {
  ArrowUpRight,
  BriefcaseBusiness,
  FolderGit2,
  GitBranch,
  Globe,
  LockKeyhole,
  MapPin,
  Pencil,
  Plus,
  UserRound,
} from 'lucide-react';
import Link from '@/components/localized-link';
import { MemberTicket } from '@/components/member-ticket';
import { ProfilePhoto } from '@/components/profile-photo';
import { Button } from '@/components/ui/button';
import { requireMember } from '@/features/auth/guards';
import { decodeProfileActivities, memberActivities } from '@/features/members/activities';
import { ownMemberTicket, type MemberTicketData } from '@/features/members/directory';
import { languagePath } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import ui from '../campus-sections.module.css';
import { experienceOptions, getSettingsPreferences, profileInterests } from '../profile-data';
import { ProfileEditor } from '../settings/profile-editor';
import { ProfileVisibility } from './profile-visibility';
import styles from './profile.module.css';

export async function generateMetadata() {
  const { t } = await getI18n();
  return {
    title: { absolute: `${t('Mi perfil')} | IGUA.DEV` },
    description: t('Consultá tu perfil de IGUA.DEV y administrá tu foto y visibilidad.'),
  };
}

export default async function Profile({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const [member, { t }] = await Promise.all([requireMember(), getI18n()]);
  const profile = member.profile;

  if (!profile?.onboarded) {
    const { next } = await searchParams;
    return <ProfileEditor member={member} next={typeof next === 'string' ? next : undefined} />;
  }

  const displayName: unknown = profile.display_name;
  const name = typeof displayName === 'string' ? displayName.trim() : '';
  const initials = name
    .split(/\s+/u)
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join('')
    .toLocaleUpperCase();
  const bio = profile.bio?.trim();
  const links = [
    { label: 'GitHub', href: profile.github_url, Icon: GitBranch },
    { label: 'LinkedIn', href: profile.linkedin_url, Icon: BriefcaseBusiness },
    { label: t('Sitio web'), href: profile.website, Icon: Globe },
  ].flatMap(({ href, ...link }) =>
    typeof href === 'string' && /^https?:\/\//i.test(href) ? [{ ...link, href }] : [],
  );

  const [ticket, preferences, interests] = await Promise.all([
    ownMemberTicket(member.user.id).catch(() => null),
    getSettingsPreferences(member),
    profileInterests(member),
  ]);
  const pending = !!preferences?.deletion_requested_at;
  const activities = preferences
    ? decodeProfileActivities(
        preferences.activities,
        preferences.other_activity,
        preferences.activity_order,
      ).map((item) =>
        item.kind === 'custom'
          ? item.value
          : t(memberActivities.find((option) => option.value === item.value)?.label ?? item.value),
      )
    : [];
  const topics = interests?.filter((item) => item.selected).map((item) => t(item.name));
  const experience = experienceOptions(t).find((item) => item.value === profile.experience)?.label;
  const edit = '/dashboard/settings?tab=perfil';

  return (
    <div className={ui.page}>
      <header className={ui.heading}>
        <h1>{t('Mi perfil')}</h1>
        <Button variant="outline" size="sm" asChild>
          <Link href={edit}>
            <Pencil size={16} aria-hidden="true" />
            {t('Editar perfil')}
          </Link>
        </Button>
      </header>
      <div className={styles.layout}>
        <section className={styles.identity} aria-labelledby="profile-name">
          <div className={styles.person}>
            <Suspense
              fallback={
                <span className={styles.avatar}>
                  <AvatarFace initials={initials} />
                </span>
              }
            >
              <ProfileAvatar
                client={member.client}
                avatarPath={profile.avatar_path}
                initials={initials}
              />
            </Suspense>
            <div>
              <h2 id="profile-name">{name || t('Datos del perfil')}</h2>
              {profile.city && (
                <p className={styles.location}>
                  <MapPin size={16} aria-hidden="true" />
                  <span>{profile.city}</span>
                </p>
              )}
            </div>
          </div>
          {bio ? (
            <p className={styles.bio}>{bio}</p>
          ) : (
            <Link className={ui.link} href={edit + '#bio'}>
              <Plus size={16} aria-hidden="true" />
              {t('Agregar una descripción')}
            </Link>
          )}
          {links.length ? (
            <ul className={styles.links} role="list" aria-label={t('Enlaces')}>
              {links.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    <Icon size={16} aria-hidden="true" />
                    {label}
                    <ArrowUpRight size={14} aria-hidden="true" />
                    <span className="sr-only">{t('Abre en una pestaña nueva.')}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <Link className={ui.link} href={edit + '#github_url'}>
              <Plus size={16} aria-hidden="true" />
              {t('Agregar enlaces')}
            </Link>
          )}
        </section>

        <aside id="directorio" className={styles.directory} aria-labelledby="preview-heading">
          <div className={ui.bar}>
            <h2 id="preview-heading" className={ui.title}>
              {t('Vista previa del directorio')}
            </h2>
            {pending ? (
              <LockKeyhole size={18} aria-label={t('Perfil privado')} />
            ) : preferences ? (
              <ProfileVisibility publicProfile={!!profile.public_profile} />
            ) : null}
          </div>
          <p className={styles.muted}>
            {pending
              ? t('Tu perfil seguirá privado mientras se procesa la solicitud de eliminación.')
              : profile.public_profile
                ? t('Tu tarjeta es visible en el directorio.')
                : t('Solo vos ves esta vista previa. Tu perfil sigue privado.')}
          </p>
          {ticket ? <MemberTicket member={ticket} /> : <ProfileError />}
          <Link href="/members" className={ui.link}>
            {t('Ver el directorio')}
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </aside>

        <div className={styles.details}>
          <section className={ui.group} aria-labelledby="member-activities">
            <h2 className={ui.title} id="member-activities">
              {t('Actividades e intereses')}
            </h2>
            <p className={styles.muted}>
              <LockKeyhole size={15} aria-hidden="true" />
              {t('Estos datos no se muestran en el directorio.')}
            </p>
            <dl className={styles.facts}>
              {experience && (
                <div>
                  <dt>{t('Tu experiencia')}</dt>
                  <dd>{experience}</dd>
                </div>
              )}
              {!!activities.length && (
                <div>
                  <dt>{t('Actividades')}</dt>
                  <dd>
                    <ul role="list" className={styles.tags}>
                      {activities.map((label, index) => (
                        <li key={index}>
                          {label}
                          {index === 0 && <span>{t('Principal')}</span>}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
              {!!topics?.length && (
                <div>
                  <dt>{t('Intereses')}</dt>
                  <dd>
                    <ul role="list" className={styles.tags}>
                      {topics.map((topic) => (
                        <li key={topic}>{topic}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
            </dl>
            {!preferences || !interests ? (
              <ProfileError />
            ) : (
              !activities.length &&
              !topics?.length && (
                <Link className={ui.link} href={edit + '#actividades'}>
                  <Plus size={16} aria-hidden="true" />
                  {t('Agregar actividades e intereses')}
                </Link>
              )
            )}
          </section>
          {ticket && <PublishedProjects projects={ticket.projects} />}
        </div>
      </div>
    </div>
  );
}

async function ProfileError() {
  const { t, language } = await getI18n();
  return (
    <p className={styles.muted} role="alert">
      {t('No pudimos cargar este espacio.')}
      <a className={ui.link} href={languagePath(language, '/dashboard/profile')}>
        {t('Volver a intentar')}
      </a>
    </p>
  );
}

async function ProfileAvatar({
  client,
  avatarPath,
  initials,
}: {
  client: Awaited<ReturnType<typeof requireMember>>['client'];
  avatarPath?: string | null;
  initials: string;
}) {
  const { data } = avatarPath
    ? await client.storage.from('avatars').createSignedUrl(avatarPath, 3600)
    : { data: null };

  return (
    <ProfilePhoto savedPhoto={data?.signedUrl} className={styles.avatar}>
      <AvatarFace initials={initials} photo={data?.signedUrl} />
    </ProfilePhoto>
  );
}

function AvatarFace({ initials, photo }: { initials: string; photo?: string }) {
  return (
    <span className={styles.avatarFace} aria-hidden="true">
      {photo ? (
        <Image src={photo} width={104} height={104} alt="" unoptimized />
      ) : (
        initials || <UserRound size={28} />
      )}
    </span>
  );
}

async function PublishedProjects({ projects }: { projects: MemberTicketData['projects'] }) {
  const { t } = await getI18n();
  return (
    <section className={ui.group} aria-labelledby="profile-projects-title">
      <div className={ui.bar}>
        <h2 className={ui.title} id="profile-projects-title">
          {t('Proyectos publicados')}
        </h2>
        <Link className={ui.link} href="/dashboard/projects">
          {t('Mis proyectos')}
        </Link>
      </div>
      {projects.length ? (
        <ul className={ui.list} role="list">
          {projects.map(({ slug, title }) => (
            <li key={slug}>
              <Link className={styles.project} href={'/projects/' + slug}>
                <FolderGit2 size={18} aria-hidden="true" />
                <span>{title}</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Link className={styles.project} href="/dashboard/projects?tab=compartir">
          <Plus size={18} aria-hidden="true" />
          <span>{t('Compartir un proyecto')}</span>
        </Link>
      )}
    </section>
  );
}

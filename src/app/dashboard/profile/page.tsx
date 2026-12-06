import Image from 'next/image';
import { Suspense } from 'react';
import {
  ArrowUpRight,
  BriefcaseBusiness,
  GitBranch,
  Globe,
  MapPin,
  Pencil,
  UserRound,
} from 'lucide-react';
import Link from '@/components/localized-link';
import { ProfilePhoto } from '@/components/profile-photo';
import { Button } from '@/components/ui/button';
import { requireMember } from '@/features/auth/guards';
import { ownMemberTicket } from '@/features/members/directory';
import { getI18n } from '@/lib/i18n/server';
import { CampusBanner } from '../campus-banner';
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

  return (
    <>
      <CampusBanner section="profile" title={t('Mi perfil')}>
        <Button variant="outline" size="sm" asChild>
          <Link href="/dashboard/settings?tab=perfil">
            <Pencil size={16} data-icon="inline-start" aria-hidden="true" />
            {t('Editar perfil')}
          </Link>
        </Button>
      </CampusBanner>

      <div className={styles.layout}>
        <section className={styles.panel} aria-labelledby="profile-name">
          <div className={styles.identity}>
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
            <div className={styles.identityText}>
              <h2 id="profile-name">{name || t('Datos del perfil')}</h2>
              {profile.city && (
                <p className={styles.location}>
                  <MapPin size={16} aria-hidden="true" />
                  <span>{profile.city}</span>
                </p>
              )}
            </div>
          </div>
          <div className={styles.details}>
            <div className={styles.detail}>
              <h3>{t('Sobre mí')}</h3>
              <p className={bio ? styles.bio : styles.muted}>
                {bio || t('Todavía no agregaste una descripción.')}
              </p>
            </div>
            <div className={styles.detail}>
              <h3>{t('Enlaces')}</h3>
              {links.length ? (
                <ul className={styles.socialLinks} role="list">
                  {links.map(({ label, href, Icon }) => (
                    <li key={label}>
                      <a href={href} target="_blank" rel="noreferrer">
                        <Icon size={16} aria-hidden="true" />
                        <span>
                          {label}
                          <span className="sr-only"> {t('Abre en una pestaña nueva.')}</span>
                        </span>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.muted}>{t('Todavía no agregaste enlaces.')}</p>
              )}
            </div>
          </div>
        </section>
        <div className={styles.column}>
          <section
            className={`${styles.panel} ${styles.visibility}`}
            aria-labelledby="profile-visibility-title"
          >
            <div className={styles.visibilityHeading}>
              <h2 id="profile-visibility-title">{t('Visibilidad del perfil')}</h2>
              <ProfileVisibility publicProfile={profile.public_profile} />
            </div>
            <p className={styles.muted}>
              {t(
                'El directorio puede mostrar tu nombre, ciudad, descripción, GitHub y proyectos publicados si tu perfil es público.',
              )}
            </p>
          </section>
          <Suspense fallback={null}>
            <PublishedProjects memberId={member.user.id} heading={t('Proyectos publicados')} />
          </Suspense>
        </div>
      </div>
    </>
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

async function PublishedProjects({ memberId, heading }: { memberId: string; heading: string }) {
  const ticket = await ownMemberTicket(memberId).catch(() => null);
  if (!ticket?.projects.length) return null;

  return (
    <section
      className={`${styles.panel} ${styles.projects}`}
      aria-labelledby="profile-projects-title"
    >
      <h2 id="profile-projects-title">{heading}</h2>
      <ul className={styles.projectLinks} role="list">
        {ticket.projects.map(({ slug, title }) => (
          <li key={slug}>
            <Link href={'/projects/' + slug}>
              <span>{title}</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

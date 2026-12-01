import Image from 'next/image';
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
import { Card, CardContent } from '@/components/ui/card';
import { requireMember } from '@/features/auth/guards';
import { ownMemberTicket } from '@/features/members/directory';
import { getI18n } from '@/lib/i18n/server';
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

  const [{ data: avatar }, ticket] = await Promise.all([
    profile.avatar_path
      ? member.client.storage.from('avatars').createSignedUrl(profile.avatar_path, 3600)
      : { data: null },
    ownMemberTicket(member.user.id).catch(() => null),
  ]);
  const displayName: unknown = profile.display_name;
  const name = typeof displayName === 'string' ? displayName.trim() : '';
  const initials = name
    .split(/\s+/u)
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join('')
    .toLocaleUpperCase();
  const bio = profile.bio?.trim();
  const projects = ticket?.projects ?? [];
  const links = [
    { label: 'GitHub', href: profile.github_url, Icon: GitBranch },
    { label: 'LinkedIn', href: profile.linkedin_url, Icon: BriefcaseBusiness },
    { label: t('Sitio web'), href: profile.website, Icon: Globe },
  ].flatMap(({ href, ...link }) =>
    typeof href === 'string' && /^https?:\/\//i.test(href) ? [{ ...link, href }] : [],
  );

  return (
    <>
      <header className={styles.profileHeader}>
        <div className={styles.cover} aria-hidden="true">
          <Image
            src="/campus/community.webp"
            fill
            alt=""
            sizes="(max-width: 56rem) calc(100vw - 2rem), 75vw"
            loading="eager"
          />
        </div>
        <div className={styles.visibilityCorner}>
          <ProfileVisibility publicProfile={profile.public_profile} />
        </div>
        <div className={styles.identity}>
          <ProfilePhoto savedPhoto={avatar?.signedUrl} className={styles.avatar}>
            <span className={styles.avatarFace} aria-hidden="true">
              {avatar?.signedUrl ? (
                <Image src={avatar.signedUrl} width={104} height={104} alt="" unoptimized />
              ) : (
                initials || <UserRound size={28} />
              )}
            </span>
          </ProfilePhoto>
          <div className={styles.identityText}>
            <h1>{name || t('Mi perfil')}</h1>
            {profile.city && (
              <span className={styles.location}>
                <MapPin size={16} aria-hidden="true" />
                <span>{profile.city}</span>
              </span>
            )}
          </div>
          <Button variant="outline" size="sm" className={styles.editAction} asChild>
            <Link href="/dashboard/settings?tab=perfil">
              <Pencil size={16} data-icon="inline-start" aria-hidden="true" />
              {t('Editar perfil')}
            </Link>
          </Button>
        </div>
      </header>

      <div className={styles.layout}>
        <div className={styles.column}>
          <section className={styles.section} aria-labelledby="profile-about-title">
            <h2 id="profile-about-title">{t('Sobre mí')}</h2>
            <Card>
              <CardContent>
                <p className={bio ? styles.bio : styles.empty}>
                  {bio || t('Todavía no agregaste una descripción.')}
                </p>
              </CardContent>
            </Card>
          </section>
          {projects.length > 0 && (
            <section className={styles.section} aria-labelledby="profile-projects-title">
              <h2 id="profile-projects-title">{t('Proyectos publicados')}</h2>
              <Card className={styles.linkCard}>
                <ul className={styles.links} role="list">
                  {projects.map(({ slug, title }) => (
                    <li key={slug}>
                      <Link href={'/projects/' + slug} className={styles.projectLink}>
                        <span>{title}</span>
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </Card>
            </section>
          )}
        </div>
        <section className={styles.section} aria-labelledby="profile-links-title">
          <h2 id="profile-links-title">{t('Enlaces')}</h2>
          {links.length ? (
            <Card className={styles.linkCard}>
              <ul className={styles.links} role="list">
                {links.map(({ label, href, Icon }) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noreferrer" className={styles.externalLink}>
                      <Icon size={17} aria-hidden="true" />
                      <span>
                        {label}
                        <span className="sr-only"> {t('Abre en una pestaña nueva.')}</span>
                      </span>
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </Card>
          ) : (
            <Card>
              <CardContent>
                <p className={styles.empty}>{t('Todavía no agregaste enlaces.')}</p>
              </CardContent>
            </Card>
          )}
        </section>
      </div>
    </>
  );
}

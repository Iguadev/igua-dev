import { ArrowRight } from 'lucide-react';
import Link from '@/components/localized-link';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { projectArtworkPath } from '@/features/projects/image';
import { projectCoverUrls, projects } from '@/lib/data';
import { languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { CommunityProjectDeck } from './community-project-deck';
import styles from './community-projects.module.css';

export function CommunityProjectsSkeleton({ label }: { label: string }) {
  return (
    <div className={styles.loading} role="status" aria-label={label}>
      <Skeleton aria-hidden="true" />
      <Skeleton aria-hidden="true" />
      <Skeleton aria-hidden="true" />
    </div>
  );
}

export async function CommunityProjects() {
  const [{ t, language }, all] = await Promise.all([getI18n(), projects().catch(() => null)]);
  if (!all?.length) {
    const share = new URLSearchParams({ next: '/dashboard/projects?tab=compartir' });
    return (
      <div className={styles.notice}>
        <h3>
          {all ? t('Compartí lo que estás construyendo.') : t('No pudimos cargar los proyectos.')}
        </h3>
        <Button asChild variant="outline">
          <Link href={all ? `/login?${share}` : '/projects'}>
            {all ? t('Compartir mi proyecto') : t('Ver proyectos')}
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </Button>
      </div>
    );
  }

  const featured = all.slice(0, 5);
  const covers = await projectCoverUrls(featured);
  const number = new Intl.NumberFormat(languageTags[language]);

  return (
    <CommunityProjectDeck
      projects={featured.map((project, index) => {
        const artwork = projectArtworkPath(project);
        return {
          id: project.id,
          slug: project.slug,
          title: project.title,
          cover: artwork ? covers.get(artwork) : undefined,
          position: t('{actual} de {total}')
            .replace('{actual}', number.format(index + 1))
            .replace('{total}', number.format(featured.length)),
        };
      })}
      labels={{
        gallery: t('Hecho por la comunidad.'),
        carousel: t('Carrusel'),
        project: t('Proyectos'),
        next: t('Proyecto siguiente'),
        previous: t('Proyecto anterior'),
      }}
    />
  );
}

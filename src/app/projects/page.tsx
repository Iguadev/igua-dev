import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { notFound } from 'next/navigation';
import Link from '@/components/localized-link';
import { ProjectArtwork } from '@/components/project-artwork';
import { PublicPageMotion } from '@/components/public-page-motion';
import { Button } from '@/components/ui/button';
import { languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { localizeMetadata } from '@/lib/seo';
import { PageIntro, EmptyState } from '@/components/sections';
import { projectCoverUrls, projectsPerPage, publicProjectPage } from '@/lib/data';
import styles from './projects-index.module.css';

const pageMetadata = {
  title: 'Proyectos de la comunidad',
  description: 'Ideas, experimentos y productos hechos por la comunidad IGUA.DEV.',
};

type ProjectsPageProps = { searchParams: Promise<{ page?: string | string[] }> };

function pageNumber(value: string | string[] | undefined) {
  return typeof value === 'string' && /^[1-9]\d{0,5}$/.test(value) ? Number(value) : 1;
}

function pageHref(page: number) {
  return page === 1 ? '/projects' : `/projects?page=${page}`;
}

export async function generateMetadata({ searchParams }: ProjectsPageProps) {
  const [{ language }, query] = await Promise.all([getI18n(), searchParams]);
  return localizeMetadata(
    { ...pageMetadata, alternates: { canonical: pageHref(pageNumber(query.page)) } },
    language,
  );
}

export default async function Projects({ searchParams }: ProjectsPageProps) {
  const [{ t, language }, query] = await Promise.all([getI18n(), searchParams]);
  const page = pageNumber(query.page);
  const { items, total } = await publicProjectPage(page);
  if (page > 1 && items.length === 0) notFound();

  const covers = await projectCoverUrls(items);
  const totalPages = Math.ceil(total / projectsPerPage);
  const number = new Intl.NumberFormat(languageTags[language]);

  return (
    <PublicPageMotion className={`container page-content ${styles.page}`}>
      <PageIntro title={t('De una idea a algo que existe.')}>
        <p>
          {t(
            'Un espacio para mostrar lo que hacemos, compartir aprendizajes y encontrar a la próxima persona con quien construir.',
          )}
        </p>
      </PageIntro>
      {items.length ? (
        <div className={styles.grid}>
          {items.map(({ id, slug, title, cover_path }, index) => (
            <article
              key={id}
              className={styles.card}
              data-tone={(index + (page - 1) * projectsPerPage) % 3}
              data-scroll-motion="card"
            >
              <Link
                className={styles.tile}
                href={`/projects/${slug}`}
                aria-labelledby={`project-${id}-title`}
              >
                <ProjectArtwork
                  cover={cover_path ? covers.get(cover_path) : null}
                  label={t('Proyectos')}
                />
                <div className={styles.caption}>
                  <h2 id={`project-${id}-title`} title={title}>
                    {title}
                  </h2>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </div>
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState kind="projects" />
      )}
      {totalPages > 1 && (
        <nav className={styles.pagination} aria-label={t('Páginas de proyectos')}>
          {page > 1 && (
            <Button asChild variant="outline" className={styles.previous}>
              <Link href={pageHref(page - 1)} rel="prev">
                <ArrowLeft size={16} aria-hidden="true" />
                {t('Anterior')}
              </Link>
            </Button>
          )}
          <span className={styles.position} aria-current="page">
            {t('Página {actual} de {total}')
              .replace('{actual}', number.format(page))
              .replace('{total}', number.format(totalPages))}
          </span>
          {page < totalPages && (
            <Button asChild variant="outline" className={styles.next}>
              <Link href={pageHref(page + 1)} rel="next">
                {t('Siguiente')}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </Button>
          )}
        </nav>
      )}
    </PublicPageMotion>
  );
}

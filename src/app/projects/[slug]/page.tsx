import { cache } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowUpRight, CodeXml, Globe, Layers3 } from 'lucide-react';
import { getI18n } from '@/lib/i18n/server';
import { pick } from '@/lib/i18n/routing';
import { localizeMetadata, projectEntities } from '@/lib/seo';
import { notFound } from 'next/navigation';
import { db } from '@/lib/supabase/server';
import { projectCoverUrls } from '@/lib/data';
import { JsonLd } from '@/components/json-ld';
import { PublicPageMotion } from '@/components/public-page-motion';
import Link from '@/components/localized-link';
import styles from './project-detail.module.css';
const getProject = cache(async (slug: string) => {
  const client = await db();
  if (!client) return null;
  const { data, error } = await client
    .from('projects')
    .select('*,project_technologies(name)')
    .eq('slug', slug)
    .eq('status', 'published')
    .eq('visibility', 'public')
    .maybeSingle();
  if (error) throw new Error('Could not load project');
  return data;
});
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const [{ t, language }, { slug }] = await Promise.all([getI18n(), params]);
  const project = await getProject(slug);
  return localizeMetadata(
    {
      title: project?.title || t('Proyecto no encontrado'),
      description: project?.description.slice(0, 160),
      alternates: { canonical: `/projects/${slug}` },
      ...(project ? {} : { robots: { index: false, follow: true } }),
    },
    language,
  );
}
export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const [{ t, language }, { slug }] = await Promise.all([getI18n(), params]);
  const project = await getProject(slug);
  if (!project) notFound();
  const images = await projectCoverUrls([project]);
  const logo = project.logo_path ? images.get(project.logo_path) : null;
  const cover = project.cover_path ? images.get(project.cover_path) : null;
  const technologies: { name: string }[] = project.project_technologies ?? [];
  const links = [
    { href: project.cta_url, label: project.cta_label || t('Abrir enlace'), Icon: Globe },
    { href: project.demo_url, label: t('Visitar el sitio'), Icon: Globe },
    { href: project.github_url, label: t('Ver repositorio'), Icon: CodeXml },
  ].filter(({ href, label }) => Boolean(href) && Boolean(label));
  const showSidebar = links.length > 0 || technologies.length > 0;
  return (
    <PublicPageMotion
      as="article"
      className={`container page-content ${styles.project}`}
      aria-labelledby="project-title"
    >
      <JsonLd data={projectEntities(language, project)} />
      <Link href="/projects" className={styles.back}>
        <ArrowLeft size={18} aria-hidden="true" />
        {t('Volver a proyectos')}
      </Link>
      <div className={`${styles.layout}${showSidebar ? ` ${styles.withSidebar}` : ''}`}>
        <div className={styles.main}>
          <header className={styles.header} data-public-enter>
            {logo && (
              <div className={styles.logo}>
                <Image
                  src={logo}
                  alt={`${t('Logo del proyecto')} ${project.title}`}
                  fill
                  unoptimized
                  loading="eager"
                />
              </div>
            )}
            <h1 id="project-title">{project.title}</h1>
          </header>
          {cover && (
            <div className={styles.cover} data-scroll-motion>
              <Image
                src={cover}
                alt={`${t('Captura del proyecto')} ${project.title}`}
                fill
                unoptimized
                loading="eager"
                fetchPriority="high"
              />
            </div>
          )}
          <section className={styles.overview} aria-labelledby="project-overview" data-scroll-motion>
            <h2 id="project-overview">{t('Sobre el proyecto')}</h2>
            {language !== 'es' && (
              <p className={styles.languageNote}>
                {pick(language, {
                  es: '',
                  pt: 'Os detalhes do projeto são compartilhados pelos criadores no idioma original.',
                  en: 'Project details are shared by their creators in the original language.',
                })}
              </p>
            )}
            <p className={styles.description}>{project.description}</p>
          </section>
        </div>
        {showSidebar && (
          <aside className={styles.sidebar} aria-labelledby="project-sidebar" tabIndex={0}>
            <h2 id="project-sidebar">{t('Ficha del proyecto')}</h2>
            {links.length > 0 && (
              <ul className={styles.links} role="list">
                {links.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.link}
                    >
                      <span className={styles.icon} aria-hidden="true">
                        <Icon size={19} />
                      </span>
                      <span className={styles.linkBody}>
                        <span>{label}</span>
                        <span className={styles.domain}>{URL.parse(href)?.hostname}</span>
                      </span>
                      <ArrowUpRight size={17} className={styles.external} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {technologies.length > 0 && (
              <section className={styles.technologySection} aria-labelledby="project-technologies">
                <h3 id="project-technologies">
                  <Layers3 size={18} aria-hidden="true" />
                  {t('Tecnologías')}
                </h3>
                <ul className={styles.technologies} role="list">
                  {technologies.map(({ name }) => (
                    <li key={name} className="badge">
                      {name}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        )}
      </div>
    </PublicPageMotion>
  );
}

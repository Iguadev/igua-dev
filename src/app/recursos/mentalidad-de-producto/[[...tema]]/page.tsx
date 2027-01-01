import { ArrowLeft, ArrowRight } from 'lucide-react';
import { notFound } from 'next/navigation';
import Link from '@/components/localized-link';
import {
  articlePath,
  articles,
  guideArticle,
  guideNavigation,
  guidePages,
  guidePath,
  pillarIndexes,
} from '@/features/resources/product-mindset';
import { getI18n } from '@/lib/i18n/server';
import { localizeMetadata } from '@/lib/seo';
import { slugify } from '@/lib/utils';
import { ArticleContents } from './article-contents';
import { GuideSidebar } from './guide-sidebar';
import styles from './reading.module.css';

type Props = { params: Promise<{ tema?: string[] }> };
const [overview, ...topics] = articles;

function findArticle({ tema }: { tema?: string[] }) {
  const article = guideArticle(tema);
  if (!article) notFound();
  return article;
}

export async function generateMetadata({ params }: Props) {
  const [route, { language, t }] = await Promise.all([params, getI18n()]);
  const article = findArticle(route);
  return localizeMetadata(
    {
      title: article.slug ? `${t(article.title)} · ${t(overview.title)}` : overview.title,
      description: article.description,
      alternates: { canonical: articlePath(article.slug) },
    },
    language,
  );
}

function PillarIndex({
  index,
  t,
}: {
  index: (typeof pillarIndexes)[number];
  t: (source: string) => string;
}) {
  return (
    <section id="articulos" aria-labelledby="article-index" tabIndex={-1}>
      <h2 id="article-index">{t(index.heading)}</h2>
      <div className={styles.groups}>
        {index.groups.map((group) => (
          <div key={group.title}>
            <h3>{t(group.title)}</h3>
            <ul role="list">
              {group.articles.map(({ slug, title }) => (
                <li key={slug}>
                  <Link href={articlePath(slug)}>
                    {t(title)}
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export default async function ProductMindset({ params }: Props) {
  const [route, { t }] = await Promise.all([params, getI18n()]);
  const article = findArticle(route);
  const position = guidePages.indexOf(article);
  const previous = guidePages[position - 1];
  const next = guidePages[position + 1];
  const index = pillarIndexes.find(({ slug }) => slug === route.tema?.[0]);
  const parent =
    route.tema?.length === 2 && index ? topics.find(({ slug }) => slug === index.slug) : undefined;
  const related = article.related
    ? guidePages.filter(({ slug }) => article.related?.includes(slug))
    : topics.filter(({ slug }) => slug !== article.slug);
  const indexHref = parent && `${articlePath(parent.slug)}#articulos`;
  // Keep fragment links stable when readers change the language.
  const sections = article.sections.map((section) => ({
    ...section,
    id: slugify(section.heading),
    title: t(section.heading),
  }));
  const furtherReading = {
    id: 'lecturas-relacionadas',
    title: article.slug ? t('Para seguir leyendo') : t('Cinco miradas sobre un producto'),
  };
  const reference = 'https://www.techrebel.world/es/product/mindset';
  return (
    <div className={`container page-content ${styles.reader}`} data-public-theme="graphite">
      <GuideSidebar
        key={article.slug}
        currentSlug={article.slug}
        guidePath={guidePath}
        label={t('En esta guía')}
        resources={t('Recursos')}
        introduction={t('Introducción')}
        pillars={guideNavigation(t)}
      />
      <ArticleContents
        key={`contents-${article.slug}`}
        label={t('En esta página')}
        links={[
          ...(index && !parent ? [{ id: 'articulos', title: t(index.heading) }] : []),
          ...sections.map(({ id, title }) => ({ id, title })),
          furtherReading,
        ]}
      />
      <article className={styles.article} data-subtopic={parent ? true : undefined}>
        <header>
          {article.slug ? (
            <Link className={styles.context} href={guidePath}>
              {t(overview.title)}
            </Link>
          ) : (
            <span className={styles.context}>{t('Guía de IGUA.DEV')}</span>
          )}
          {parent && indexHref && (
            <>
              <span className={styles.separator} aria-hidden="true">
                {' '}
                /{' '}
              </span>
              <Link className={styles.context} href={indexHref}>
                {t(parent.title)}
              </Link>
            </>
          )}
          <h1>{t(article.title)}</h1>
          <p className={styles.lead}>{t(article.intro)}</p>
        </header>
        {index && !parent && <PillarIndex index={index} t={t} />}
        {sections.map((section) => (
          <section key={section.id} id={section.id} tabIndex={-1}>
            <h2>{section.title}</h2>
            {section.paragraphs.map((text) => (
              <p key={text}>{t(text)}</p>
            ))}
            {section.source && (
              <a className={styles.reading} href={section.source.url}>
                {section.source.label}
              </a>
            )}
          </section>
        ))}
        <section id={furtherReading.id} className={styles.related} tabIndex={-1}>
          <h2>{furtherReading.title}</h2>
          {related.map(({ slug, title, description }) => (
            <Link href={articlePath(slug)} key={slug}>
              <strong>{t(title)}</strong>
              <span>{t(description)}</span>
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          ))}
          {index && indexHref && (
            <Link className={styles.return} href={indexHref}>
              <ArrowLeft size={16} aria-hidden="true" />
              {t(index.backLabel)}
            </Link>
          )}
        </section>
        <footer>
          <nav className={styles.pagination} aria-label={t('Navegación entre artículos')}>
            {previous && (
              <Link rel="prev" href={articlePath(previous.slug)}>
                <span>
                  <ArrowLeft size={17} aria-hidden="true" />
                  {t('Artículo anterior')}
                </span>
                <strong>{previous.slug ? t(previous.title) : t('Introducción')}</strong>
              </Link>
            )}
            {next && (
              <Link rel="next" href={articlePath(next.slug)}>
                <span>
                  {t('Artículo siguiente')}
                  <ArrowRight size={17} aria-hidden="true" />
                </span>
                <strong>{t(next.title)}</strong>
              </Link>
            )}
          </nav>
          <div className={styles.source}>
            {t('Esta guía se inspira en')}{' '}
            <a href={article.slug ? `${reference}/${article.ref}` : reference}>
              Product Mindset · Tech Rebel
            </a>
            .
          </div>
        </footer>
      </article>
    </div>
  );
}

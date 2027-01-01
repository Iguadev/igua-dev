import { getI18n } from '@/lib/i18n/server';
import { languagePath, pick } from '@/lib/i18n/routing';
import { JsonLd } from '@/components/json-ld';
import { itemListEntities, localizeMetadata } from '@/lib/seo';
import { productGuide } from '@/features/resources/product-mindset';
import {
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  Bookmark,
  Blocks,
  ChevronDown,
  CloudUpload,
  GitBranch,
  LayoutGrid,
  ListFilter,
  Network,
  Search,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { resourceCatalog } from '@/lib/data';
import { pollarPublishableKey, productionSiteUrl, supabaseConfig } from '@/lib/env';
import { ResourceSaveButton } from '@/components/resource-save-button';
import { savedResources } from '@/features/resources/saved';
import {
  findResources,
  resourceCategories,
  type ResourceCategory,
} from '@/features/resources/catalog';
import { ResourceSearch } from './resource-search';
import styles from './resource-library.module.css';

const pageMetadata = {
  title: 'Recursos para aprender y construir',
  description:
    'Tutoriales, guías y documentación de Codex, Cursor, Claude Code, skills.sh, Vercel, GitHub y Stellar. Una biblioteca de referencias para la comunidad IGUA.DEV.',
  alternates: { canonical: '/recursos' },
};
export async function generateMetadata() {
  const { language } = await getI18n();
  return localizeMetadata(pageMetadata, language);
}
const icons = {
  product: BookOpen,
  ai: Terminal,
  agents: Blocks,
  deploy: CloudUpload,
  git: GitBranch,
  blockchain: Network,
  security: ShieldCheck,
} satisfies Record<ResourceCategory, typeof Terminal>;
function filterUrl(category: string, query: string) {
  const params = new URLSearchParams();
  if (category !== 'all') params.set('tema', category);
  if (query) params.set('q', query);
  return `/recursos${params.size ? `?${params}` : ''}`;
}

export default async function ResourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; tema?: string | string[] }>;
}) {
  const [{ t, language }, params, catalog, saved] = await Promise.all([
    getI18n(),
    searchParams,
    resourceCatalog(),
    savedResources(),
  ]);
  const guide = productGuide(language);
  const resources = [guide, ...catalog];
  const query = typeof params.q === 'string' ? params.q.trim().slice(0, 100) : '';
  const activeTopic =
    resourceCategories.find((item) => item.id === params.tema) ?? resourceCategories[0];
  const category = activeTopic.id;
  const selected = findResources(query, category, t, language, resources);
  const filtered = !!query || category !== 'all';
  const savedIds = new Set<string>(saved.ids);
  const newTabLabel = t('Abrir recurso en una pestaña nueva.');
  const suggestions = findResources('', category, t, language, resources).map(
    ({ id, title, provider, url }) => ({ id, title: t(title), provider, url }),
  );
  const canSignIn = Boolean(supabaseConfig() && pollarPublishableKey());
  const signInHref = languagePath(
    language,
    `/login?next=${encodeURIComponent(languagePath(language, filterUrl(category, query)))}`,
  );
  const topicCounts = new Map<string, number>([['all', resources.length]]);
  for (const resource of resources) {
    topicCounts.set(resource.category, (topicCounts.get(resource.category) ?? 0) + 1);
  }
  const topicsLabel = t('Temas de recursos');
  const topicNav = (
    <nav aria-label={topicsLabel} className={styles.topics}>
      {resourceCategories.map(({ id, label }) => {
        const Icon = id === 'all' ? LayoutGrid : icons[id];
        return (
          <a
            key={id}
            href={languagePath(language, filterUrl(id, query))}
            aria-current={category === id ? 'page' : undefined}
          >
            <Icon size={16} strokeWidth={1.65} aria-hidden="true" />
            <span>{t(label)}</span>
            <span className={styles.topicCount}>{topicCounts.get(id) ?? 0}</span>
          </a>
        );
      })}
    </nav>
  );

  return (
    <div className={`container page-content ${styles.library}`} data-public-theme="graphite">
      <JsonLd
        data={itemListEntities(
          language,
          '/recursos',
          t('Recursos para aprender y construir'),
          selected.map((resource) => ({
            name: t(resource.title),
            url: new URL(resource.url, productionSiteUrl).href,
          })),
        )}
      />
      <h1 className="sr-only">{t('Recursos')}</h1>
      <div className={styles.discovery}>
        <ResourceSearch
          key={`${category}:${query}`}
          action={languagePath(language, '/recursos')}
          query={query}
          category={category}
          label={t('Buscar recursos')}
          placeholder={t('Codex, Git, seguridad…')}
          submitLabel={t('Buscar')}
          openLabel={t('Abrir paleta de recursos')}
          closeLabel={t('Cerrar')}
          suggestions={suggestions}
          suggestionsLabel={t('Recursos sugeridos')}
          newTabLabel={newTabLabel}
        />
      </div>

      <div className={styles.catalog}>
        <aside className={styles.sidebar}>
          <h2>{topicsLabel}</h2>
          {topicNav}
        </aside>
        <details className={styles.mobileTopics} key={`${category}:${query}`}>
          <summary>
            <ListFilter size={17} aria-hidden="true" />
            <span>{topicsLabel}</span>
            <span className={styles.activeTopic}>{t(activeTopic.label)}</span>
            <ChevronDown size={16} className={styles.topicChevron} aria-hidden="true" />
          </summary>
          {topicNav}
        </details>
        <section aria-labelledby="resource-results-title">
          <div className={styles.resultsBar}>
            <h2 id="resource-results-title">
              {selected.length}{' '}
              {pick(language, {
                es: selected.length === 1 ? 'recurso' : 'recursos',
                pt: selected.length === 1 ? 'recurso' : 'recursos',
                en: selected.length === 1 ? 'resource' : 'resources',
              })}
            </h2>
            <div className={styles.resultActions}>
              {filtered && selected.length > 0 && (
                <a className={styles.reset} href={languagePath(language, '/recursos')}>
                  {t('Limpiar búsqueda y filtros')}
                </a>
              )}
              {saved.status === 'available' && (
                <Button asChild variant="outline" size="sm">
                  <a href={languagePath(language, '/dashboard/resources')}>
                    <Bookmark data-icon="inline-start" aria-hidden="true" />
                    {t('Recursos guardados')}
                  </a>
                </Button>
              )}
            </div>
          </div>
          {saved.status === 'unavailable' && (
            <p className={styles.saveStatus}>
              {t('Tus recursos guardados no están disponibles en este momento.')}
            </p>
          )}
          {selected.length ? (
            <div className={styles.grid}>
              {selected.map((resource) => {
                const internal = resource.id === guide.id;
                const Arrow = internal ? ArrowRight : ArrowUpRight;
                const Icon = icons[resource.category];
                const topic = resourceCategories.find((item) => item.id === resource.category)!;
                const title = t(resource.title);
                return (
                  <article key={resource.id} className={styles.card} data-topic={resource.category}>
                    <div className={styles.cardTop}>
                      <span className={styles.topicIcon}>
                        <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
                      </span>
                      <span className={styles.cardTopic}>{t(topic.label)}</span>
                      <Arrow size={18} className={styles.external} aria-hidden="true" />
                    </div>
                    <p className={styles.provider}>{resource.provider}</p>
                    <h3 className={styles.title}>
                      <a
                        className={styles.cardLink}
                        href={resource.url}
                        target={internal ? undefined : '_blank'}
                        rel={internal ? undefined : 'noopener noreferrer'}
                        aria-describedby={
                          internal ? undefined : `resource-link-info-${resource.id}`
                        }
                        data-resource-id={resource.id}
                      >
                        {title}
                      </a>
                    </h3>
                    <p className={styles.description}>{t(resource.description)}</p>
                    {!internal && (
                      <span className="sr-only" id={`resource-link-info-${resource.id}`}>
                        {newTabLabel}
                      </span>
                    )}
                    <footer className={styles.cardFooter}>
                      <div className={styles.meta}>
                        <span>{t(resource.format)}</span>
                        <span>{t(resource.language)}</span>
                      </div>
                      {!internal && saved.status === 'available' && (
                        <ResourceSaveButton
                          resourceId={resource.id}
                          title={title}
                          saved={savedIds.has(resource.id)}
                        />
                      )}
                      {!internal && saved.status === 'guest' && canSignIn && (
                        <Button asChild variant="ghost" size="icon">
                          <a
                            href={signInHref}
                            title={t('Ingresá para guardar')}
                            aria-label={`${t('Ingresá para guardar')} · ${title}`}
                          >
                            <Bookmark aria-hidden="true" />
                          </a>
                        </Button>
                      )}
                    </footer>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className={styles.empty}>
              <Search size={24} strokeWidth={1.6} aria-hidden="true" />
              <h3>{t('No encontramos recursos.')}</h3>
              <Button asChild variant="secondary">
                <a href={languagePath(language, '/recursos')}>{t('Ver todos los recursos')}</a>
              </Button>
            </div>
          )}
          {selected.some(({ id }) => id !== guide.id) && (
            <div className={styles.sourceNote}>
              <p>
                {t(
                  'Los recursos externos son referencias y no implican una alianza con IGUA.DEV. Priorizamos las fuentes de quienes crean las herramientas.',
                )}
              </p>
              <p>{t('Enlaces revisados el 7 de noviembre de 2026.')}</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

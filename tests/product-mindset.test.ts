import { assert, expect, it } from 'vitest';
import { findResources } from '@/features/resources/catalog';
import { findGuideArticles } from '@/features/resources/guide-search';
import {
  articlePath,
  articles,
  guideArticle,
  guideNavigation,
  guidePages,
  pillarIndexes,
  productGuide,
} from '@/features/resources/product-mindset';
import english from '@/lib/i18n/en.json';
import portuguese from '@/lib/i18n/pt.json';
import { languagePath, languages, translator } from '@/lib/i18n/routing';
import { sitemapEntries } from '@/lib/sitemap';
import { slugify } from '@/lib/utils';

it('finds every translated article by its title and pillar', () => {
  for (const t of [translator('es', {}), translator('en', english), translator('pt', portuguese)]) {
    const navigation = guideNavigation(t);
    for (const pillar of navigation) {
      const inPillar = findGuideArticles(navigation, pillar.title).map(({ slug }) => slug);
      for (const { slug, title } of pillar.links) {
        expect(inPillar).toContain(slug);
        expect(findGuideArticles(navigation, title)[0]).toMatchObject({
          slug,
          title,
          pillar: pillar.title,
        });
      }
    }
  }
});

it('matches accents, reordered words, summaries, headings and common product terms', () => {
  const navigation = guideNavigation(translator('es', {}));
  const search = (query: string) => findGuideArticles(navigation, query).map(({ slug }) => slug);
  expect(search('  METRICAS  arbol ')).toEqual(['medir/arbol-de-metricas']);
  expect(search('medir   traccion')).toContain('medir/senales-de-traccion');
  expect(search('meta verificable')).toContain('medir/objetivos-y-resultados-clave');
  expect(search('repregunta por vez')).toContain('aprender/entrevistas');
  expect(search('JTBD')).toContain('aprender/trabajos-y-obstaculos');
  expect(search('go to market')).toContain('lanzar/estrategia-de-mercado');
  expect(search('okr')).toContain('medir/objetivos-y-resultados-clave');
  expect(search('   ')).toEqual([]);
  expect(search('zzzzzz')).toEqual([]);
});

it('keeps article section anchors unique and separate from the index and further reading', () => {
  for (const { slug, sections } of guidePages) {
    const ids = sections.map(({ heading }) => slugify(heading));
    expect(ids, slug).not.toContain('');
    expect(new Set(['articulos', ...ids, 'lecturas-relacionadas']).size, slug).toBe(ids.length + 2);
  }
});

it('makes all product readings public and translates their full text', () => {
  const paths = new Set(sitemapEntries().map(({ url }) => new URL(url).pathname));
  expect(articles.map(({ slug }) => slug)).toEqual([
    '',
    'aprender',
    'construir',
    'lanzar',
    'medir',
    'liderar',
  ]);
  for (const { slug, title, description, intro, sections } of guidePages) {
    for (const lang of languages)
      expect(paths.has(languagePath(lang, articlePath(slug)))).toBe(true);
    const copy = sections.flatMap(({ heading, paragraphs }) => [heading, ...paragraphs]);
    for (const text of [title, description, intro, ...copy]) {
      expect(Object.hasOwn(english, text), text).toBe(true);
      expect(Object.hasOwn(portuguese, text), text).toBe(true);
    }
  }
});

it('links every subtopic from its pillar to two other published readings', () => {
  expect(new Set(guidePages.map(({ slug }) => slug)).size).toBe(guidePages.length);
  expect(guideArticle()).toBe(articles[0]);
  const counts = new Map([
    ['aprender', 15],
    ['construir', 12],
    ['lanzar', 12],
    ['medir', 9],
    ['liderar', 13],
  ]);
  expect(pillarIndexes.map(({ slug }) => slug)).toEqual([...counts.keys()]);
  for (const index of pillarIndexes) {
    const entries = index.groups.flatMap((group) => group.articles);
    expect(entries.length).toBe(counts.get(index.slug));
    expect(new Set(entries.map(({ ref }) => ref)).size).toBe(entries.length);
    for (const key of [index.heading, index.backLabel, ...index.groups.map(({ title }) => title)]) {
      expect(Object.hasOwn(english, key), key).toBe(true);
      expect(Object.hasOwn(portuguese, key), key).toBe(true);
    }
    for (const entry of entries) {
      const parts = entry.slug.split('/');
      expect(parts).toHaveLength(2);
      expect(parts[0]).toBe(index.slug);
      expect(guideArticle(parts)).toBe(entry);
      expect(new Set(entry.related).size).toBe(2);
      for (const other of entry.related) {
        expect(other).not.toBe(entry.slug);
        expect(
          entries.some(({ slug }) => slug === other),
          other,
        ).toBe(true);
      }
    }
  }
});

it('keeps the reading order in sync with the sidebar across pillar boundaries', () => {
  const sequence = [''];
  for (const { slug, groups } of pillarIndexes) {
    sequence.push(slug);
    for (const group of groups) {
      for (const article of group.articles) sequence.push(article.slug);
    }
  }
  expect(guidePages.map(({ slug }) => slug)).toEqual(sequence);
});

it('rejects unknown subtopics, misplaced articles and extra segments', () => {
  for (const path of [
    ['construir', 'desconocido'],
    ['aprender', 'alcance-del-mvp'],
    ['construir', 'entrevistas'],
    ['lanzar', 'alcance-del-mvp'],
    ['construir', 'plan-de-lanzamiento'],
    ['medir', 'experimentos-de-crecimiento'],
    ['lanzar', 'activacion-y-retencion'],
    ['liderar', 'senales-de-traccion'],
    ['medir', 'estrategia-de-financiamiento'],
    ['construir/alcance-del-mvp'],
    ['construir', 'alcance-del-mvp', 'extra'],
  ])
    expect(guideArticle(path)).toBeUndefined();
});

it('uses the localized pillar name in its index heading and return link', () => {
  for (const { slug, heading, backLabel } of pillarIndexes) {
    const pillar = guideArticle([slug]);
    assert(pillar);
    for (const t of [translator('en', english), translator('pt', portuguese)]) {
      expect(t(heading)).toContain(t(pillar.title));
      expect(t(backLabel)).toContain(t(pillar.title));
    }
  }
});

it('finds the guide in the resource library in each language', () => {
  const dictionaries = { es: {}, en: english, pt: portuguese };
  const searchTerms = {
    es: ['cohortes', 'liderazgo'],
    en: ['cohorts', 'leadership'],
    pt: ['coortes', 'liderança'],
  };
  for (const language of languages) {
    const t = translator(language, dictionaries[language]);
    const guide = productGuide(language);
    expect(guide.url).toBe(languagePath(language, articlePath('')));
    expect(findResources(t(guide.title), 'product', t, language, [guide])).toEqual([guide]);
    for (const term of searchTerms[language])
      expect(findResources(term, 'product', t, language, [guide])).toEqual([guide]);
    expect(findResources('', 'git', t, language, [guide])).toEqual([]);
  }
});

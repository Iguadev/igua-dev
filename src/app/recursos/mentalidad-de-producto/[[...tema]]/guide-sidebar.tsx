'use client';

import {
  ArrowLeft,
  BookOpen,
  ChartNoAxesCombined,
  ChevronDown,
  Compass,
  Hammer,
  ListTree,
  Search,
  Send,
  UsersRound,
  X,
} from 'lucide-react';
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useI18n } from '@/components/i18n/provider';
import Link from '@/components/localized-link';
import { findGuideArticles, type GuideNavigation } from '@/features/resources/guide-search';
import styles from './reading.module.css';
import { useGuideMenu } from './use-guide-menu';

const icons: Record<string, typeof BookOpen> = {
  aprender: Compass,
  construir: Hammer,
  lanzar: Send,
  medir: ChartNoAxesCombined,
  liderar: UsersRound,
};

type Props = {
  currentSlug: string;
  guidePath: string;
  label: string;
  resources: string;
  introduction: string;
  pillars: GuideNavigation;
};

export function GuideSidebar({
  currentSlug,
  guidePath,
  label,
  resources,
  introduction,
  pillars,
}: Props) {
  const { t } = useI18n();
  const [activePillar] = currentSlug.split('/');
  const [expanded, setExpanded] = useState(activePillar || pillars[0]?.slug);
  const { menuOpen, closeMenu, containerProps, buttonProps } = useGuideMenu();
  const navigation = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState('');
  const searching = Boolean(query.trim());
  const matches = findGuideArticles(pillars, query);

  function clearSearch() {
    setQuery('');
    field.current?.focus();
  }

  function handleSearchKey(event: KeyboardEvent<HTMLElement>) {
    if (event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Escape' && query) {
      event.preventDefault();
      event.stopPropagation();
      clearSearch();
      return;
    }
    if (!results.current) return;
    const links = Array.from(results.current.querySelectorAll('a'));
    if (event.key === 'Enter' && event.target === field.current) {
      event.preventDefault();
      links[0]?.click();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const index = links.findIndex((link) => link === event.target);
      event.preventDefault();
      if (event.key === 'ArrowDown') links[index + 1]?.focus();
      else (links[index - 1] ?? field.current)?.focus();
    }
  }

  // Reveal deep links within the menu without scrolling the page away from the article.
  useLayoutEffect(() => {
    const nav = navigation.current;
    const list = nav?.querySelector<HTMLElement>('ul:not([hidden])');
    if (!nav || !list) return;
    const target = list.querySelector('[aria-current="page"]') ?? list.firstElementChild;
    if (!target) return;
    list.scrollTop = 0;
    const updateEdges = () => {
      list.toggleAttribute('data-above', list.scrollTop > 1);
      list.toggleAttribute(
        'data-below',
        list.scrollHeight > list.clientHeight + list.scrollTop + 1,
      );
    };
    const reveal = () => {
      if (!nav.clientHeight) return;
      for (const container of [list, nav]) {
        const bounds = container.getBoundingClientRect();
        const rect = target.getBoundingClientRect();
        if (rect.top < bounds.top || rect.bottom > bounds.bottom) {
          container.scrollTop +=
            rect.top - bounds.top - Math.max(0, (bounds.height - rect.height) / 2);
        }
      }
      updateEdges();
    };
    reveal();
    list.addEventListener('scroll', updateEdges);
    const observer = new ResizeObserver(reveal);
    observer.observe(list);
    observer.observe(nav);
    return () => {
      list.removeEventListener('scroll', updateEdges);
      observer.disconnect();
    };
  }, [expanded, menuOpen, searching]);

  return (
    <aside className={styles.index} {...containerProps}>
      <div className={styles.indexHeader}>
        <Link href="/recursos" aria-label={resources}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{resources}</span>
        </Link>
        <button
          type="button"
          className={styles.menuButton}
          aria-controls="guide-navigation"
          {...buttonProps}
        >
          <ListTree size={17} aria-hidden="true" />
          {label}
          <ChevronDown size={16} aria-hidden="true" />
        </button>
      </div>
      <nav
        id="guide-navigation"
        aria-label={label}
        data-open={menuOpen}
        onKeyDown={handleSearchKey}
      >
        <div className={styles.search}>
          <Search size={17} aria-hidden="true" />
          <input
            ref={field}
            type="search"
            aria-label={t('Buscar artículos')}
            placeholder={t('Buscar artículos')}
            autoComplete="off"
            enterKeyHint="go"
            maxLength={100}
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
          />
          {query && (
            <button type="button" aria-label={t('Limpiar búsqueda')} onClick={clearSearch}>
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
        <div role="status" className={styles.searchStatus}>
          {searching &&
            (matches.length ? (
              <>
                {t('Resultados')} <span>{matches.length}</span>
              </>
            ) : (
              t('No encontramos artículos. Probá con otra palabra.')
            ))}
        </div>
        {searching ? (
          matches.length > 0 && (
            <ul className={styles.results} ref={results} key={query} role="list">
              {matches.map(({ slug, title, pillar }) => (
                <li key={slug}>
                  <Link
                    href={`${guidePath}/${slug}`}
                    prefetch={false}
                    aria-current={slug === currentSlug ? 'page' : undefined}
                    onNavigate={() => {
                      setQuery('');
                      closeMenu();
                    }}
                  >
                    <span>{pillar}</span>
                    {title}
                  </Link>
                </li>
              ))}
            </ul>
          )
        ) : (
          <div className={styles.outline} ref={navigation}>
            <Link
              href={guidePath}
              aria-current={!currentSlug ? 'page' : undefined}
              onNavigate={closeMenu}
            >
              <BookOpen size={17} aria-hidden="true" />
              {introduction}
            </Link>
            {pillars.map(({ slug, title, label: articlesLabel, links }) => {
              const Icon = icons[slug];
              const open = expanded === slug;
              const active = slug === activePillar;
              const listId = `guide-${slug}`;
              return (
                <div key={slug} className={styles.branch} data-expanded={open}>
                  <div className={styles.pillar}>
                    <Link
                      href={`${guidePath}/${slug}`}
                      onNavigate={closeMenu}
                      aria-current={slug === currentSlug ? 'page' : active ? 'location' : undefined}
                    >
                      <Icon size={17} strokeWidth={1.65} aria-hidden="true" />
                      {title}
                    </Link>
                    <button
                      type="button"
                      aria-label={articlesLabel}
                      aria-expanded={open}
                      aria-controls={listId}
                      onClick={() => setExpanded(open ? '' : slug)}
                    >
                      <span>{links.length}</span>
                      <ChevronDown size={16} aria-hidden="true" />
                    </button>
                  </div>
                  <ul role="list" id={listId} hidden={!open} aria-label={articlesLabel}>
                    {links.map((entry) => (
                      <li key={entry.slug}>
                        <Link
                          href={`${guidePath}/${entry.slug}`}
                          onNavigate={closeMenu}
                          aria-current={entry.slug === currentSlug ? 'page' : undefined}
                          prefetch={false}
                        >
                          {entry.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </nav>
    </aside>
  );
}

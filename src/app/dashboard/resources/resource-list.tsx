'use client';

import { ChevronDown, Search, SlidersHorizontal } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useI18n } from '@/components/i18n/provider';
import { normalizeResourceText } from '@/features/resources/catalog';
import { languageTags } from '@/lib/i18n/routing';
import styles from '../campus-learning.module.css';

type Item = { id: string; category: string; text: string; row: ReactNode };

export function ResourceList({
  items,
  topics,
}: {
  items: Item[];
  topics: { id: string; label: string }[];
}) {
  const { language, t } = useI18n();
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('');
  const active = topics.some(({ id }) => topic === id) ? topic : '';
  const terms = normalizeResourceText(query.trim()).split(/\s+/).filter(Boolean);
  const filtered = items.filter(
    ({ category, text }) =>
      (!active || category === active) && terms.every((term) => text.includes(term)),
  );
  const number = new Intl.NumberFormat(languageTags[language]);

  return (
    <div className={styles.results}>
      <search className={styles.filters} aria-label={t('Buscar recursos')}>
        <label className={styles.searchBox}>
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            aria-label={t('Buscar recursos')}
            placeholder={t('Buscar por título, tema o proveedor')}
            maxLength={100}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <label className={styles.topic}>
          <SlidersHorizontal size={16} aria-hidden="true" />
          <select
            aria-label={t('Temas de recursos')}
            value={active}
            onChange={(event) => setTopic(event.target.value)}
          >
            <option value="">{t('Todos los temas')}</option>
            {topics.map(({ id, label }) => (
              <option value={id} key={id}>
                {label}
              </option>
            ))}
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </label>
      </search>
      <div className={styles.resultCount}>
        <p role="status">
          {number.format(filtered.length)} {filtered.length === 1 ? t('recurso') : t('recursos')}
        </p>
        {(active || query) && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setTopic('');
            }}
          >
            {t('Limpiar filtros')}
          </button>
        )}
      </div>
      {filtered.length ? (
        <ul className={styles.resources} role="list">
          {filtered.map(({ id, row }) => (
            <li key={id}>{row}</li>
          ))}
        </ul>
      ) : (
        <div className={styles.notice}>
          <Search size={20} aria-hidden="true" />
          <p>
            {t('No encontramos recursos.')} {t('Podés elegir otro tema o cambiar la búsqueda.')}
          </p>
        </div>
      )}
    </div>
  );
}

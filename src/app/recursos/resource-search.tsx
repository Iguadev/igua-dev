'use client';

import { ArrowRight, ArrowUpRight, Command, Search, X } from 'lucide-react';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { Button } from '@/components/ui/button';
import styles from './resource-search.module.css';

type Suggestion = { id: string; title: string; provider: string; url: string };

function normalize(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function ResourceSearch({
  action,
  query,
  category,
  label,
  placeholder,
  submitLabel,
  openLabel,
  closeLabel,
  suggestions = [],
  suggestionsLabel,
  newTabLabel,
}: {
  action: string;
  query: string;
  category: string;
  label: string;
  placeholder: string;
  submitLabel: string;
  openLabel: string;
  closeLabel: string;
  suggestions?: readonly Suggestion[];
  suggestionsLabel?: string;
  newTabLabel?: string;
}) {
  const inputId = useId();
  const paletteId = `${inputId}-palette`;
  const field = useRef<HTMLInputElement>(null);
  const palette = useRef<HTMLDialogElement>(null);
  const [value, setValue] = useState(query);
  const [dismissed, setDismissed] = useState(false);

  const terms = normalize(value).trim().split(/\s+/).filter(Boolean);
  const matches = terms.length
    ? suggestions
        .filter(({ title, provider }) => {
          const text = normalize(`${title} ${provider}`);
          return terms.every((term) => text.includes(term));
        })
        .slice(0, 5)
    : suggestions.slice(0, 5);
  const showSuggestions = !dismissed && terms.length > 0 && matches.length > 0;

  useEffect(() => {
    function togglePalette(event: KeyboardEvent) {
      const dialog = palette.current;
      const hasPrimaryModifier = event.ctrlKey || event.metaKey;
      if (
        !dialog ||
        event.defaultPrevented ||
        event.repeat ||
        event.isComposing ||
        event.key.toLowerCase() !== 'k' ||
        hasPrimaryModifier === event.altKey ||
        event.shiftKey ||
        (!dialog.open && document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]'))
      ) {
        return;
      }

      event.preventDefault();
      if (dialog.open) dialog.close();
      else dialog.showModal();
    }

    window.addEventListener('keydown', togglePalette, true);
    return () => window.removeEventListener('keydown', togglePalette, true);
  }, []);

  function dismissSuggestions(event: ReactKeyboardEvent<HTMLFormElement>) {
    if (event.key !== 'Escape' || event.nativeEvent.isComposing) return;

    if (showSuggestions) {
      event.preventDefault();
      field.current?.focus();
      setDismissed(true);
    } else if (event.target === field.current) {
      event.preventDefault();
      field.current?.blur();
    }
  }

  function renderSearch(inPalette: boolean) {
    const id = inPalette ? `${inputId}-dialog-query` : inputId;
    return (
      <form
        action={action}
        method="get"
        role="search"
        aria-label={label}
        className={inPalette ? styles.paletteSearch : styles.search}
        onKeyDown={inPalette ? undefined : dismissSuggestions}
      >
        {category !== 'all' && <input type="hidden" name="tema" value={category} />}
        <label className="sr-only" htmlFor={id}>
          {label}
        </label>
        <div className={styles.bar}>
          <Search size={20} className={styles.icon} aria-hidden="true" />
          <input
            ref={inPalette ? undefined : field}
            id={id}
            name="q"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            autoFocus={inPalette}
            value={value}
            maxLength={100}
            placeholder={placeholder}
            className={styles.input}
            onFocus={() => setDismissed(false)}
            onChange={(event) => {
              setValue(event.currentTarget.value);
              setDismissed(false);
            }}
          />
          {!inPalette && (
            <button
              type="button"
              className={styles.paletteTrigger}
              aria-label={openLabel}
              aria-haspopup="dialog"
              aria-controls={paletteId}
              aria-keyshortcuts="Control+K Meta+K Alt+K"
              onClick={() => palette.current?.showModal()}
            >
              <kbd aria-hidden="true">Ctrl/⌘ K</kbd>
              <Command size={17} aria-hidden="true" />
            </button>
          )}
          <Button type="submit" variant="secondary" size="sm" className={styles.submit}>
            {submitLabel}
          </Button>
        </div>
        {(inPalette ? matches.length > 0 : showSuggestions) && (
          <div className={styles.suggestions}>
            {suggestionsLabel && <p id={`${id}-suggestions`}>{suggestionsLabel}</p>}
            <ul aria-labelledby={suggestionsLabel ? `${id}-suggestions` : undefined}>
              {matches.map(({ id, title, provider, url }) => {
                const internal = url.startsWith('/') && !url.startsWith('//');
                const Arrow = internal ? ArrowRight : ArrowUpRight;
                return (
                  <li key={id}>
                    <a
                      href={url}
                      target={internal ? undefined : '_blank'}
                      rel={internal ? undefined : 'noopener noreferrer'}
                    >
                      <span className={styles.suggestionText}>
                        <strong>{title}</strong>
                        <span>{provider}</span>
                      </span>
                      <Arrow size={16} aria-hidden="true" />
                      {!internal && newTabLabel && <span className="sr-only">{newTabLabel}</span>}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </form>
    );
  }

  return (
    <>
      {renderSearch(false)}
      <dialog
        ref={palette}
        id={paletteId}
        className={styles.palette}
        aria-labelledby={`${paletteId}-title`}
        closedby="any"
      >
        <header className={styles.paletteHeader}>
          <h2 id={`${paletteId}-title`}>{label}</h2>
          <form method="dialog">
            <Button type="submit" variant="ghost" size="icon" aria-label={closeLabel}>
              <X size={19} aria-hidden="true" />
            </Button>
          </form>
        </header>
        {renderSearch(true)}
      </dialog>
    </>
  );
}

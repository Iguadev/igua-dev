'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useLinkStatus } from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from 'motion/react';
import { useI18n } from '@/components/i18n/provider';
import Link from '@/components/localized-link';
import styles from './campus-views.module.css';

type View = { id: string; label: string; href: string };

export function CampusViews({
  label,
  current,
  items,
  children,
  legacy,
}: {
  label: string;
  current: string;
  items: readonly View[];
  children: ReactNode;
  legacy?: { hash: string; href: string };
}) {
  const router = useRouter();
  const hash = legacy?.hash;
  const legacyHref = legacy?.href;
  const panelId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const focusWasInPanel = useRef(false);

  useEffect(() => {
    if (legacyHref && window.location.hash === hash) router.replace(legacyHref);
  }, [hash, legacyHref, router]);

  useEffect(() => {
    const focused = document.activeElement;
    if (
      focusWasInPanel.current &&
      (focused === document.body || focused?.closest('[data-exiting]'))
    ) {
      panelRef.current?.focus();
    }
  }, [current]);

  return (
    <div className={styles.views}>
      <nav className={styles.tabs} aria-label={label}>
        {items.map(({ id, label, href }) => (
          <Link
            key={id}
            id={`${panelId}-${id}`}
            className={styles.tab}
            href={href}
            scroll={false}
            aria-label={label}
            aria-controls={panelId}
            aria-current={current === id ? 'page' : undefined}
          >
            {label}
            <ViewStatus />
          </Link>
        ))}
      </nav>
      <div
        ref={panelRef}
        id={panelId}
        role="region"
        aria-labelledby={`${panelId}-${current}`}
        tabIndex={-1}
        className={styles.panels}
        onFocusCapture={() => {
          focusWasInPanel.current = true;
        }}
        onBlurCapture={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
            focusWasInPanel.current = false;
          }
        }}
      >
        <AnimatePresence initial={false}>
          <CampusViewPanel key={current}>{children}</CampusViewPanel>
        </AnimatePresence>
      </div>
    </div>
  );
}

function ViewStatus() {
  const { pending } = useLinkStatus();
  const { t } = useI18n();

  return (
    <span role="status" className="sr-only" data-pending={pending || undefined}>
      {pending ? t('Cargando vista…') : ''}
    </span>
  );
}

function CampusViewPanel({ children }: { children: ReactNode }) {
  const present = useIsPresent();
  const reduced = useReducedMotion();

  return (
    <motion.div
      className={styles.panel}
      aria-hidden={!present || undefined}
      inert={!present || undefined}
      data-exiting={!present || undefined}
      initial={{ opacity: reduced ? 1 : 0.82 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.15, ease: [0.23, 1, 0.32, 1] }}
    >
      {children}
    </motion.div>
  );
}

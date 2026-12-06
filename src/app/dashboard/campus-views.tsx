'use client';

import {
  useEffect,
  useId,
  useRef,
  type KeyboardEvent,
  type ReactNode,
  type TouchEvent,
} from 'react';
import { useLinkStatus } from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from 'motion/react';
import { useI18n } from '@/components/i18n/provider';
import Link from '@/components/localized-link';
import { languagePath } from '@/lib/i18n/routing';
import styles from './campus-views.module.css';

type View = { id: string; label: string; href: string };
const editableControls =
  'a, button, input, select, textarea, summary, [contenteditable], [data-no-swipe]';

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
  const { language } = useI18n();
  const hash = legacy?.hash;
  const legacyHref = legacy?.href;
  const panelId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const focusWasInPanel = useRef(false);
  const touchStart = useRef<{ id: number; x: number; y: number; time: number } | null>(null);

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

  function moveTabFocus(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const links = Array.from(event.currentTarget.querySelectorAll('a'));
    const index = links.indexOf(event.target as HTMLAnchorElement);
    if (index === -1) return;
    const nextIndex = {
      ArrowLeft: (index - 1 + links.length) % links.length,
      ArrowRight: (index + 1) % links.length,
      Home: 0,
      End: links.length - 1,
    }[event.key];
    if (nextIndex === undefined) return;
    event.preventDefault();
    links[nextIndex]?.focus();
  }

  function startSwipe(event: TouchEvent<HTMLDivElement>) {
    touchStart.current = null;
    if (
      items.length < 2 ||
      event.touches.length !== 1 ||
      !(event.target instanceof HTMLElement) ||
      event.target.closest(editableControls)
    )
      return;

    const point = event.touches[0];
    // Leave the device's edge navigation gestures to the browser.
    if (point.clientX < 24 || point.clientX > window.innerWidth - 24) return;
    touchStart.current = {
      id: point.identifier,
      x: point.clientX,
      y: point.clientY,
      time: event.timeStamp,
    };
  }

  function endSwipe(event: TouchEvent<HTMLDivElement>) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || event.touches.length) return;
    const point = Array.from(event.changedTouches).find((touch) => touch.identifier === start.id);
    if (!point) return;
    const horizontal = point.clientX - start.x;
    const vertical = point.clientY - start.y;
    const distance = Math.abs(horizontal);
    const minimum = event.timeStamp - start.time < 220 ? 48 : 72;
    if (distance < minimum || distance < Math.abs(vertical) * 1.4) return;

    const currentIndex = items.findIndex(({ id }) => id === current);
    const next = currentIndex === -1 ? undefined : items[currentIndex + (horizontal < 0 ? 1 : -1)];
    if (next) router.push(languagePath(language, next.href), { scroll: false });
  }

  return (
    <div className={styles.views}>
      <nav className={styles.tabs} aria-label={label} onKeyDown={moveTabFocus}>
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
        onTouchStart={startSwipe}
        onTouchEnd={endSwipe}
        onTouchCancel={() => {
          touchStart.current = null;
        }}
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

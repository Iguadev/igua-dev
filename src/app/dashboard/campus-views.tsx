'use client';

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type KeyboardEvent,
  type ReactNode,
  type TouchEvent,
} from 'react';
import { useRouter } from 'next/navigation';
import { CampusLinkStatus } from '@/components/campus-link-status';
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
  focusFragments,
  onLocalNavigate,
}: {
  label: string;
  current: string;
  items: readonly View[];
  children: ReactNode;
  legacy?: { hash: string; href: string };
  focusFragments?: readonly string[];
  onLocalNavigate?: (href: string) => void;
}) {
  const router = useRouter();
  const { language } = useI18n();
  const hash = legacy?.hash;
  const legacyHref = legacy?.href;
  const panelId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const focusWasInPanel = useRef(false);
  const previousFragmentLocation = useRef<string>(undefined);
  const touchStart = useRef<{ id: number; x: number; y: number; time: number } | null>(null);

  useEffect(() => {
    if (legacyHref && window.location.hash === hash) router.replace(legacyHref);
  }, [hash, legacyHref, router]);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel || !focusWasInPanel.current) return;
    const focused = document.activeElement;
    if (focused === document.body || (panel.contains(focused) && focused?.closest('[hidden]'))) {
      panel.focus({ preventScroll: true });
    }
  }, [current]);

  useEffect(() => {
    if (!focusFragments) return;
    const { href, hash } = window.location;
    const previous = previousFragmentLocation.current;
    previousFragmentLocation.current = href;
    if (previous === undefined || previous === href) return;

    const fragment = focusFragments.find((id) => `#${id}` === hash);
    const target = fragment ? document.getElementById(fragment) : null;
    if (target && panelRef.current?.contains(target)) target.focus({ preventScroll: true });
  }, [children, focusFragments]);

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
    if (!next) return;
    if (onLocalNavigate) onLocalNavigate(next.href);
    else router.push(languagePath(language, next.href), { scroll: false });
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
            prefetch={onLocalNavigate ? false : undefined}
            onNavigate={
              onLocalNavigate &&
              ((event) => {
                event.preventDefault();
                onLocalNavigate(href);
              })
            }
            aria-label={label}
            aria-controls={panelId}
            aria-current={current === id ? 'page' : undefined}
          >
            {label}
            <CampusLinkStatus />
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
          if (
            event.relatedTarget &&
            event.relatedTarget !== document.body &&
            !event.currentTarget.contains(event.relatedTarget)
          ) {
            focusWasInPanel.current = false;
          }
        }}
      >
        <div key={onLocalNavigate ? undefined : current} className={styles.panel}>
          {children}
        </div>
      </div>
    </div>
  );
}

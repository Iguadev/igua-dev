'use client';

import { ChevronDown, List } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import styles from './reading.module.css';
import { useGuideMenu } from './use-guide-menu';

type Props = {
  label: string;
  links: { id: string; title: string }[];
};

export function ArticleContents({ label, links }: Props) {
  const { menuOpen, closeMenu, containerProps, buttonProps } = useGuideMenu();
  const [current, setCurrent] = useState(links[0].id);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const sections = links.map(({ id }) => document.getElementById(id)!);
    const root = document.documentElement;
    let anchorTop = 0;
    let frame = 0;

    function update() {
      frame = 0;
      let active = sections[0];
      for (const section of sections) {
        if (section.getBoundingClientRect().top > anchorTop + 32) break;
        active = section;
      }
      // Several end links can land at the same scroll position on tall screens.
      if (window.scrollY + window.innerHeight >= root.scrollHeight - 1) {
        const target = sections.find((section) => section.id === window.location.hash.slice(1));
        if (target && target.getBoundingClientRect().top >= anchorTop - 1) {
          active = target;
        } else if (window.scrollY > 0) {
          active = sections[sections.length - 1];
        }
      }
      setCurrent(active.id);
    }

    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function measure() {
      anchorTop =
        parseFloat(getComputedStyle(root).scrollPaddingTop) +
        parseFloat(getComputedStyle(sections[0]).scrollMarginTop);
      onScroll();
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(sections[0].parentElement!);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', onScroll);
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('hashchange', onScroll);
      window.removeEventListener('resize', measure);
    };
  }, [links]);

  useEffect(() => {
    const menu = list.current;
    const active = menu?.querySelector('[aria-current]');
    if (!menu || !active || !menu.clientHeight) return;
    const bounds = menu.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    if (item.top < bounds.top || item.bottom > bounds.bottom) {
      menu.scrollTop += item.top - bounds.top - (bounds.height - item.height) / 2;
    }
  }, [current, menuOpen]);

  return (
    <nav className={styles.contents} aria-label={label} {...containerProps}>
      <div className={styles.contentsLabel}>
        <List size={17} aria-hidden="true" />
        {label}
      </div>
      <button
        type="button"
        className={styles.menuButton}
        aria-controls="article-sections"
        {...buttonProps}
      >
        <List size={17} aria-hidden="true" />
        {label}
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      <ul id="article-sections" role="list" ref={list} data-open={menuOpen}>
        {links.map(({ id, title }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={current === id ? 'location' : undefined}
              onClick={closeMenu}
            >
              {title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

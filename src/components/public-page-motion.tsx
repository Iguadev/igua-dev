'use client';

import { useEffect, useRef, type HTMLAttributes } from 'react';

const revealThreshold = 0.05;

export function PublicPageMotion({
  as: Root = 'div',
  children,
  ...props
}: HTMLAttributes<HTMLElement> & { as?: 'div' | 'article' }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const page = root.current;
    if (!page || typeof IntersectionObserver === 'undefined') return;

    const supportsScrollMotion =
      typeof CSS !== 'undefined' &&
      CSS.supports('animation-timeline', 'view()') &&
      CSS.supports('animation-range', 'entry');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (supportsScrollMotion || reducedMotion.matches) return;

    const viewportHeight = window.innerHeight;
    const targets = Array.from(
      page.querySelectorAll('[data-scroll-motion]:not([data-scroll-revealed])'),
    ).filter((element) => element.getBoundingClientRect().top >= viewportHeight);
    if (!targets.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting, intersectionRatio } of entries) {
          if (!isIntersecting || intersectionRatio < revealThreshold) continue;
          observer.unobserve(target);

          if (
            reducedMotion.matches ||
            target.matches(':focus-within, :target') ||
            target.querySelector(':target')
          ) {
            continue;
          }

          target.setAttribute('data-scroll-revealed', '');
        }
      },
      { threshold: revealThreshold },
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [children]);

  return (
    <Root
      {...props}
      ref={(element: HTMLElement | null) => {
        root.current = element;
      }}
      data-public-theme="graphite"
      data-public-motion
    >
      {children}
    </Root>
  );
}

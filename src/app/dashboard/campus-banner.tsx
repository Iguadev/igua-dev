import Image from 'next/image';
import type { ReactNode } from 'react';
import { CampusBannerVideo } from './campus-banner-video';
import styles from './campus-banner.module.css';

const covers = {
  overview: { image: '/campus/overview.webp', tone: 'earth', position: '72% 52%' },
  courses: { image: '/campus/learning.webp', tone: 'forest', position: '75% 53%' },
  events: { image: '/campus/community.webp', tone: 'earth', position: '76% 53%' },
  projects: { image: '/triple-frontera.webp', tone: 'ink', position: '70% 61%' },
  wallet: { image: '/triple-frontera.webp', tone: 'forest', position: '73% 45%' },
  settings: { image: '/campus/learning.webp', tone: 'ink', position: '80% 66%' },
} as const;

export function CampusBanner({
  section,
  title,
  id,
  description,
  children,
}: {
  section: keyof typeof covers;
  title: string;
  id?: string;
  description?: string;
  children?: ReactNode;
}) {
  const cover = covers[section];
  const sentinel = cover.image === '/triple-frontera.webp';

  return (
    <header className={styles.banner} data-section={section} data-tone={cover.tone}>
      <div
        className={styles.media}
        aria-hidden="true"
        style={{ objectPosition: cover.position }}
        itemScope={sentinel || undefined}
        itemType={sentinel ? 'https://schema.org/ImageObject' : undefined}
      >
        {sentinel && (
          <meta itemProp="creditText" content="Contains modified Copernicus Sentinel data 2026" />
        )}
        <Image
          src={cover.image}
          alt=""
          fill
          sizes="(max-width: 56rem) 80vw, (max-width: 90rem) 66vw, 60rem"
          loading="eager"
        />
        {section === 'overview' && <CampusBannerVideo src="/campus/overview.mp4" />}
      </div>
      <div className={styles.content}>
        <h1 id={id}>{title}</h1>
        {description && <p>{description}</p>}
        {children && <div className={styles.actions}>{children}</div>}
      </div>
    </header>
  );
}

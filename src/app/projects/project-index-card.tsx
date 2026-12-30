'use client';

import { ArrowUpRight } from 'lucide-react';
import { useState, type MouseEvent } from 'react';
import Link from '@/components/localized-link';
import { ProjectArtwork } from '@/components/project-artwork';
import styles from './projects-index.module.css';

type ProjectIndexCardProps = {
  id: string;
  slug: string;
  title: string;
  brief: string;
  cover?: string | null;
  ctaLabel?: string | null;
  ctaUrl?: string | null;
  websiteUrl?: string | null;
  tone: number;
  labels: {
    artwork: string;
    website: string;
    view: string;
    newTab: string;
  };
};

function isFineHover() {
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

export function ProjectIndexCard({
  id,
  slug,
  title,
  brief,
  cover,
  ctaLabel,
  ctaUrl,
  websiteUrl,
  tone,
  labels,
}: ProjectIndexCardProps) {
  const [flipped, setFlipped] = useState(false);
  const titleId = `project-${id}-title`;
  const briefId = `project-${id}-brief`;
  const href = `/projects/${slug}`;
  const cta = ctaLabel && ctaUrl ? { label: ctaLabel, url: ctaUrl } : null;
  const website = websiteUrl && websiteUrl !== cta?.url ? websiteUrl : null;

  function revealOnTouch(event: MouseEvent<HTMLElement>) {
    if (isFineHover() || flipped) return;
    event.preventDefault();
    event.stopPropagation();
    setFlipped(true);
  }

  return (
    <article
      className={styles.card}
      data-tone={tone}
      data-flipped={flipped || undefined}
      data-scroll-motion="card"
      onClickCapture={revealOnTouch}
    >
      <div className={styles.scene}>
        <div className={styles.front}>
          <Link className={styles.tile} href={href} aria-labelledby={titleId}>
            <ProjectArtwork cover={cover} label={labels.artwork} />
            <div className={styles.caption}>
              <h2 id={titleId} title={title}>
                {title}
              </h2>
              <ArrowUpRight size={17} aria-hidden="true" />
            </div>
          </Link>
        </div>
        <div className={styles.back}>
          <Link
            className={styles.brief}
            href={href}
            aria-labelledby={titleId}
            aria-describedby={briefId}
          >
            <p className={styles.backTitle} aria-hidden="true">
              {title}
            </p>
            <p id={briefId}>{brief}</p>
          </Link>
          <div className={styles.backActions}>
            {cta && (
              <a
                className={styles.cta}
                href={cta.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-describedby={briefId}
              >
                {cta.label}
                <ArrowUpRight size={16} aria-hidden="true" />
                <span className="sr-only">{' ' + labels.newTab}</span>
              </a>
            )}
            {website && (
              <a
                className={cta ? styles.view : styles.cta}
                href={website}
                target="_blank"
                rel="noopener noreferrer"
                aria-describedby={briefId}
              >
                {labels.website}
                <ArrowUpRight size={16} aria-hidden="true" />
                <span className="sr-only">{' ' + labels.newTab}</span>
              </a>
            )}
            <Link className={styles.view} href={href} aria-describedby={titleId}>
              {labels.view}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

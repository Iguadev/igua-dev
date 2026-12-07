'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import { motion, useMotionValue, useReducedMotion } from 'motion/react';
import { useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import Link from '@/components/localized-link';
import { ProjectArtwork } from '@/components/project-artwork';
import { Button } from '@/components/ui/button';
import styles from './community-projects.module.css';

type DeckProject = { id: string; slug: string; title: string; cover?: string; position: string };
type Labels = {
  gallery: string;
  carousel: string;
  project: string;
  next: string;
  previous: string;
};

function slotFor(index: number, active: number, count: number) {
  const distance = index - active;
  const edge = Math.floor(count / 2);
  if (distance > edge) return distance - count;
  if (distance < -edge) return distance + count;
  return distance;
}

export function CommunityProjectDeck({
  projects,
  labels,
}: {
  projects: DeckProject[];
  labels: Labels;
}) {
  const [selection, setSelection] = useState({ active: 0, previous: 0 });
  const [dragging, setDragging] = useState(false);
  const projectLinks = useRef<Array<HTMLAnchorElement | null>>([]);
  const suppressClick = useRef(false);
  const x = useMotionValue(0);
  const reduceMotion = useReducedMotion();
  const stageId = useId();
  const count = projects.length;
  const interactive = count > 1;

  function step(direction: -1 | 1) {
    setSelection(({ active }) => ({
      active: (active + direction + count) % count,
      previous: active,
    }));
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!interactive || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const direction = event.key === 'ArrowLeft' ? -1 : 1;
    const index = projectLinks.current.indexOf(event.target as HTMLAnchorElement);
    if (index >= 0) {
      projectLinks.current[(index + direction + count) % count]?.focus({ preventScroll: true });
    } else {
      step(direction);
    }
  }

  const activeProject = projects[selection.active];
  return (
    <div
      className={styles.deck}
      role="group"
      aria-label={labels.gallery}
      aria-roledescription={labels.carousel}
      onKeyDown={onKeyDown}
    >
      <div
        id={stageId}
        className={styles.viewport}
        data-project-stage
        data-dragging={dragging || undefined}
      >
        <motion.div
          className={styles.track}
          drag={interactive ? 'x' : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={1}
          dragMomentum={false}
          dragTransition={{ bounceStiffness: 650, bounceDamping: 42 }}
          style={{ x }}
          onPointerDownCapture={() => {
            suppressClick.current = false;
          }}
          onDragStart={() => {
            suppressClick.current = true;
            setDragging(true);
          }}
          onDragEnd={(_, { offset, velocity }) => {
            setDragging(false);
            const travel = Math.abs(offset.x);
            if (travel >= 55 || (travel > 12 && Math.abs(velocity.x) >= 330)) {
              step(offset.x > 0 ? -1 : 1);
            }
            if (reduceMotion) x.jump(0);
          }}
          onClickCapture={(event) => {
            if (suppressClick.current && event.detail > 0) {
              event.preventDefault();
              event.stopPropagation();
            }
          }}
        >
          {projects.map((project, index) => {
            const slot = slotFor(index, selection.active, count);
            const distance = Math.abs(slot);
            const wrapped = Math.abs(slot - slotFor(index, selection.previous, count)) > 1;
            const style = {
              '--slot': slot,
              '--distance': distance,
              zIndex: count - distance,
            } as CSSProperties;

            return (
              <article
                key={project.id}
                className={styles.tile}
                style={style}
                data-active={slot === 0 || undefined}
                data-far={distance > 1 || undefined}
                data-wrap={wrapped || undefined}
                data-tone={index % 3}
              >
                <Link
                  ref={(link) => {
                    projectLinks.current[index] = link;
                  }}
                  className={styles.tileLink}
                  href={`/projects/${project.slug}`}
                  draggable={false}
                  aria-label={project.title}
                  onFocus={(event) => {
                    if (event.currentTarget.matches(':focus-visible')) {
                      setSelection(({ active }) => ({ active: index, previous: active }));
                    }
                  }}
                >
                  <ProjectArtwork cover={project.cover} label={labels.project} />
                  <h3>{project.title}</h3>
                </Link>
              </article>
            );
          })}
        </motion.div>
      </div>
      {interactive && (
        <div className={styles.controls}>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={labels.previous}
            aria-controls={stageId}
            onClick={() => step(-1)}
          >
            <ArrowLeft size={18} aria-hidden="true" />
          </Button>
          <span className={styles.position} aria-hidden="true">
            {activeProject.position}
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={labels.next}
            aria-controls={stageId}
            onClick={() => step(1)}
          >
            <ArrowRight size={18} aria-hidden="true" />
          </Button>
          <span className="sr-only" role="status">
            {activeProject.title}. {activeProject.position}
          </span>
        </div>
      )}
    </div>
  );
}

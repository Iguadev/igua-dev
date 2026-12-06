'use client';

import { useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import styles from './public-event-content.module.css';

export function EventRecapPlayer({
  player,
  external,
  labels,
}: {
  player: string;
  external: string;
  labels: { title: string; play: string; external: string };
}) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className={styles.video}>
      <div className={styles.videoFrame}>
        {playing ? (
          <iframe
            ref={(frame) => {
              frame?.focus();
            }}
            src={player}
            title={labels.title}
            width={960}
            height={540}
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <Button type="button" onClick={() => setPlaying(true)}>
            <Play data-icon="inline-start" aria-hidden="true" />
            {labels.play}
          </Button>
        )}
      </div>
      <a href={external} target="_blank" rel="noopener noreferrer" className="text-link">
        {labels.external}
        <ArrowUpRight size={15} aria-hidden="true" />
      </a>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';

type Connection = EventTarget & { saveData?: boolean; effectiveType?: string };

export function CampusBannerVideo({ src }: { src: string }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const playback = window.matchMedia(
      '(min-width: 56rem) and (prefers-reduced-motion: no-preference)',
    );
    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    const sync = () => {
      setEnabled(
        playback.matches &&
          !connection?.saveData &&
          (!connection?.effectiveType || connection.effectiveType === '4g'),
      );
    };
    sync();
    playback.addEventListener('change', sync);
    connection?.addEventListener('change', sync);
    return () => {
      playback.removeEventListener('change', sync);
      connection?.removeEventListener('change', sync);
    };
  }, []);

  return enabled ? (
    <video
      src={src}
      autoPlay
      muted
      playsInline
      preload="none"
      onPlaying={(event) => {
        event.currentTarget.dataset.playing = 'true';
      }}
    />
  ) : null;
}

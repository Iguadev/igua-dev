'use client';

import { useEffect, useRef } from 'react';

const POSTER = '/video/hero-poster.jpg';
const DESKTOP = '/video/hero-desktop-v1.mp4';
const MOBILE = '/video/hero-mobile-v1.mp4';

type NetworkInformation = {
  saveData?: boolean;
  effectiveType?: string;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
};

export function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const narrow = matchMedia('(max-width: 800px)');
    const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
    video.muted = true;
    let visible = false;

    const sync = () => {
      if (motion.matches || connection?.saveData) {
        video.pause();
        if (video.hasAttribute('src')) {
          video.removeAttribute('src');
          video.load();
        }
        return;
      }
      if (!visible || document.hidden) {
        video.pause();
        return;
      }

      const type = connection?.effectiveType;
      const download =
        narrow.matches || type === 'slow-2g' || type === '2g' || type === '3g' ? MOBILE : DESKTOP;
      if (video.getAttribute('src') !== download) video.src = download;
      void video.play().catch(() => {});
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.15;
        sync();
      },
      { threshold: 0.15 },
    );
    observer.observe(video);
    motion.addEventListener('change', sync);
    narrow.addEventListener('change', sync);
    connection?.addEventListener?.('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', sync);
      narrow.removeEventListener('change', sync);
      connection?.removeEventListener?.('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return (
    <div className="hero-media" aria-hidden="true">
      <img
        className="hero-poster"
        src={POSTER}
        width={1280}
        height={720}
        alt=""
        fetchPriority="high"
      />
      <video
        ref={videoRef}
        className="hero-video"
        poster={POSTER}
        width={1280}
        height={720}
        muted
        playsInline
        loop
        preload="none"
      />
      <div className="hero-scrim" />
    </div>
  );
}

import Image from 'next/image';
import styles from './project-artwork.module.css';

export function ProjectArtwork({ cover, label }: { cover?: string | null; label: string }) {
  return cover ? (
    <div className={styles.cover}>
      <Image src={cover} alt="" fill unoptimized draggable={false} />
    </div>
  ) : (
    <div className={styles.brand} aria-hidden="true">
      <Image
        src="/brand/wordmark-reverse.svg"
        width={744}
        height={200}
        alt=""
        unoptimized
        draggable={false}
      />
      <span>{label}</span>
    </div>
  );
}

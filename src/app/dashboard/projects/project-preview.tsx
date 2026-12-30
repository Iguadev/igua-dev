'use client';

import Image from 'next/image';
import { FolderGit2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useI18n } from '@/components/i18n/provider';
import { isAvatarFile } from '@/features/members/avatar';
import styles from './projects.module.css';

type Draft = {
  title?: string;
  description?: string;
  technologies?: string[];
  initialLogo?: string | null;
};

export function ProjectPreview(initial: Draft) {
  const { t } = useI18n();
  const preview = useRef<HTMLElement>(null);
  const [draft, setDraft] = useState(initial);
  const [logo, setLogo] = useState<string>();

  useEffect(() => {
    const form = preview.current?.closest('form');
    if (!form) return;
    const input = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
    let url: string | undefined;
    let file: File | undefined;
    function sync() {
      const next = input('project-logo').files?.[0];
      if (file !== next) {
        if (url) URL.revokeObjectURL(url);
        file = next;
        url = isAvatarFile(next) ? URL.createObjectURL(next) : undefined;
        setLogo(url);
      }
      setDraft({
        title: input('title').value.trim(),
        description: input('description').value.trim(),
        technologies: input('technologies')
          .value.split(',')
          .map((name) => name.trim())
          .filter(Boolean),
      });
    }
    // The reset event fires before the browser restores the form's default values.
    const reset = () => queueMicrotask(sync);
    sync();
    form.addEventListener('input', sync);
    form.addEventListener('reset', reset);
    return () => {
      form.removeEventListener('input', sync);
      form.removeEventListener('reset', reset);
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  const image = logo ?? initial.initialLogo;
  const length = draft.description?.length ?? 0;
  return (
    <aside className={styles.preview} ref={preview} aria-labelledby="preview-title">
      <h3 id="preview-title">{t('Vista previa')}</h3>
      <div className={styles.previewCard}>
        <div className={styles.previewIcon}>
          {image ? (
            <Image src={image} alt="" fill unoptimized />
          ) : (
            <FolderGit2 size={27} aria-hidden="true" />
          )}
        </div>
        <strong>{draft.title || t('Nombre del proyecto')}</strong>
        <p>{draft.description || t('Acá vas a ver la descripción de tu proyecto.')}</p>
        {!!draft.technologies?.length && (
          <ul className={styles.stack} role="list">
            {draft.technologies.slice(0, 15).map((name, index) => (
              <li key={index}>{name}</li>
            ))}
          </ul>
        )}
      </div>
      <span className={styles.counter} data-short={length > 0 && length < 30}>
        {length < 30
          ? t('Descripción · {cantidad} de 30 caracteres mínimos').replace(
              '{cantidad}',
              String(length),
            )
          : t('{cantidad} caracteres').replace('{cantidad}', String(length))}
      </span>
    </aside>
  );
}

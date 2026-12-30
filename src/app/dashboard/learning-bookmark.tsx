'use client';

import { Bookmark, LoaderCircle } from 'lucide-react';
import { startTransition, useTransition } from 'react';
import { useI18n } from '@/components/i18n/provider';
import { Button } from '@/components/ui/button';
import { notify } from '@/components/ui/toast';
import { Tooltip } from '@/components/ui/tooltip';
import { setResourceSaved } from '@/features/resources/actions';
import styles from './campus-learning.module.css';

export function LearningBookmark({
  id,
  title,
  saved,
  showLabel = false,
}: {
  id: string;
  title: string;
  saved: boolean;
  showLabel?: boolean;
}) {
  const { t } = useI18n();
  const [pending, transition] = useTransition();
  const label = saved ? t('Quitar de guardados') : t('Guardar recurso');

  async function update(intent: 'save' | 'remove') {
    const form = new FormData();
    form.set('resource_id', id);
    form.set('intent', intent);
    const result = await setResourceSaved({}, form);
    if (!result.ok) {
      notify({
        tone: 'error',
        title: t('No pudimos actualizar tus recursos guardados.'),
        description: title,
      });
      return;
    }
    notify({
      tone: 'success',
      title: intent === 'save' ? t('Recurso guardado.') : t('Recurso quitado de tus guardados.'),
      description: title,
      duration: intent === 'remove' ? 8000 : 3500,
      action:
        intent === 'remove'
          ? {
              label: t('Deshacer'),
              onClick: () => startTransition(() => update('save')),
            }
          : undefined,
    });
  }

  const button = (
    <Button
      className={styles.bookmark}
      type="button"
      variant="outline"
      size={showLabel ? 'sm' : 'icon'}
      data-saved={saved}
      aria-label={`${label} · ${title}`}
      pending={pending}
      onClick={() => transition(() => update(saved ? 'remove' : 'save'))}
    >
      {pending ? (
        <LoaderCircle size={17} className="motion-safe:animate-spin" aria-hidden="true" />
      ) : (
        <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
      )}
      {showLabel && label}
    </Button>
  );
  return showLabel ? (
    button
  ) : (
    <Tooltip label={label} aria-label={`${label} · ${title}`} render={button} />
  );
}

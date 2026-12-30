'use client';

import { useActionState, useState } from 'react';
import { ChevronDown, Globe, LockKeyhole } from 'lucide-react';
import type { FormState } from '@/components/action-form';
import { useI18n } from '@/components/i18n/provider';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/overlays';
import { notify } from '@/components/ui/toast';
import { Tooltip } from '@/components/ui/tooltip';
import { saveProfileVisibility } from '@/features/members/actions';
import styles from './profile.module.css';

export function ProfileVisibility({ publicProfile }: { publicProfile: boolean }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [result, save, pending] = useActionState<FormState, FormData>(async (previous, form) => {
    const state = await saveProfileVisibility(previous, form);
    if (state.ok) {
      setOpen(false);
      if (state.message) notify({ tone: 'success', title: t(state.message) });
    }
    return state;
  }, {});
  const title = t('Visibilidad del perfil');
  const visibility = publicProfile ? t('Público') : t('Privado');
  const Icon = publicProfile ? Globe : LockKeyhole;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className={styles.visibilityTrigger}
        aria-label={`${title}, ${visibility}`}
        render={
          <Tooltip
            label={t('Cambiar visibilidad')}
            disabled={open || pending}
            render={<button type="button" />}
          />
        }
      >
        <StatusBadge
          className={styles.visibilityBadge}
          tone={publicProfile ? 'success' : 'neutral'}
        >
          <Icon aria-hidden="true" />
          {visibility}
          <ChevronDown aria-hidden="true" />
        </StatusBadge>
      </PopoverTrigger>
      <PopoverContent align="end">
        <PopoverTitle>{title}</PopoverTitle>
        <PopoverDescription>
          {t(
            'El directorio puede mostrar tu nombre, ciudad, descripción, GitHub y proyectos publicados si tu perfil es público.',
          )}
        </PopoverDescription>
        <form action={save} className={styles.visibilityForm}>
          <input type="hidden" name="public_profile" value={String(!publicProfile)} />
          {!pending && !result.ok && result.message && (
            <p className={styles.visibilityError} role="alert">
              {t(result.message)}
            </p>
          )}
          <Button type="submit" variant="outline" size="sm" pending={pending}>
            {pending ? t('Un momento…') : publicProfile ? t('Hacer privado') : t('Hacer público')}
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}

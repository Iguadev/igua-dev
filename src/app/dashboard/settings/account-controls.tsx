'use client';

import { useActionState, useState } from 'react';
import { useI18n } from '@/components/i18n/provider';
import { ActionForm } from '@/components/action-form';
import { Button } from '@/components/ui/button';
import { CheckboxField } from '@/components/ui/field';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/overlays';
import { notify } from '@/components/ui/toast';
import { requestDeletion, saveCommunityUpdates } from '@/features/members/actions';
import styles from './settings.module.css';

export function CommunityUpdates({ enabled, deleting }: { enabled: boolean; deleting: boolean }) {
  const { t } = useI18n();
  const [result, save, pending] = useActionState(
    async (_: { message?: string }, form: FormData) => {
      const state = await saveCommunityUpdates({}, form);
      if (state.ok) {
        if (state.message) notify({ tone: 'success', title: t(state.message) });
        return {};
      }
      return state;
    },
    {},
  );
  return (
    <form className={styles.updates} action={save}>
      <input type="hidden" name="preferences" value="community-updates" />
      {!enabled && <input type="hidden" name="updates" value="on" />}
      <button
        type="submit"
        role="switch"
        aria-checked={enabled}
        aria-labelledby="updates-title"
        aria-busy={pending}
        disabled={pending || (deleting && !enabled)}
        className={styles.toggle}
      >
        {pending ? t('Guardando…') : enabled ? t('Activadas') : t('Desactivadas')}
        <span aria-hidden="true" />
      </button>
      {!pending && result.message && (
        <p className={styles.error} role="alert">
          {t(result.message)}
        </p>
      )}
    </form>
  );
}

export function DeletionRequest() {
  const { t } = useI18n();
  const [confirmed, setConfirmed] = useState(false);
  return (
    <Dialog onOpenChange={() => setConfirmed(false)}>
      <DialogTrigger asChild>
        <Button type="button" variant="destructive" size="sm">
          {t('Solicitar eliminación')}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>{t('Solicitar eliminación de mi cuenta')}</DialogTitle>
        <DialogDescription>
          {t(
            'Al enviar la solicitud, tu perfil queda oculto. La organización completa la eliminación de la cuenta y sus archivos.',
          )}
        </DialogDescription>
        <ActionForm
          action={requestDeletion}
          submit={t('Solicitar eliminación de mi cuenta')}
          danger
          preserveDraftOnError
          disabled={!confirmed}
          className={styles.confirm}
        >
          <CheckboxField
            name="confirm"
            checked={confirmed}
            required
            onChange={(event) => setConfirmed(event.currentTarget.checked)}
            label={t(
              'Quiero solicitar la eliminación de mi cuenta y entiendo que la organización debe completarla.',
            )}
          />
          <DialogClose asChild>
            <Button type="button" variant="outline">
              {t('Cancelar')}
            </Button>
          </DialogClose>
        </ActionForm>
      </DialogContent>
    </Dialog>
  );
}

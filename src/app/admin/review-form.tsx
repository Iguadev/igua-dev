'use client';

import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { ActionForm, type FormAction } from '@/components/action-form';
import { useI18n } from '@/components/i18n/provider';
import { notify } from '@/components/ui/toast';
import { languagePath } from '@/lib/i18n/routing';

export function ReviewForm({
  action,
  success,
  returnTo,
  children,
  submit,
  disabled,
  danger,
  className,
}: {
  action: FormAction;
  success: string;
  returnTo?: string;
  children: ReactNode;
  submit: string;
  disabled?: boolean;
  danger?: boolean;
  className?: string;
}) {
  const { language } = useI18n();
  const router = useRouter();
  return (
    <ActionForm
      action={async (state, data) => {
        const result = await action(state, data);
        if (!result.ok) return result;
        notify({ tone: 'success', title: success });
        if (returnTo) router.replace(languagePath(language, returnTo));
        return { ok: true };
      }}
      submit={submit}
      preserveDraftOnError
      disabled={disabled}
      danger={danger}
      className={className}
    >
      {children}
    </ActionForm>
  );
}

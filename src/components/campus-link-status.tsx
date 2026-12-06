'use client';

import { useLinkStatus } from 'next/link';
import { useI18n } from './i18n/provider';

export function CampusLinkStatus() {
  const { pending } = useLinkStatus();
  const { t } = useI18n();

  return (
    <span role="status" className="sr-only" data-pending={pending || undefined}>
      {pending ? t('Cargando…') : ''}
    </span>
  );
}

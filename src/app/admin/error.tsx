'use client';

import { useI18n } from '@/components/i18n/provider';
import { Button } from '@/components/ui/button';

export default function AdminError({ retry }: { retry: () => void }) {
  const { t } = useI18n();
  return (
    <section role="alert" className="grid justify-items-start gap-3">
      <h1>{t('No pudimos cargar este espacio.')}</h1>
      <p className="text-muted-foreground">
        {t('Revisá tu conexión e intentá de nuevo en un momento.')}
      </p>
      <Button onClick={() => retry()}>{t('Volver a intentar')}</Button>
    </section>
  );
}

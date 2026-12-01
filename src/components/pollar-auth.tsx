'use client';

import dynamic from 'next/dynamic';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { useI18n } from '@/components/i18n/provider';
import { Button } from '@/components/ui/button';
import styles from './auth-panel.module.css';

const PollarAuthFlow = dynamic(
  () => import('./pollar-auth-flow').then((module) => module.PollarAuthFlow),
  { ssr: false, loading: PollarLoading },
);

function PollarLoading() {
  const { t } = useI18n();
  return (
    <p className="text-sm" role="status">
      {t('Un momento…')}
    </p>
  );
}

export function PollarAuth({ apiKey, next }: { apiKey: string; next: string }) {
  const { t } = useI18n();
  const [started, setStarted] = useState(false);

  if (started) return <PollarAuthFlow apiKey={apiKey} next={next} />;

  return (
    <Button className={styles.action} type="button" onClick={() => setStarted(true)}>
      {t('Continuar con Pollar')}
      <ArrowRight aria-hidden="true" data-icon="inline-end" size={18} />
    </Button>
  );
}

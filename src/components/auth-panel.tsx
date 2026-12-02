import { Info } from 'lucide-react';
import { getI18n } from '@/lib/i18n/server';
import { languagePath } from '@/lib/i18n/routing';
import { pollarPublishableKey } from '@/lib/env';
import { rateLimitConfigured } from '@/lib/rate-limit';
import { memberDestination } from '@/features/auth/destination';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { PollarAuth } from './pollar-auth';
import styles from './auth-panel.module.css';

export async function AuthPanel({ next }: { next?: string }) {
  const { t, language } = await getI18n();
  const pollarKey = rateLimitConfigured() ? pollarPublishableKey() : null;
  return (
    <div className="grid min-w-0 gap-5" data-slot="auth-panel">
      {pollarKey ? (
        <div className="grid min-w-0 gap-4">
          <PollarAuth apiKey={pollarKey} next={memberDestination(language, next, true)} />
          <div className="flex items-start gap-2">
            <Info size={15} className="mt-1 text-primary" aria-hidden="true" />
            <p className="text-caption">
              {t('Pollar es el servicio que usamos para iniciar sesión.')}
            </p>
          </div>
        </div>
      ) : (
        <Alert tone="info">
          <AlertDescription>
            {t(
              'Estamos preparando la apertura de la comunidad. El registro y el acceso todavía no están habilitados.',
            )}
          </AlertDescription>
        </Alert>
      )}
      <p className="text-caption">
        {t('Al continuar aceptás nuestro')}{' '}
        <a className={styles.legalLink} href={languagePath(language, '/reglamento')}>
          {t('código de convivencia')}
        </a>{' '}
        {t('y la')}{' '}
        <a className={styles.legalLink} href={languagePath(language, '/privacy')}>
          {t('política de privacidad')}
        </a>
        .
      </p>
    </div>
  );
}

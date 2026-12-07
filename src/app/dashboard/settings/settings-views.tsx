'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { useI18n } from '@/components/i18n/provider';
import { languagePath } from '@/lib/i18n/routing';
import { CampusViews } from '../campus-views';
import styles from './settings.module.css';

const settingsPath = '/dashboard/settings';

export function SettingsViews({ profile, account }: { profile: ReactNode; account: ReactNode }) {
  const { t, language } = useI18n();
  const tabs = useSearchParams().getAll('tab');
  const showingAccount = tabs.length === 1 && tabs[0] === 'cuenta';

  useEffect(() => {
    if (showingAccount && location.hash === '#novedades') {
      document.getElementById('novedades')?.scrollIntoView();
    }
  }, [showingAccount]);

  return (
    <CampusViews
      label={t('Vistas de ajustes')}
      current={showingAccount ? 'cuenta' : 'perfil'}
      items={[
        { id: 'perfil', label: t('Perfil'), href: settingsPath },
        { id: 'cuenta', label: t('Cuenta'), href: `${settingsPath}?tab=cuenta` },
      ]}
      onLocalNavigate={(href) => {
        const path = languagePath(language, href);
        if (`${location.pathname}${location.search}${location.hash}` !== path) {
          window.history.pushState(null, '', path);
        }
      }}
    >
      <div hidden={showingAccount} className={styles.panel}>
        {profile}
      </div>
      <div hidden={!showingAccount} className={styles.panel}>
        {account}
      </div>
    </CampusViews>
  );
}

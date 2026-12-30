'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useI18n } from '@/components/i18n/provider';
import { Tooltip } from '@/components/ui/tooltip';
import { useWalletVisibility } from '@/components/wallet-visibility';
import { formatInitialWalletBalances } from '@/lib/campus-wallet';
import styles from './wallet/wallet.module.css';

export function CampusWalletBalances() {
  const { language, t } = useI18n();
  const { usd, iguacoins } = formatInitialWalletBalances(language);
  const { hidden, toggle } = useWalletVisibility();
  const Icon = hidden ? EyeOff : Eye;
  const mask = (
    <>
      <span aria-hidden="true">••••</span>
      <span className="sr-only">{t('Saldo oculto')}</span>
    </>
  );

  return (
    <section className={styles.note} aria-labelledby="wallet-balances">
      <div className={styles.coin} aria-hidden="true">
        <span className={styles.coinMark} />
      </div>
      <div className={styles.noteHeading}>
        <h2 id="wallet-balances">{t('Saldos iniciales')}</h2>
        <Tooltip
          label={hidden ? t('Mostrar saldos') : t('Ocultar saldos')}
          render={<button type="button" />}
          onClick={toggle}
        >
          <Icon size={19} aria-hidden="true" />
        </Tooltip>
      </div>
      <dl className={styles.balances}>
        <div>
          <dt>Iguacoins</dt>
          <dd>{hidden ? mask : iguacoins}</dd>
        </div>
        <div>
          <dt>{t('Saldo en dólares')}</dt>
          <dd>{hidden ? mask : usd}</dd>
        </div>
      </dl>
    </section>
  );
}

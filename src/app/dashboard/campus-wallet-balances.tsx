import { Coins, Wallet } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { formatInitialWalletBalances } from '@/lib/campus-wallet';
import { getI18n } from '@/lib/i18n/server';
import styles from './campus-learning.module.css';

export async function CampusWalletBalances() {
  const { language, t } = await getI18n();
  const { usd, iguacoins } = formatInitialWalletBalances(language);

  return (
    <Card className={styles.balanceCard}>
      <dl className={styles.balances}>
        <div>
          <dt>
            <Wallet size={16} aria-hidden="true" />
            <span>{t('Saldo en dólares')}</span>
          </dt>
          <dd>{usd}</dd>
        </div>
        <div>
          <dt>
            <Coins size={16} className={styles.coinIcon} aria-hidden="true" />
            <span>Iguacoins</span>
          </dt>
          <dd>{iguacoins}</dd>
        </div>
      </dl>
    </Card>
  );
}

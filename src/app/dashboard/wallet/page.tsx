import { Card, CardContent } from '@/components/ui/card';
import { languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import styles from '../campus-account.module.css';
import { CampusBanner } from '../campus-banner';
import { CampusWalletBalances } from '../campus-wallet-balances';

const iguacoinsPerDollar = 1000;

export default async function Wallet() {
  const { language, t } = await getI18n();
  const locale = languageTags[language];
  const points = new Intl.NumberFormat(locale).format(iguacoinsPerDollar);
  const dollar = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'USD',
    currencyDisplay: 'code',
    maximumFractionDigits: 0,
  }).format(1);

  return (
    <>
      <CampusBanner section="wallet" title={t('Billetera')} />
      <div className={styles.walletSections}>
        <section className={styles.walletSection} aria-labelledby="wallet-balances">
          <h2 id="wallet-balances">{t('Saldos')}</h2>
          <CampusWalletBalances />
        </section>
        <section className={styles.walletSection} aria-labelledby="wallet-exchange">
          <h2 id="wallet-exchange">{t('Equivalencia para cursos pagos')}</h2>
          <Card className={styles.exchangeCard}>
            <CardContent className={styles.exchange}>
              <p className={styles.exchangeRate}>
                <span>
                  <strong>{points}</strong> Iguacoins
                </span>
                {' = '}
                <strong>{dollar}</strong>
              </p>
              <p className="text-sm">
                {t('Vas a poder usar Iguacoins para cubrir el precio de los cursos pagos.')}
              </p>
            </CardContent>
          </Card>
        </section>
      </div>
    </>
  );
}

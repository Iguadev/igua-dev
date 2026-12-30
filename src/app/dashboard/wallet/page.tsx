import { GraduationCap, ReceiptText } from 'lucide-react';
import Link from '@/components/localized-link';
import { Button } from '@/components/ui/button';
import { iguacoinsPerDollar } from '@/lib/campus-wallet';
import { languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import ui from '../campus-sections.module.css';
import { CampusWalletBalances } from '../campus-wallet-balances';
import { CourseCalculator } from './course-calculator';
import styles from './wallet.module.css';

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: { absolute: `${t('Billetera')} | IGUA.DEV` } };
}

export default async function Wallet() {
  const { language, t } = await getI18n();
  const points = new Intl.NumberFormat(languageTags[language]).format(iguacoinsPerDollar);

  return (
    <div className={ui.page}>
      <header className={ui.heading}>
        <h1>{t('Billetera')}</h1>
        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard/courses?tab=marketplace">
            <GraduationCap size={17} aria-hidden="true" />
            {t('Explorar catálogo')}
          </Link>
        </Button>
      </header>
      <div className={ui.sections}>
        <div className={styles.overview}>
          <CampusWalletBalances />
          <section className={styles.calculator} aria-labelledby="wallet-exchange">
            <div>
              <h2 id="wallet-exchange" className={ui.title}>
                {t('Calculadora de Iguacoins')}
              </h2>
              <p>{t('Un dólar equivale a {cantidad} Iguacoins.').replace('{cantidad}', points)}</p>
            </div>
            <CourseCalculator />
          </section>
        </div>
        <section className={ui.group} aria-labelledby="wallet-activity">
          <h2 id="wallet-activity" className={ui.title}>
            {t('Movimientos')}
          </h2>
          <div className={styles.empty}>
            <ReceiptText size={25} strokeWidth={1.6} aria-hidden="true" />
            <div>
              <p>{t('No hay movimientos.')}</p>
              <p>{t('Los pagos de cursos con Iguacoins todavía no están habilitados.')}</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

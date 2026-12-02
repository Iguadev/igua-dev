import { languageTags, type Language } from './i18n/routing';

const initialWallet = { usdCents: 0, iguacoins: 0 };

export function formatInitialWalletBalances(language: Language) {
  const locale = languageTags[language];
  return {
    usd: new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'USD',
      currencyDisplay: 'code',
    }).format(initialWallet.usdCents / 100),
    iguacoins: new Intl.NumberFormat(locale).format(initialWallet.iguacoins),
  };
}

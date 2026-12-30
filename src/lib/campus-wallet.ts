import { languageTags, type Language } from './i18n/routing';

const initialWallet = { usdCents: 0, iguacoins: 0 };
export const iguacoinsPerDollar = 1000;

export function courseIguacoins(input: string, language: Language) {
  let price = input.trim();
  // Accept pasted prices with local grouping and either decimal key on mobile.
  if (language === 'en' && /^[1-9]\d{0,2}(,\d{3})+(\.\d{0,2})?$/.test(price)) {
    price = price.replaceAll(',', '');
  } else if (language !== 'en' && /^[1-9]\d{0,2}(\.\d{3})+(,\d{0,2})?$/.test(price)) {
    price = price.replaceAll('.', '');
  }
  if (!/^(?:\d+([.,]\d{0,2})?|[.,]\d{1,2})$/.test(price)) return null;

  const [dollars, fraction = ''] = price.split(/[.,]/);
  const cents = Number(dollars) * 100 + Number(fraction.padEnd(2, '0'));
  const coins = cents * (iguacoinsPerDollar / 100);
  return Number.isSafeInteger(coins) ? coins : null;
}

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

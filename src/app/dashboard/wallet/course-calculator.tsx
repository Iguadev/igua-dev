'use client';

import { Coins } from 'lucide-react';
import { useState } from 'react';
import { useI18n } from '@/components/i18n/provider';
import { InputField } from '@/components/ui/field';
import { courseIguacoins } from '@/lib/campus-wallet';
import { languageTags } from '@/lib/i18n/routing';
import styles from './wallet.module.css';

export function CourseCalculator() {
  const { language, t } = useI18n();
  const [price, setPrice] = useState('1');
  const coins = courseIguacoins(price, language);
  const invalid = price.trim() !== '' && coins === null;
  const locale = languageTags[language];

  return (
    <div className={styles.estimate}>
      <InputField
        id="course-price"
        label={t('Precio del curso en USD')}
        inputMode="decimal"
        autoComplete="off"
        placeholder={new Intl.NumberFormat(locale, { minimumFractionDigits: 2 }).format(0)}
        value={price}
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => setPrice(event.currentTarget.value)}
        error={invalid ? t('Ingresá un precio válido con hasta dos decimales.') : undefined}
      />
      <output
        className={styles.result}
        htmlFor="course-price"
        aria-live="polite"
        aria-atomic="true"
      >
        <span>
          <Coins size={20} aria-hidden="true" />
          Iguacoins
        </span>
        <strong>{coins === null ? '—' : new Intl.NumberFormat(locale).format(coins)}</strong>
      </output>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useI18n } from '@/components/i18n/provider';
import { TextareaField } from '@/components/ui/field';
import styles from './profile-editor.module.css';

export function BioField({ initial }: { initial: string }) {
  const { t } = useI18n();
  const [length, setLength] = useState(initial.length);
  return (
    <div className={styles.bio}>
      <TextareaField
        id="bio"
        name="bio"
        label={t('Sobre mí')}
        help={`${length} / 500`}
        defaultValue={initial}
        rows={4}
        maxLength={500}
        onChange={(event) => setLength(event.currentTarget.value.length)}
      />
    </div>
  );
}

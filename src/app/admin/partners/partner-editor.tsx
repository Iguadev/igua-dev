'use client';

import { Building2, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { useI18n } from '@/components/i18n/provider';
import { staffMutation } from '@/features/admin/actions';
import { ReviewForm } from '../review-form';
import styles from '../review.module.css';

export type Partner = {
  id: string;
  name: string;
  website: string | null;
  category: string;
  approved: boolean;
  updated_at: string;
};

export function PartnerEditor({
  partner,
  initialName = '',
  initialCategory = '',
  returnTo,
}: {
  partner?: Partner;
  initialName?: string;
  initialCategory?: string;
  returnTo: string;
}) {
  const { t } = useI18n();
  const [name, setName] = useState(partner?.name ?? initialName);
  const [category, setCategory] = useState(partner?.category ?? initialCategory);
  const [website, setWebsite] = useState(partner?.website ?? '');
  const [approved, setApproved] = useState(partner?.approved ?? false);
  const changed =
    !partner ||
    partner.approved !== approved ||
    partner.name !== name.trim() ||
    partner.category !== category.trim() ||
    (partner.website ?? '') !== website.trim();
  return (
    <>
      <div className={styles.identity} data-paper={approved}>
        <span className={styles.emblem}>
          <Building2 size={30} aria-hidden />
        </span>
        <div>
          <h2>{name.trim() || t('Nombre de la organización')}</h2>
          <div className={styles.byline}>
            {category.trim() && <span>{category}</span>}
            {website.trim() && <span>{website}</span>}
          </div>
        </div>
      </div>
      <ReviewForm
        action={staffMutation}
        className={styles.editor}
        returnTo={returnTo}
        disabled={!changed}
        submit={partner ? t('Guardar cambios') : t('Guardar alianza')}
        success={partner ? t('Alianza actualizada.') : t('Alianza guardada.')}
      >
        <input name="action" type="hidden" value="partner" />
        {partner && (
          <>
            <input type="hidden" name="id" value={partner.id} />
            <input type="hidden" name="revision" value={partner.updated_at} />
          </>
        )}
        <div>
          <label htmlFor="name">{t('Nombre de la organización')}</label>
          <input
            name="name"
            id="name"
            required
            minLength={2}
            maxLength={150}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="category">{t('Categoría de alianza')}</label>
          <input
            name="category"
            id="category"
            required
            minLength={2}
            maxLength={60}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="website">{t('Sitio web (opcional)')}</label>
          <input
            name="website"
            id="website"
            type="url"
            pattern="https?://.+"
            placeholder="https://"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>
        <label className={styles.approval}>
          <input
            type="checkbox"
            name="approved"
            checked={approved}
            onChange={(e) => setApproved(e.target.checked)}
          />
          <span>{t('Confirmo que la alianza está aprobada y puede publicarse.')}</span>
        </label>
        <p className={styles.note} aria-live="polite">
          {approved ? <Eye size={16} aria-hidden /> : <EyeOff size={16} aria-hidden />}
          {approved
            ? t('Al guardar, la alianza se verá en la página pública.')
            : t('Al guardar, la alianza quedará oculta al público.')}
        </p>
      </ReviewForm>
    </>
  );
}

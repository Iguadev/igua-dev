'use client';

import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { useI18n } from '@/components/i18n/provider';
import { reviewProject } from '@/features/projects/actions';
import { ReviewForm } from '../review-form';
import styles from '../review.module.css';

export function ProjectDecision({
  id,
  revision,
  isPublic,
  returnTo,
}: {
  id: string;
  revision: string;
  isPublic: boolean;
  returnTo: string;
}) {
  const { t } = useI18n();
  const [decision, setDecision] = useState('');
  const [reason, setReason] = useState('');
  const rejecting = decision === 'rejected';
  return (
    <ReviewForm
      action={reviewProject}
      className={styles.decision}
      returnTo={returnTo}
      success={rejecting ? t('Proyecto rechazado.') : t('Proyecto aprobado.')}
      submit={
        rejecting
          ? t('Confirmar rechazo')
          : decision
            ? t('Confirmar aprobación')
            : t('Guardar decisión')
      }
      danger={rejecting}
      disabled={!decision || (rejecting && !reason.trim())}
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="revision" value={revision} />
      <fieldset className={styles.choices}>
        <legend>{t('Decisión')}</legend>
        {(
          [
            ['published', t('Aprobar'), Check],
            ['rejected', t('Rechazar'), X],
          ] as const
        ).map(([value, label, Icon]) => (
          <label key={value}>
            <input
              type="radio"
              required
              name="status"
              value={value}
              checked={decision === value}
              onChange={() => setDecision(value)}
            />
            <span>
              <Icon size={16} aria-hidden />
              {label}
            </span>
          </label>
        ))}
      </fieldset>
      {rejecting ? (
        <div>
          <label htmlFor="reason">{t('Motivo del rechazo')}</label>
          <textarea
            id="reason"
            name="reason"
            required
            maxLength={1000}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            aria-describedby="reason-help"
          />
          <small id="reason-help">
            {t('Si rechazás el proyecto, explicá qué debería revisar el equipo.')}
          </small>
        </div>
      ) : (
        <>
          <input type="hidden" name="reason" value="" />
          <p className={styles.note}>
            {isPublic
              ? t('Si lo aprobás, el proyecto aparecerá en la página pública de proyectos.')
              : t('El proyecto seguirá siendo privado después de la aprobación.')}
          </p>
        </>
      )}
    </ReviewForm>
  );
}

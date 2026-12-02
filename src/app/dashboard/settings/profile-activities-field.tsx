'use client';

import { ArrowUpToLine, Plus, X } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { useI18n } from '@/components/i18n/provider';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckboxField, InputField } from '@/components/ui/field';
import { Tooltip } from '@/components/ui/tooltip';
import {
  memberActivities,
  maxProfileActivities,
  normalizeCustomActivity,
  otherActivityMaxLength,
  profileActivityKey,
  type ProfileActivity,
} from '@/features/members/activities';
import styles from './profile-editor.module.css';

export function ProfileActivitiesField({ initial }: { initial: ProfileActivity[] }) {
  const { t } = useI18n();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState(initial);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const atLimit = selected.length >= maxProfileActivities;

  function addCustom() {
    if (!draft.trim() || atLimit) return;
    const title = normalizeCustomActivity(draft);
    let issue = '';
    if (!title) {
      issue = t('Ingresá un título que solo tenga letras y espacios.');
    } else if (
      selected.some(
        (activity) =>
          profileActivityKey(activity) === profileActivityKey({ kind: 'custom', value: title }),
      )
    ) {
      issue = t('Ese título ya está en tu lista.');
    }
    if (issue || !title) {
      setError(issue);
      input.current?.setCustomValidity(issue);
      input.current?.focus();
      return;
    }

    setSelected([...selected, { kind: 'custom', value: title }]);
    setDraft('');
    setError('');
    setStatus(t('Agregaste {actividad}.').replace('{actividad}', title));
    input.current?.setCustomValidity('');
    input.current?.focus();
  }

  return (
    <fieldset className={styles.group} aria-describedby={id + '-help'}>
      <legend>{t('¿Qué hacés? (opcional)')}</legend>
      <p className={styles.hint} id={id + '-help'}>
        {t('La primera actividad que agregues será la principal. Podés cambiarla cuando quieras.')}{' '}
        {t('Solo vos y quienes administran la comunidad pueden ver tus respuestas.')}
      </p>
      <input type="hidden" name="activity_order" value={JSON.stringify(selected)} />
      <div className={styles.activityChoices}>
        {memberActivities.map(({ value, label }) => {
          const option = { kind: 'preset', value } as const;
          const checked = selected.some(
            (activity) => activity.kind === 'preset' && activity.value === value,
          );
          return (
            <CheckboxField
              id={id + '-' + value}
              checked={checked}
              disabled={atLimit && !checked}
              onChange={(event) => {
                if (event.currentTarget.checked) {
                  const existing = selected.find(
                    (activity) => profileActivityKey(activity) === profileActivityKey(option),
                  );
                  setSelected(
                    existing
                      ? selected.map((activity) => (activity === existing ? option : activity))
                      : [...selected, option],
                  );
                } else {
                  setSelected(
                    selected.filter(
                      (activity) => activity.kind !== 'preset' || activity.value !== value,
                    ),
                  );
                }
              }}
              label={t(label)}
              key={value}
            />
          );
        })}
      </div>
      <div className={styles.activityComposer}>
        <InputField
          id={id + '-custom'}
          name="activity_draft"
          ref={input}
          label={t('Otro título o actividad')}
          help={t('Usá letras y espacios.')}
          value={draft}
          autoComplete="off"
          readOnly={atLimit}
          maxLength={otherActivityMaxLength}
          error={error || undefined}
          onChange={(event) => {
            const text = event.currentTarget.value;
            setDraft(text);
            setError('');
            event.currentTarget.setCustomValidity(
              text.trim() ? t('Agregá o borrá el título antes de continuar.') : '',
            );
          }}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
            event.preventDefault();
            addCustom();
          }}
        />
        <Button
          type="button"
          variant="outline"
          onClick={addCustom}
          disabled={!draft.trim() || atLimit}
        >
          <Plus data-icon="inline-start" aria-hidden="true" />
          {t('Agregar')}
        </Button>
      </div>
      {atLimit && (
        <p className={styles.hint}>
          {t('Podés agregar hasta {cantidad} actividades.').replace(
            '{cantidad}',
            String(maxProfileActivities),
          )}
        </p>
      )}
      <span className="sr-only" role="status">
        {status}
      </span>
      {selected.length > 0 && (
        <ol className={styles.activities} role="list" aria-label={t('Tus actividades en orden')}>
          {selected.map((activity, index) => {
            const label =
              activity.kind === 'preset'
                ? t(
                    memberActivities.find(({ value }) => value === activity.value)?.label ??
                      activity.value,
                  )
                : activity.value;
            const removeLabel = t('Quitar {actividad}').replace('{actividad}', label);
            return (
              <li
                className={styles.activity}
                key={activity.kind + ':' + activity.value}
                tabIndex={-1}
              >
                <div className={styles.activitySummary}>
                  <span>{label}</span>
                  <StatusBadge tone={index === 0 ? 'success' : 'neutral'}>
                    {t(index === 0 ? 'Principal' : 'Secundaria')}
                  </StatusBadge>
                </div>
                <div className={styles.activityActions}>
                  {index > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      aria-label={t('Hacer principal: {actividad}').replace('{actividad}', label)}
                      onClick={(event) => {
                        event.currentTarget.closest('li')?.focus();
                        setSelected([activity, ...selected.filter((item) => item !== activity)]);
                        setStatus(
                          t('{actividad} es ahora la actividad principal.').replace(
                            '{actividad}',
                            label,
                          ),
                        );
                      }}
                    >
                      <ArrowUpToLine data-icon="inline-start" aria-hidden="true" />
                      {t('Hacer principal')}
                    </Button>
                  )}
                  <Tooltip
                    label={removeLabel}
                    render={<Button type="button" variant="outline" size="icon" />}
                    onClick={() => {
                      setSelected(selected.filter((item) => item !== activity));
                      setStatus(t('Quitaste {actividad}.').replace('{actividad}', label));
                      if (activity.kind === 'preset') {
                        document.getElementById(id + '-' + activity.value)?.focus();
                      } else {
                        input.current?.focus();
                      }
                    }}
                  >
                    <X aria-hidden="true" />
                  </Tooltip>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </fieldset>
  );
}

'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ActionForm } from '@/components/action-form';
import { Wordmark } from '@/components/brand';
import { useI18n } from '@/components/i18n/provider';
import { Button } from '@/components/ui/button';
import { signOut } from '@/features/auth/actions';
import { saveProfile } from '@/features/members/actions';
import styles from './profile-onboarding-form.module.css';

type Step = { id: string; title: string; content: ReactNode };
type Issue = { step: number; field: string; message: string };
type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
type Translate = ReturnType<typeof useI18n>['t'];

function fieldsIn(container: ParentNode) {
  return [...container.querySelectorAll<Field>('input, select, textarea')];
}

function stepIssue(form: HTMLFormElement, step: Step, index: number, t: Translate): Issue | null {
  const values = new FormData(form);
  const issue = (field: string, message: string) => ({ step: index, field, message });

  if (step.id === 'basics') {
    const name = String(values.get('display_name') ?? '').trim();
    if (name.length < 2 || name.length > 80) {
      return issue('display_name', t('Ingresá un nombre de entre 2 y 80 caracteres.'));
    }
    if (!values.get('country')) return issue('country', t('Elegí un país'));
    if (!values.get('city')) return issue('city', t('Elegí una ciudad'));
  }

  if (step.id === 'interests' && values.getAll('interests').length > 15) {
    return issue('interests', t('Elegí hasta 15 intereses.'));
  }

  const panel = form.querySelector(`[data-onboarding-step="${index}"]`);
  const invalid = panel && fieldsIn(panel).find((field) => !field.validity.valid);
  if (invalid) return issue(invalid.name, invalid.validationMessage);

  if (step.id === 'intro') {
    for (const field of ['github_url', 'linkedin_url', 'website']) {
      const value = String(values.get(field) ?? '');
      if (!value) continue;
      if (!/^https?:\/\//.test(value)) {
        return issue(field, t('Usá un enlace que empiece con https:// o http://.'));
      }
      try {
        if (field === 'github_url' && new URL(value).hostname !== 'github.com') {
          return issue(field, t('Usá tu URL de GitHub.'));
        }
      } catch {
        return issue(field, t('Usá un enlace que empiece con https:// o http://.'));
      }
    }
  }

  return null;
}

export function ProfileOnboardingForm({ steps, next }: { steps: readonly Step[]; next?: string }) {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);
  const [issue, setIssue] = useState<Issue | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const formArea = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);
  const handlingInvalid = useRef(false);
  const errorId = useId();
  const last = index === steps.length - 1;
  const progress = t('Paso {actual} de {total}')
    .replace('{actual}', String(index + 1))
    .replace('{total}', String(steps.length));

  useEffect(() => {
    if (!issue) {
      if (moveFocus.current) heading.current?.focus();
      moveFocus.current = false;
      return;
    }

    const panel = formArea.current?.querySelector(`[data-onboarding-step="${issue.step}"]`);
    const field = panel && fieldsIn(panel).find((control) => control.name === issue.field);
    const target =
      field?.closest('.choice-field')?.querySelector<HTMLElement>('[role=combobox]') ?? field;
    if (!target) {
      heading.current?.focus();
      return;
    }

    const previousDescription = target.getAttribute('aria-describedby');
    const previousInvalid = target.getAttribute('aria-invalid');
    target.setAttribute(
      'aria-describedby',
      [previousDescription, errorId].filter(Boolean).join(' '),
    );
    target.setAttribute('aria-invalid', 'true');
    target.focus();
    return () => {
      if (previousDescription) target.setAttribute('aria-describedby', previousDescription);
      else target.removeAttribute('aria-describedby');
      if (previousInvalid) target.setAttribute('aria-invalid', previousInvalid);
      else target.removeAttribute('aria-invalid');
    };
  }, [errorId, issue, index]);

  function showIssue(nextIssue: Issue) {
    setIndex(nextIssue.step);
    setIssue(nextIssue);
  }

  function goTo(nextIndex: number) {
    moveFocus.current = true;
    setIssue(null);
    setIndex(nextIndex);
  }

  return (
    <div className={styles.screen}>
      <div className={styles.art} aria-hidden="true" />
      <div className={styles.stage}>
        <header className={styles.header}>
          <div className={styles.brand}>
            <Wordmark />
          </div>
          <ActionForm action={signOut} submit={t('Cerrar sesión')} className={styles.signOut} />
        </header>
        <section className={styles.guide} aria-labelledby="onboarding-step-title">
          <div className={styles.progress}>
            <progress aria-label={progress} max={steps.length} value={index + 1} />
            <span aria-hidden="true">{progress}</span>
          </div>
          <h1 id="onboarding-step-title" ref={heading} tabIndex={-1}>
            {steps[index].title}
          </h1>
          <div ref={formArea}>
            <ActionForm
              action={saveProfile}
              submit={t('Crear mi perfil')}
              className={styles.form}
              preserveDraftOnError
              showSubmit={last}
              disabled={!last}
              validateSubmit={(form) => {
                for (const [stepIndex, step] of steps.entries()) {
                  const failure = stepIssue(form, step, stepIndex, t);
                  if (failure) {
                    showIssue(failure);
                    return false;
                  }
                }
                setIssue(null);
                return true;
              }}
              onInvalidCapture={(event) => {
                if (!last) return;
                const field = event.target as Field;
                const panel = field.closest<HTMLElement>('[data-onboarding-step]');
                if (!panel) return;
                event.preventDefault();
                if (handlingInvalid.current) return;
                handlingInvalid.current = true;
                requestAnimationFrame(() => {
                  handlingInvalid.current = false;
                });
                showIssue({
                  step: Number(panel.dataset.onboardingStep),
                  field: field.name,
                  message: field.validationMessage,
                });
              }}
            >
              {next && <input type="hidden" name="next" value={next} />}
              {issue && (
                <p className={styles.error} id={errorId} role="alert">
                  {issue.message}
                </p>
              )}
              <div className={styles.steps}>
                {steps.map(({ id, content }, stepIndex) => (
                  <div key={id} hidden={index !== stepIndex} data-onboarding-step={stepIndex}>
                    {content}
                  </div>
                ))}
              </div>
              <div className={styles.navigation}>
                {index > 0 && (
                  <Button type="button" variant="outline" onClick={() => goTo(index - 1)}>
                    <ArrowLeft size={16} aria-hidden="true" />
                    {t('Anterior')}
                  </Button>
                )}
                {!last && (
                  <Button
                    type="button"
                    className={styles.next}
                    onClick={(event) => {
                      const form = event.currentTarget.form;
                      if (!form) return;
                      const failure = stepIssue(form, steps[index], index, t);
                      if (failure) showIssue(failure);
                      else goTo(index + 1);
                    }}
                  >
                    {t('Siguiente')}
                    <ArrowRight size={16} aria-hidden="true" />
                  </Button>
                )}
              </div>
            </ActionForm>
          </div>
        </section>
      </div>
    </div>
  );
}

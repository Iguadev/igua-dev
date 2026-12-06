'use client';

import { useI18n } from '@/components/i18n/provider';
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  type ComponentProps,
  type SubmitEvent,
} from 'react';
import { Button } from './ui/button';
import { motion, useReducedMotion } from 'motion/react';
import { Check } from 'lucide-react';
export type FormState = { ok?: boolean; message?: string };
export type FormAction = (state: FormState, form: FormData) => Promise<FormState>;
export function ActionForm({
  action,
  children,
  submit = 'Guardar',
  disabled = false,
  className = '',
  danger = false,
  preserveDraftOnError = false,
  showSubmit = true,
  showSaveProgress = false,
  onInvalidCapture,
  validateSubmit,
}: {
  action: FormAction;
  children?: React.ReactNode;
  submit?: string;
  disabled?: boolean;
  className?: string;
  danger?: boolean;
  preserveDraftOnError?: boolean;
  showSubmit?: boolean;
  showSaveProgress?: boolean;
  onInvalidCapture?: ComponentProps<'form'>['onInvalidCapture'];
  validateSubmit?: (form: HTMLFormElement) => boolean;
}) {
  const { t } = useI18n();
  const [state, formAction, pending] = useActionState(action, {});
  const reduced = useReducedMotion();
  const formRef = useRef<HTMLFormElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!preserveDraftOnError) return;
    if (state.ok) {
      formRef.current?.reset();
    } else if (state.message) {
      errorRef.current?.focus();
    }
  }, [preserveDraftOnError, state]);

  function submitDraft(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || disabled || validateSubmit?.(event.currentTarget) === false) return;
    const data = new FormData(event.currentTarget, event.nativeEvent.submitter);
    // A native action submission resets uncontrolled fields even if the action reports a validation error.
    startTransition(() => formAction(data));
  }

  const focusError = preserveDraftOnError && !state.ok;
  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={preserveDraftOnError ? submitDraft : undefined}
      onInvalidCapture={onInvalidCapture}
      className={`form ${className}`}
    >
      {children}
      {state.message && (!showSaveProgress || (!pending && !state.ok)) && (
        <motion.div
          ref={focusError ? errorRef : undefined}
          initial={{ opacity: reduced || focusError ? 1 : 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.15 }}
          role={state.ok ? 'status' : focusError ? undefined : 'alert'}
          aria-live={focusError ? undefined : 'polite'}
          tabIndex={focusError ? -1 : undefined}
          className={`form-message ${state.ok ? '' : 'error'}`}
        >
          {t(state.message)}
        </motion.div>
      )}
      {showSubmit && (
        <Button
          type="submit"
          variant={danger ? 'destructive' : 'default'}
          disabled={disabled}
          pending={pending}
        >
          {pending ? t(showSaveProgress ? 'Guardando…' : 'Un momento…') : t(submit)}
        </Button>
      )}
      {showSaveProgress && (
        <div
          role="status"
          className="flex min-h-5 items-center gap-2 text-sm text-muted-foreground"
        >
          {pending ? (
            <span className={showSubmit ? 'sr-only' : undefined}>{t('Guardando…')}</span>
          ) : state.ok ? (
            <>
              <Check size={16} aria-hidden="true" />
              {t(state.message ?? 'Cambio guardado.')}
            </>
          ) : null}
        </div>
      )}
    </form>
  );
}
export function Field({
  label,
  name,
  type = 'text',
  defaultValue = '',
  required = false,
  placeholder = '',
  maxLength,
  minLength,
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string | number;
  required?: boolean;
  placeholder?: string;
  maxLength?: number;
  minLength?: number;
  autoComplete?: string;
}) {
  return (
    <div>
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={required}
        placeholder={placeholder}
        maxLength={maxLength}
        autoComplete={autoComplete}
        minLength={minLength}
      />
    </div>
  );
}
export function TextArea({
  label,
  name,
  defaultValue = '',
  required = false,
  minLength,
  maxLength,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
}) {
  return (
    <div>
      <label htmlFor={name}>{label}</label>
      <textarea
        id={name}
        name={name}
        defaultValue={defaultValue}
        required={required}
        minLength={minLength}
        maxLength={maxLength}
      />
    </div>
  );
}

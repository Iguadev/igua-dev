'use client';

import {
  startTransition,
  useActionState,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type SubmitEvent,
} from 'react';
import type { FormAction, FormState } from '@/components/action-form';
import { useI18n } from '@/components/i18n/provider';
import { Button } from '@/components/ui/button';
import { notify } from '@/components/ui/toast';
import { profileLinkIssue } from '@/features/members/profile-links';
import { cn } from '@/lib/utils';
import styles from './profile-edit-form.module.css';

function readDraft(data: FormData) {
  const entries = [...data].filter(
    ([name, value]) => name !== 'updates' && !name.startsWith('$ACTION_') && value !== '',
  );
  // Group by field name while preserving the order of values in multi-value fields.
  entries.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return { fields: JSON.stringify(entries), updates: data.get('updates') === 'on' };
}

type Draft = ReturnType<typeof readDraft>;

function hasChanges(draft: Draft, baseline: Draft | null) {
  return !baseline || draft.updates !== baseline.updates || draft.fields !== baseline.fields;
}

export function ProfileEditForm({
  action,
  children,
  className,
  savedUpdates,
}: {
  action: FormAction;
  children: ReactNode;
  className?: string;
  savedUpdates: boolean;
}) {
  const { t } = useI18n();
  const [state, formAction, pending] = useActionState(action, {});
  const [revision, setRevision] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const fields = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const lastFocused = useRef<HTMLElement>(null);
  const baseline = useRef<Draft | null>(null);
  const submitted = useRef<{ draft: Draft; previous: FormState } | null>(null);
  const restoring = useRef(false);

  useLayoutEffect(() => {
    const currentForm = form.current;
    if (!currentForm || !baseline.current || baseline.current.updates === savedUpdates) return;
    // The persisted preference can change in Cuenta while the profile form still holds a draft.
    baseline.current = { ...baseline.current, updates: savedUpdates };
    setDirty(hasChanges(readDraft(new FormData(currentForm)), baseline.current));
  }, [savedUpdates]);

  useEffect(() => {
    const currentForm = form.current;
    const currentFields = fields.current;
    if (!currentForm || !currentFields) return;

    if (baseline.current === null || restoring.current) {
      baseline.current = readDraft(new FormData(currentForm));
    }
    if (restoring.current) {
      restoring.current = false;
      currentFields
        .querySelector<HTMLElement>('input:not([type=hidden], [aria-hidden], :disabled)')
        ?.focus();
    }

    let active = true;
    let queued = false;
    const scheduleComparison = () => {
      if (queued) return;
      queued = true;
      queueMicrotask(() => {
        queued = false;
        if (!active) return;
        const changed = hasChanges(readDraft(new FormData(currentForm)), baseline.current);
        setDirty(changed);
        if (changed) setAnnouncement('');
      });
    };

    // Base UI choices and ordered selections can update submitted values without input events.
    const observer = new MutationObserver(scheduleComparison);
    observer.observe(currentFields, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['value', 'checked', 'disabled', 'name'],
    });
    currentFields.addEventListener('input', scheduleComparison);
    currentFields.addEventListener('change', scheduleComparison);
    return () => {
      active = false;
      observer.disconnect();
      currentFields.removeEventListener('input', scheduleComparison);
      currentFields.removeEventListener('change', scheduleComparison);
    };
  }, [revision]);

  useEffect(() => {
    const sent = submitted.current;
    const currentForm = form.current;
    if (pending || !sent || state === sent.previous || !currentForm) return;

    submitted.current = null;
    if (!state.ok) {
      setError(state.message ? t(state.message) : '');
      return;
    }

    baseline.current = sent.draft;
    const hasNewEdits = hasChanges(readDraft(new FormData(currentForm)), sent.draft);
    if (!hasNewEdits && bar.current?.contains(document.activeElement)) {
      lastFocused.current?.focus();
    }
    setDirty(hasNewEdits);
    if (state.message) notify({ tone: 'success', title: t(state.message) });
  }, [pending, state, t]);

  function submitDraft(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || submitted.current !== null) return;

    const data = new FormData(event.currentTarget, event.nativeEvent.submitter);
    const draft = readDraft(data);
    if (!hasChanges(draft, baseline.current)) return;

    const issue = profileLinkIssue(data);
    if (issue) {
      setError(t(issue.message));
      const field = event.currentTarget.elements.namedItem(issue.field);
      if (field instanceof HTMLInputElement) field.focus();
      return;
    }

    submitted.current = { draft, previous: state };
    setError('');
    setAnnouncement('');
    // Dispatching the action keeps the current fields intact if validation fails.
    startTransition(() => formAction(data));
  }

  function restoreDraft() {
    if (pending || submitted.current !== null) return;

    restoring.current = true;
    setDirty(false);
    setError('');
    setAnnouncement(t('Cambios restaurados.'));
    setRevision((current) => current + 1);
  }

  const showBar = dirty || pending;
  const receipt = error && (
    <p className={styles.error} role="alert">
      {error}
    </p>
  );

  return (
    <form
      ref={form}
      action={formAction}
      onSubmit={submitDraft}
      onInput={() => setError('')}
      className={cn('form', styles.form, className)}
    >
      <div
        key={revision}
        ref={fields}
        className={styles.fields}
        onFocusCapture={(event) => {
          if (event.target instanceof HTMLElement) lastFocused.current = event.target;
        }}
      >
        {children}
      </div>
      <span className="sr-only" role="status">
        {announcement || (dirty ? t('Cambios sin guardar') : '')}
      </span>
      {showBar ? (
        <div className={styles.bar} ref={bar}>
          <div className={styles.copy}>
            <p>{t('Cambios sin guardar')}</p>
            {receipt}
          </div>
          <div className={styles.actions}>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-disabled={pending}
              onClick={restoreDraft}
            >
              {t('Restaurar')}
            </Button>
            <Button type="submit" size="sm" aria-disabled={pending} aria-busy={pending}>
              {pending ? t('Guardando…') : t('Guardar')}
            </Button>
          </div>
        </div>
      ) : (
        receipt
      )}
    </form>
  );
}

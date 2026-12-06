'use client';

import { useActionState } from 'react';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { setResourceSaved } from '@/features/resources/actions';
import { useI18n } from './i18n/provider';
import { Button } from './ui/button';

export function ResourceSaveButton({
  resourceId,
  title,
  saved,
}: {
  resourceId: string;
  title: string;
  saved: boolean;
}) {
  const { t } = useI18n();
  const [state, action, pending] = useActionState(setResourceSaved, {});
  const label = t(saved ? 'Quitar de guardados' : 'Guardar recurso');
  const Icon = saved ? BookmarkCheck : Bookmark;

  return (
    <form action={action} className="grid justify-items-start gap-1">
      <input type="hidden" name="resource_id" value={resourceId} />
      <input type="hidden" name="intent" value={saved ? 'remove' : 'save'} />
      <Button
        type="submit"
        variant="ghost"
        size="sm"
        pending={pending}
        aria-label={`${label} · ${title}`}
      >
        <Icon data-icon="inline-start" aria-hidden="true" />
        {label}
      </Button>
      {state.message && (
        <span role="status" className={state.ok ? 'sr-only' : 'text-sm text-destructive'}>
          {t(state.message)}
        </span>
      )}
    </form>
  );
}

'use client';

import { Ellipsis, UserMinus, UserRoundCheck } from 'lucide-react';
import { startTransition, useActionState, useRef, useState } from 'react';
import type { FormState } from '@/components/action-form';
import { useI18n } from '@/components/i18n/provider';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/overlays';
import { notify } from '@/components/ui/toast';
import { staffMutation } from '@/features/admin/actions';

export function ParticipantActions({
  eventId,
  registrationId,
  displayName,
  confirmed,
  attended,
}: {
  eventId: string;
  registrationId: string;
  displayName: string;
  confirmed: boolean;
  attended: boolean;
}) {
  const { t } = useI18n();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [attendanceState, updateAttendance, attendancePending] = useActionState(
    async (previous: FormState, data: FormData) => {
      const result = await staffMutation(previous, data);
      if (result.ok) notify({ tone: 'success', title: t(result.message ?? 'Cambio guardado.') });
      return result;
    },
    {},
  );
  const [removalState, removeRegistration, removalPending] = useActionState(
    async (previous: FormState, data: FormData) => {
      const result = await staffMutation(previous, data);
      if (result.ok) {
        setConfirmOpen(false);
        notify({ tone: 'success', title: t(result.message ?? 'Cambio guardado.') });
      }
      return result;
    },
    {},
  );

  function toggleAttendance() {
    const data = new FormData();
    data.set('action', 'attendance');
    data.set('event_id', eventId);
    data.set('id', registrationId);
    data.set('attended', attended ? 'false' : 'true');
    startTransition(() => updateAttendance(data));
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          ref={triggerRef}
          render={<Button type="button" size="icon" variant="outline" className="size-10!" />}
          aria-label={t('Acciones de {name}').replace('{name}', displayName)}
          aria-busy={attendancePending || removalPending}
        >
          <Ellipsis size={18} aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent finalFocus={confirmOpen ? false : undefined}>
          <DropdownMenuGroup>
            {confirmed && (
              <DropdownMenuItem
                render={<button type="button" />}
                nativeButton
                disabled={attendancePending || removalPending}
                onClick={toggleAttendance}
              >
                <UserRoundCheck aria-hidden="true" />
                {t(attended ? 'Quitar asistencia' : 'Marcar presente')}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem
              render={<button type="button" />}
              nativeButton
              disabled={attendancePending || removalPending}
              className="text-destructive"
              onClick={() => setConfirmOpen(true)}
            >
              <UserMinus aria-hidden="true" />
              {t('Quitar participante')}
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <span className="sr-only" role="status">
        {attendancePending ? t('Guardando…') : ''}
      </span>
      {attendanceState.message && !attendanceState.ok && !attendancePending && (
        <p role="alert" className="mt-2 max-w-48 text-sm text-destructive">
          {t(attendanceState.message)}
        </p>
      )}
      <Dialog open={confirmOpen} onOpenChange={(open) => !removalPending && setConfirmOpen(open)}>
        <DialogContent
          onOpenAutoFocus={(event) => {
            if (!cancelRef.current) return;
            event.preventDefault();
            cancelRef.current.focus();
          }}
          onCloseAutoFocus={(event) => {
            if (!triggerRef.current) return;
            event.preventDefault();
            triggerRef.current.focus();
          }}
        >
          <DialogTitle>{t('Quitar participante')}</DialogTitle>
          <DialogDescription>
            {t('Vas a cancelar la inscripción de {name}.').replace('{name}', displayName)}
          </DialogDescription>
          <form action={removeRegistration}>
            <input type="hidden" name="action" value="remove_registration" />
            <input type="hidden" name="event_id" value={eventId} />
            <input type="hidden" name="id" value={registrationId} />
            {removalState.message && !removalState.ok && !removalPending && (
              <p role="alert" className="text-sm text-destructive">
                {t(removalState.message)}
              </p>
            )}
            <DialogFooter>
              <Button
                ref={cancelRef}
                type="button"
                variant="outline"
                disabled={removalPending}
                onClick={() => setConfirmOpen(false)}
              >
                {t('Cancelar')}
              </Button>
              <Button type="submit" variant="destructive" pending={removalPending}>
                {t(removalPending ? 'Guardando…' : 'Confirmar baja')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

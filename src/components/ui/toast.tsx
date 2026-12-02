'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Toaster as SonnerToaster, toast } from 'sonner';
import { cn } from '@/lib/utils';
import { feedbackTones } from './feedback-tone';

export type ToastTone = 'success' | 'info' | 'warning' | 'error';
export type ToastOptions = {
  tone: ToastTone;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
  duration?: number;
};

const toasterId = 'igua-notifications';
const icons = { success: CircleCheck, info: Info, warning: TriangleAlert, error: CircleAlert };
const defaultLabels = {
  success: 'Éxito',
  info: 'Información',
  warning: 'Advertencia',
  error: 'Error',
};
const defaultCloseLabel = 'Cerrar notificación';
const Labels = createContext({ tones: defaultLabels, close: defaultCloseLabel });

export function Toaster({
  label = 'Notificaciones',
  closeLabel = defaultCloseLabel,
  toneLabels,
}: {
  label?: string;
  closeLabel?: string;
  toneLabels?: Partial<Record<ToastTone, string>>;
}) {
  return (
    <Labels.Provider value={{ tones: { ...defaultLabels, ...toneLabels }, close: closeLabel }}>
      <SonnerToaster
        id={toasterId}
        theme="dark"
        position="bottom-right"
        containerAriaLabel={label}
        offset={24}
        mobileOffset={16}
        toastOptions={{ className: 'w-full' }}
      />
    </Labels.Provider>
  );
}

function ToastCard({
  tone,
  title,
  description,
  action,
  signal,
  dismiss,
}: Omit<ToastOptions, 'duration'> & { signal: AbortSignal; dismiss: () => void }) {
  const [visible, setVisible] = useState(!signal.aborted);
  const reduced = useReducedMotion();
  const labels = useContext(Labels);
  const Icon = icons[tone];

  useEffect(() => {
    const hide = () => setVisible(false);
    if (signal.aborted) hide();
    signal.addEventListener('abort', hide, { once: true });
    return () => signal.removeEventListener('abort', hide);
  }, [signal]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="message"
          data-slot="toast"
          data-tone={tone}
          initial={reduced ? false : { opacity: 0.7, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduced ? 0 : 3 }}
          transition={{ duration: reduced ? 0 : 0.14, ease: [0.23, 1, 0.32, 1] }}
          className={cn(
            'grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3 rounded-panel border py-3 ps-4 pe-2 font-sans wrap-anywhere',
            feedbackTones[tone === 'error' ? 'destructive' : tone],
          )}
        >
          <Icon className="mt-1 size-5" aria-hidden="true" />
          <div className="grid min-w-0 gap-1 pt-0.5">
            <div className="text-control font-semibold">
              <span className="sr-only">{labels.tones[tone]}. </span>
              {title}
            </div>
            {description && <div className="text-caption">{description}</div>}
            {action && (
              <button
                type="button"
                className="mt-1 min-h-9 w-fit rounded-compact text-start text-caption font-semibold underline decoration-current/55 underline-offset-4 hover:decoration-current"
                onClick={() => {
                  if (signal.aborted) return;
                  dismiss();
                  action.onClick();
                }}
              >
                {action.label}
              </button>
            )}
          </div>
          <button
            type="button"
            aria-label={labels.close}
            onClick={dismiss}
            className="-mt-1 grid size-10 place-items-center rounded-compact hover:bg-current/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function dismissToast(id: string | number) {
  toast.dismiss(id);
}

export function notify({ duration, ...message }: ToastOptions) {
  // Sonner keeps the host mounted during dismissal. Signal the same Motion exit for
  // timeout, swipe and programmatic close while Sonner handles timing and stacking.
  const lifecycle = new AbortController();
  const leave = () => lifecycle.abort();
  return toast.custom(
    (id) => (
      <ToastCard
        {...message}
        signal={lifecycle.signal}
        dismiss={() => {
          leave();
          dismissToast(id);
        }}
      />
    ),
    {
      toasterId,
      duration: duration ?? (message.action ? Infinity : 6000),
      onAutoClose: leave,
      onDismiss: leave,
    },
  );
}

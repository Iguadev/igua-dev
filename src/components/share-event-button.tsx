'use client';

import { Check, Share2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/field';
import styles from './public-event-actions.module.css';

export function ShareEventButton({
  title,
  eventUrl,
  label,
  copied,
  fallback,
  fieldLabel,
}: {
  title: string;
  eventUrl: string;
  label: string;
  copied: string;
  fallback: string;
  fieldLabel: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<'ready' | 'copied' | 'manual'>('ready');

  useEffect(() => {
    if (status !== 'copied') return;
    const timer = setTimeout(() => setStatus('ready'), 2600);
    return () => clearTimeout(timer);
  }, [status]);

  async function shareEvent() {
    setStatus('ready');
    if (navigator.share) {
      try {
        await navigator.share({ title, url: eventUrl });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(eventUrl);
      setStatus('copied');
    } catch {
      setStatus('manual');
    }
  }

  useEffect(() => {
    if (status === 'manual') {
      input.current?.focus();
      input.current?.select();
    }
  }, [status]);

  const Icon = status === 'copied' ? Check : Share2;
  return (
    <>
      <Button type="button" variant="outline" onClick={shareEvent}>
        <Icon size={17} aria-hidden="true" />
        {label}
      </Button>
      <span className={styles.copyStatus} role="status">
        {status === 'copied' ? copied : ''}
      </span>
      {status === 'manual' && (
        <InputField ref={input} label={fieldLabel} help={fallback} value={eventUrl} readOnly />
      )}
    </>
  );
}

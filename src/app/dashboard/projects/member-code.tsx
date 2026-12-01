'use client';

import { Check, Copy } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/field';
import styles from './projects.module.css';

export function MemberCode({
  code,
  label,
  help,
  copy,
  copied,
  fallback,
}: {
  code: string;
  label: string;
  help: string;
  copy: string;
  copied: string;
  fallback: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const helpId = useId();
  const [status, setStatus] = useState<'ready' | 'copied' | 'manual'>('ready');

  useEffect(() => {
    if (status === 'manual') {
      input.current?.focus();
      input.current?.select();
    }
  }, [status]);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setStatus('copied');
    } catch {
      if (input.current) {
        input.current.focus();
        input.current.select();
      }
      setStatus('manual');
    }
  }

  const Icon = status === 'copied' ? Check : Copy;

  return (
    <div className={styles.memberCode}>
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-describedby={helpId}
        onClick={copyCode}
      >
        <Icon size={16} aria-hidden="true" />
        {copy}
      </Button>
      <span id={helpId} className="sr-only">
        {help}
      </span>
      <span className={styles.copyStatus} role="status">
        {status === 'copied' ? copied : ''}
      </span>
      {status === 'manual' && (
        <InputField ref={input} label={label} help={fallback} value={code} readOnly />
      )}
    </div>
  );
}

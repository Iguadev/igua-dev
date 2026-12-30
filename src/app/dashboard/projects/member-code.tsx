'use client';

import { Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/field';
import styles from './projects.module.css';

export function MemberCode({
  code,
  label,
  copy,
  copied,
  fallback,
}: {
  code: string;
  label: string;
  copy: string;
  copied: string;
  fallback: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<'ready' | 'copied' | 'manual'>('ready');

  useEffect(() => {
    if (status === 'copied') {
      const timer = setTimeout(() => setStatus('ready'), 3000);
      return () => clearTimeout(timer);
    }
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
      <Button type="button" variant="outline" size="sm" onClick={copyCode}>
        <Icon size={16} aria-hidden="true" />
        {status === 'copied' ? copied : copy}
      </Button>
      <span className="sr-only" role="status">
        {status === 'copied' ? copied : ''}
      </span>
      {status === 'manual' && (
        <InputField ref={input} label={label} help={fallback} value={code} readOnly />
      )}
    </div>
  );
}

'use client';

import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { SelectField } from '@/components/ui/choice-field';

type VisibilityFieldProps = Pick<
  ComponentProps<typeof SelectField>,
  'name' | 'label' | 'options' | 'defaultValue'
>;

export function ProjectVisibilityField(props: VisibilityFieldProps) {
  const field = useRef<HTMLDivElement>(null);
  const [resetCount, setResetCount] = useState(0);

  useEffect(() => {
    const form = field.current?.closest('form');
    // Base UI stores the selected value outside the native form controls.
    const reset = () => setResetCount((count) => count + 1);
    form?.addEventListener('reset', reset);
    return () => form?.removeEventListener('reset', reset);
  }, []);

  return (
    <div ref={field}>
      <SelectField key={resetCount} {...props} />
    </div>
  );
}

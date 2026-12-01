import { useId, type ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export type FieldCopy = {
  label: string;
  help?: string;
  error?: string;
};

export function fieldDescriptionIds(id: string, { help, error }: Omit<FieldCopy, 'label'>) {
  return [help && id + '-help', error && id + '-error'].filter(Boolean).join(' ') || undefined;
}

export function FieldMessages({ id, help, error }: Omit<FieldCopy, 'label'> & { id: string }) {
  if (!help && !error) return null;
  return (
    <div className="grid min-w-0 gap-1 pt-1">
      {help && (
        <span id={id + '-help'} className="text-caption text-muted-foreground">
          {help}
        </span>
      )}
      {error && (
        <span id={id + '-error'} className="text-caption text-destructive">
          {error}
        </span>
      )}
    </div>
  );
}

const control =
  'ui-control min-h-control w-full min-w-0 px-3 py-2 text-control caret-primary placeholder:text-muted-foreground';
const group = 'flex min-w-0 flex-col gap-2 text-control';

export function InputField({
  id,
  label,
  help,
  error,
  className,
  ...props
}: Omit<ComponentProps<'input'>, 'aria-describedby' | 'aria-invalid'> & FieldCopy) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  return (
    <div className={group} data-slot="ui-field">
      <label className="font-medium" htmlFor={fieldId}>
        {label}
      </label>
      <input
        {...props}
        id={fieldId}
        className={cn(control, className)}
        aria-describedby={fieldDescriptionIds(fieldId, { help, error })}
        aria-invalid={error ? true : undefined}
      />
      <FieldMessages id={fieldId} help={help} error={error} />
    </div>
  );
}

export function TextareaField({
  id,
  label,
  help,
  error,
  className,
  ...props
}: Omit<ComponentProps<'textarea'>, 'aria-describedby' | 'aria-invalid'> & FieldCopy) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  return (
    <div className={group} data-slot="ui-field">
      <label className="font-medium" htmlFor={fieldId}>
        {label}
      </label>
      <textarea
        {...props}
        id={fieldId}
        className={cn(control, 'min-h-24 resize-y', className)}
        aria-describedby={fieldDescriptionIds(fieldId, { help, error })}
        aria-invalid={error ? true : undefined}
      />
      <FieldMessages id={fieldId} help={help} error={error} />
    </div>
  );
}

export function CheckboxField({
  id,
  label,
  help,
  error,
  className,
  ...props
}: Omit<ComponentProps<'input'>, 'type' | 'aria-describedby' | 'aria-invalid'> & FieldCopy) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  return (
    <div className={group} data-slot="ui-field">
      <label
        className="flex min-h-control cursor-pointer items-center gap-3 font-medium"
        htmlFor={fieldId}
      >
        <input
          {...props}
          id={fieldId}
          type="checkbox"
          className={cn('size-5 shrink-0 accent-primary disabled:cursor-not-allowed', className)}
          aria-describedby={fieldDescriptionIds(fieldId, { help, error })}
          aria-invalid={error ? true : undefined}
        />
        {label}
      </label>
      <FieldMessages id={fieldId} help={help} error={error} />
    </div>
  );
}

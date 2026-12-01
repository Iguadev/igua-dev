'use client';

import { Combobox } from '@base-ui/react/combobox';
import { Select } from '@base-ui/react/select';
import { Check, ChevronDown, Search } from 'lucide-react';
import { useContext, useId } from 'react';
import { FieldMessages, fieldDescriptionIds, type FieldCopy } from './field';
import { DialogPortalContainer } from './portal-context';

export type Choice = { value: string; label: string; disabled?: boolean };
type ChoiceFieldProps = {
  name: string;
  options: Choice[];
  defaultValue: string | null;
  disabled?: boolean;
  required?: boolean;
  placeholder?: string;
  onValueChange?: (value: string | null) => void;
} & FieldCopy;

export function SelectField({
  name,
  label,
  options,
  defaultValue,
  disabled,
  required = true,
  placeholder,
  help,
  error,
  onValueChange,
}: ChoiceFieldProps) {
  const id = useId();
  const container = useContext(DialogPortalContainer);
  return (
    <div className="choice-field">
      <Select.Root
        items={options}
        name={name}
        defaultValue={defaultValue}
        required={required}
        disabled={disabled}
        onValueChange={onValueChange}
      >
        <Select.Label className="field-label">{label}</Select.Label>
        <Select.Trigger
          className="ui-control choice-trigger"
          aria-describedby={fieldDescriptionIds(id, { help, error })}
          aria-invalid={error ? true : undefined}
        >
          <Select.Value placeholder={placeholder} />
          <Select.Icon>
            <ChevronDown size={17} aria-hidden="true" />
          </Select.Icon>
        </Select.Trigger>
        <Select.Portal container={container}>
          <Select.Positioner
            className="choice-positioner"
            positionMethod="fixed"
            align="start"
            sideOffset={6}
            alignItemWithTrigger={false}
          >
            <Select.Popup className="choice-popup">
              <Select.List className="choice-list">
                {options.map((option) => (
                  <Select.Item
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                    className="choice-option"
                  >
                    <Select.ItemText>{option.label}</Select.ItemText>
                    <Select.ItemIndicator className="choice-check">
                      <Check size={16} aria-hidden="true" />
                    </Select.ItemIndicator>
                  </Select.Item>
                ))}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
      <FieldMessages id={id} help={help} error={error} />
    </div>
  );
}

type SearchableChoiceProps = Omit<ChoiceFieldProps, 'defaultValue' | 'onValueChange'> & {
  value: Choice | null;
  placeholder: string;
  searchLabel: string;
  emptyMessage: string;
  disabledOptionLabel?: string;
  disabled?: boolean;
  onValueChange: (value: Choice | null) => void;
  onOpenChange?: (open: boolean) => void;
  onQueryChange?: (query: string) => void;
};

export function SearchableChoiceField({
  name,
  label,
  options,
  value,
  placeholder,
  searchLabel,
  emptyMessage,
  disabledOptionLabel,
  disabled,
  required = true,
  help,
  error,
  onValueChange,
  onOpenChange,
  onQueryChange,
}: SearchableChoiceProps) {
  const id = useId();
  const container = useContext(DialogPortalContainer);
  return (
    <div className="choice-field">
      <Combobox.Root
        items={options}
        name={name}
        value={value}
        isItemEqualToValue={(item, selected) => item.value === selected.value}
        onValueChange={onValueChange}
        onOpenChange={onOpenChange}
        onInputValueChange={(query, details) => {
          if (details.reason === 'input-change' || query === '') onQueryChange?.(query);
        }}
        filter={onQueryChange ? null : undefined}
        disabled={disabled}
        required={required}
      >
        <Combobox.Label className="field-label">{label}</Combobox.Label>
        <Combobox.Trigger
          className="ui-control choice-trigger"
          aria-describedby={fieldDescriptionIds(id, { help, error })}
          aria-invalid={error ? true : undefined}
        >
          <Combobox.Value placeholder={placeholder} />
          <Combobox.Icon>
            <ChevronDown size={17} aria-hidden="true" />
          </Combobox.Icon>
        </Combobox.Trigger>
        <Combobox.Portal container={container}>
          <Combobox.Positioner
            className="choice-positioner"
            positionMethod="fixed"
            align="start"
            sideOffset={6}
          >
            <Combobox.Popup className="choice-popup" aria-label={label}>
              <div className="choice-search">
                <Search size={16} aria-hidden="true" />
                <Combobox.Input
                  aria-label={searchLabel}
                  placeholder={searchLabel}
                  autoComplete="off"
                  maxLength={100}
                />
              </div>
              <Combobox.Empty className="choice-empty">{emptyMessage}</Combobox.Empty>
              <Combobox.List className="choice-list">
                {(option: Choice) => (
                  <Combobox.Item
                    key={option.value}
                    value={option}
                    disabled={option.disabled}
                    className="choice-option"
                  >
                    <span>{option.label}</span>
                    {option.disabled && disabledOptionLabel && (
                      <span className="choice-option-status">{disabledOptionLabel}</span>
                    )}
                    <Combobox.ItemIndicator className="choice-check">
                      <Check size={16} aria-hidden="true" />
                    </Combobox.ItemIndicator>
                  </Combobox.Item>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
      <FieldMessages id={id} help={help} error={error} />
    </div>
  );
}

'use client';

import { Autocomplete } from '@base-ui/react/autocomplete';
import { ArrowUpRight, Search, type LucideIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useI18n } from '@/components/i18n/provider';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogIconClose,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/overlays';
import { languagePath } from '@/lib/i18n/routing';
import styles from './admin.module.css';

type Command = { href: string; title: string; Icon: LucideIcon };

export function AdminCommandMenu({
  commands,
  onNavigate,
}: {
  commands: Command[];
  onNavigate: () => void;
}) {
  const { language, t } = useI18n();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onShortcut(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.isComposing ||
        event.key.toLowerCase() !== 'k' ||
        !(event.metaKey || event.ctrlKey) ||
        event.altKey ||
        event.shiftKey ||
        (!open && document.querySelector('[role="dialog"], dialog[open]'))
      ) {
        return;
      }
      event.preventDefault();
      setOpen(!open);
    }

    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, [open]);

  const title = t('Buscar acciones');
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          className={styles.commandTrigger}
          type="button"
          aria-label={title}
          aria-keyshortcuts="Control+K Meta+K"
        >
          <Search size={17} aria-hidden="true" />
          <span>{t('Buscar')}</span>
          <kbd aria-hidden="true">Ctrl/⌘ K</kbd>
        </button>
      </DialogTrigger>
      <DialogContent
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          inputRef.current?.focus();
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="grid gap-1">
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{t('Buscá una sección o acción del panel.')}</DialogDescription>
          </div>
          <DialogIconClose label={t('Cerrar')} />
        </div>
        <Autocomplete.Root
          inline
          open
          autoHighlight="always"
          items={commands}
          itemToStringValue={(item) => t(item.title)}
        >
          <div className="form max-w-none!">
            <Autocomplete.Input
              ref={inputRef}
              aria-label={title}
              placeholder={title}
              onKeyDownCapture={(event) => {
                if (
                  event.key === 'Enter' &&
                  (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229)
                ) {
                  event.stopPropagation();
                }
              }}
            />
          </div>
          <div>
            <Autocomplete.Empty className="text-sm text-muted-foreground">
              {t('No hay acciones que coincidan.')}
            </Autocomplete.Empty>
            <Autocomplete.List className="grid gap-1">
              {(command: Command) => {
                const { Icon, title: label, href } = command;
                return (
                  <Autocomplete.Item
                    key={href}
                    value={command}
                    className="flex cursor-pointer items-center gap-3 rounded-compact px-3 py-2.5 text-sm data-highlighted:bg-accent data-highlighted:text-accent-foreground"
                    onClick={() => {
                      setOpen(false);
                      onNavigate();
                      router.push(languagePath(language, href));
                    }}
                  >
                    <Icon className="shrink-0" size={17} aria-hidden="true" />
                    <span className="flex-1">{t(label)}</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Autocomplete.Item>
                );
              }}
            </Autocomplete.List>
          </div>
        </Autocomplete.Root>
      </DialogContent>
    </Dialog>
  );
}

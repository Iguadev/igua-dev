'use client';

import { useContext, useRef, type ComponentProps } from 'react';
import { Menu } from '@base-ui/react/menu';
import { Popover as PopoverPrimitive } from '@base-ui/react/popover';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './button';
import { DialogPortalContainer } from './portal-context';
import { Tooltip } from './tooltip';

type StyledProps<Props> = Omit<Props, 'className'> & { className?: string };
type Placement = Pick<
  ComponentProps<typeof Menu.Positioner>,
  'align' | 'side' | 'sideOffset' | 'alignOffset' | 'collisionPadding'
>;

const floatingSurface =
  'max-h-(--available-height) max-w-(--available-width) overflow-y-auto overscroll-contain rounded-control bg-popover text-popover-foreground shadow-overlay outline-none';
const heading = 'text-lg leading-tight font-semibold tracking-tight text-balance';
const description = 'text-sm leading-relaxed text-muted-foreground';

export const DropdownMenu = Menu.Root;
export const DropdownMenuTrigger = Menu.Trigger;
export const DropdownMenuGroup = Menu.Group;

export function DropdownMenuContent({
  align = 'end',
  side = 'bottom',
  sideOffset = 6,
  alignOffset,
  collisionPadding = 8,
  className,
  ...props
}: StyledProps<ComponentProps<typeof Menu.Popup>> & Placement) {
  const container = useContext(DialogPortalContainer);
  return (
    <Menu.Portal container={container}>
      <Menu.Positioner
        positionMethod="fixed"
        align={align}
        side={side}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        className="isolate z-(--layer-popover)"
      >
        <Menu.Popup
          data-slot="dropdown-menu-content"
          className={cn(
            floatingSurface,
            'w-max min-w-[min(11rem,var(--available-width))] p-1',
            className,
          )}
          {...props}
        />
      </Menu.Positioner>
    </Menu.Portal>
  );
}

export function DropdownMenuItem({
  className,
  ...props
}: StyledProps<ComponentProps<typeof Menu.Item>>) {
  return (
    <Menu.Item
      data-slot="dropdown-menu-item"
      className={cn(
        'flex min-h-10 cursor-pointer items-center gap-2 rounded-compact px-3 py-2 text-sm leading-snug wrap-anywhere outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:cursor-not-allowed data-disabled:text-muted-foreground [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
        className,
      )}
      {...props}
    />
  );
}

export function DropdownMenuSeparator({
  className,
  ...props
}: StyledProps<ComponentProps<typeof Menu.Separator>>) {
  return (
    <Menu.Separator
      data-slot="dropdown-menu-separator"
      className={cn('mx-2 my-1 h-px bg-border', className)}
      {...props}
    />
  );
}

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;
export const PopoverClose = PopoverPrimitive.Close;

export function PopoverContent({
  align = 'start',
  side = 'bottom',
  sideOffset = 8,
  alignOffset,
  collisionPadding = 8,
  className,
  ...props
}: StyledProps<ComponentProps<typeof PopoverPrimitive.Popup>> & Placement) {
  const container = useContext(DialogPortalContainer);
  return (
    <PopoverPrimitive.Portal container={container}>
      <PopoverPrimitive.Positioner
        positionMethod="fixed"
        align={align}
        side={side}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        className="isolate z-(--layer-popover)"
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          className={cn(floatingSurface, 'grid w-72 gap-2 p-4 wrap-anywhere', className)}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

export function PopoverTitle({
  className,
  ...props
}: StyledProps<ComponentProps<typeof PopoverPrimitive.Title>>) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn(heading, className)}
      {...props}
    />
  );
}

export function PopoverDescription({
  className,
  ...props
}: StyledProps<ComponentProps<typeof PopoverPrimitive.Description>>) {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={cn(description, className)}
      {...props}
    />
  );
}

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogIconClose({ label }: { label: string }) {
  return (
    <DialogClose asChild>
      <Tooltip label={label} render={<Button type="button" variant="outline" size="icon" />}>
        <X size={18} aria-hidden="true" />
      </Tooltip>
    </DialogClose>
  );
}

export function DialogContent({
  className,
  children,
  onEscapeKeyDown,
  ...props
}: ComponentProps<typeof DialogPrimitive.Content>) {
  const portalContainer = useRef<HTMLDivElement>(null);
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        data-slot="dialog-overlay"
        className="fixed inset-0 z-(--layer-overlay) bg-background/75"
      />
      <div className="pointer-events-none fixed inset-0 z-(--layer-dialog) grid place-items-center p-4">
        <DialogPrimitive.Content
          data-slot="dialog-content"
          onEscapeKeyDown={(event) => {
            if (portalContainer.current?.querySelector('[data-open]')) {
              event.preventDefault();
              return;
            }
            onEscapeKeyDown?.(event);
          }}
          className={cn(
            'pointer-events-auto w-full min-w-0 max-w-lg rounded-panel bg-popover text-popover-foreground shadow-overlay outline-none',
            className,
          )}
          {...props}
        >
          <DialogPortalContainer.Provider value={portalContainer}>
            <div className="grid max-h-[calc(100dvh-2rem)] gap-3 overflow-y-auto overscroll-contain p-5 wrap-anywhere sm:p-6">
              {children}
            </div>
            <div ref={portalContainer} />
          </DialogPortalContainer.Provider>
        </DialogPrimitive.Content>
      </div>
    </DialogPrimitive.Portal>
  );
}

export function DialogTitle({ className, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title data-slot="dialog-title" className={cn(heading, className)} {...props} />
  );
}

export function DialogDescription({
  className,
  ...props
}: ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(description, className)}
      {...props}
    />
  );
}

export function DialogFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn('mt-2 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-end', className)}
      {...props}
    />
  );
}

'use client';

import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';
import { useContext, type ComponentProps } from 'react';
import { DialogPortalContainer } from './portal-context';
import styles from './tooltip.module.css';

type TriggerProps = ComponentProps<typeof TooltipPrimitive.Trigger>;

export function Tooltip({
  label,
  side = 'top',
  render,
  'aria-label': ariaLabel = label,
  ...props
}: TriggerProps & {
  label: string;
  render: NonNullable<TriggerProps['render']>;
  side?: ComponentProps<typeof TooltipPrimitive.Positioner>['side'];
}) {
  const container = useContext(DialogPortalContainer);

  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger delay={350} {...props} render={render} aria-label={ariaLabel} />
      <TooltipPrimitive.Portal container={container}>
        <TooltipPrimitive.Positioner
          className={styles.positioner}
          positionMethod="fixed"
          collisionPadding={8}
          side={side}
          sideOffset={6}
        >
          <TooltipPrimitive.Popup className={styles.popup}>{label}</TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}

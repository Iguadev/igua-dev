'use client';

import { createContext, type RefObject } from 'react';

// Keep floating controls in the active dialog's focus scope and stacking context.
export const DialogPortalContainer = createContext<RefObject<HTMLDivElement | null> | undefined>(
  undefined,
);

'use client';

import type { ReactNode } from 'react';
import Script from 'next/script';
import { ArrowRight } from 'lucide-react';

type LumaWindow = Window & { luma?: { initCheckout?: () => void } };

export function LumaCheckout({
  eventId,
  href,
  children,
}: {
  eventId: string;
  href: string;
  children: ReactNode;
}) {
  return (
    <>
      <a
        href={href}
        className="button button-primary"
        data-luma-action="checkout"
        data-luma-event-id={eventId}
      >
        {children}
        <ArrowRight size={17} aria-hidden="true" />
      </a>
      <Script
        id="luma-checkout"
        src="https://embed.lu.ma/checkout-button.js"
        onReady={() => (window as LumaWindow).luma?.initCheckout?.()}
      />
    </>
  );
}

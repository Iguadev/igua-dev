import type { ReactNode } from 'react';
import { Toaster } from '@/components/ui/toast';

export default function DesignSystemLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Toaster closeLabel="Cerrar aviso" label="Notificaciones" />
    </>
  );
}

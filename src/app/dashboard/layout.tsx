import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ShieldCheck } from 'lucide-react';
import { getI18n } from '@/lib/i18n/server';
import { initialCampusNotifications } from '@/lib/campus-notifications';
import { campusSidebarPreferenceKey } from '@/lib/campus-sidebar';
export const dynamic = 'force-dynamic';
import { requireMember } from '@/features/auth/guards';
import { adminAccess } from '@/features/admin/event-access';
import { CampusNavigation } from '@/components/campus-navigation';
import { CampusNotificationProvider } from '@/components/campus-notification-state';
import { WalletVisibilityProvider } from '@/components/wallet-visibility';
import Link from '@/components/localized-link';
import { DropdownMenuItem } from '@/components/ui/overlays';
import { Toaster } from '@/components/ui/toast';
import styles from '@/components/campus.module.css';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { memberDestination } from '@/features/auth/destination';
import { initialCourseEnrollments } from './campus-courses';

const restoreSidebarPreference = `try {
  if (localStorage.getItem('${campusSidebarPreferenceKey}') === 'collapsed') {
    document.currentScript?.parentElement?.setAttribute('data-sidebar-collapsed', '');
  }
} catch {}`;

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: { absolute: `${t('Mi espacio')} | IGUA.DEV` },
    robots: { index: false, follow: false },
    alternates: null,
    openGraph: null,
    twitter: null,
  };
}
export default async function Layout({ children }: { children: React.ReactNode }) {
  const [member, { language, t }] = await Promise.all([requireMember(), getI18n()]);
  if (!member.profile?.onboarded) {
    const h = await headers();
    const path = h.get('x-igua-path');
    if (path !== '/dashboard/profile') redirect(memberDestination(language, path, false));
    return <div data-slot="campus-setup">{children}</div>;
  }
  return (
    <WalletVisibilityProvider key={member.user.id}>
      <CampusNotificationProvider initialNotifications={initialCampusNotifications}>
        <div
          id="campus-shell"
          className={styles.shell}
          data-slot="campus-shell"
          suppressHydrationWarning
        >
          {/* Restore the shell width before paint. Navigation hydrates with a stable initial state. */}
          <script dangerouslySetInnerHTML={{ __html: restoreSidebarPreference }} />
          <a className="skip-link" href="#campus-content">
            {t('Saltar al contenido')}
          </a>
          <CampusNavigation
            memberName={member.profile.display_name}
            administration={
              <Suspense fallback={null}>
                <AdministrationMenuItem label={t('Administración')} />
              </Suspense>
            }
            courseEnrollmentCount={initialCourseEnrollments.length}
          />
          <div className={styles.mainContent} id="campus-content" tabIndex={-1}>
            <div className={styles.mainInner}>{children}</div>
          </div>
        </div>
      </CampusNotificationProvider>
      <Toaster
        label={t('Notificaciones')}
        closeLabel={t('Cerrar aviso')}
        toneLabels={{
          success: t('Éxito'),
          info: t('Información'),
          warning: t('Advertencia'),
          error: t('Error'),
        }}
      />
    </WalletVisibilityProvider>
  );
}

async function AdministrationMenuItem({ label }: { label: string }) {
  const access = await adminAccess().catch(() => null);
  if (!access) return null;

  return (
    <DropdownMenuItem render={<Link href="/admin" prefetch={false} />}>
      <ShieldCheck aria-hidden="true" />
      {label}
    </DropdownMenuItem>
  );
}

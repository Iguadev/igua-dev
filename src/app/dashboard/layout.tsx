import type { Metadata } from 'next';
import { getI18n } from '@/lib/i18n/server';
import { initialCampusNotifications } from '@/lib/campus-notifications';
export const dynamic = 'force-dynamic';
import { requireMember } from '@/features/auth/guards';
import { adminAccess } from '@/features/admin/event-access';
import { CampusNavigation } from '@/components/campus-navigation';
import { CampusNotificationProvider } from '@/components/campus-notification-state';
import { Toaster } from '@/components/ui/toast';
import styles from '@/components/campus.module.css';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { memberDestination } from '@/features/auth/destination';
import { initialCourseEnrollments } from './campus-courses';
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
  const access = await adminAccess();
  return (
    <>
      <CampusNotificationProvider
        key={member.user.id}
        initialNotifications={initialCampusNotifications}
      >
        <div className={styles.shell} data-slot="campus-shell">
          <a className="skip-link" href="#campus-content">
            {t('Saltar al contenido')}
          </a>
          <CampusNavigation
            memberName={member.profile.display_name}
            canAdminister={Boolean(access)}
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
    </>
  );
}

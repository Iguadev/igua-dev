import { getI18n } from '@/lib/i18n/server';
import { localizeMetadata } from '@/lib/seo';
import { notFound } from 'next/navigation';
import { requireMember } from '@/features/auth/guards';
import { adminAccess } from '@/features/admin/event-access';
import { AdminNavigation } from './admin-navigation';
import { Toaster } from '@/components/ui/toast';
import styles from './admin.module.css';

export const dynamic = 'force-dynamic';
const pageMetadata = { title: 'Administración', robots: { index: false, follow: false } };
export async function generateMetadata() {
  const { language } = await getI18n();
  return localizeMetadata(pageMetadata, language);
}
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireMember();
  const [{ t }, access] = await Promise.all([getI18n(), adminAccess()]);
  if (!access) notFound();

  return (
    <div className={styles.shell} data-slot="admin-shell">
      <a className="skip-link" href="#admin-content">
        {t('Saltar al contenido')}
      </a>
      <AdminNavigation
        globalStaff={access.globalStaff}
        fullAdmin={access.fullAdmin}
        displayName={access.profile?.display_name || t('Miembro')}
        role={
          access.fullAdmin
            ? t('Administrador')
            : access.globalStaff
              ? t('Organizador')
              : t('Organizador de evento')
        }
      />
      <div className={styles.main} id="admin-content" tabIndex={-1}>
        {children}
      </div>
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
    </div>
  );
}

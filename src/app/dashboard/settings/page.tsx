import { ArrowUpRight, Bell, LockKeyhole, ShieldCheck, Trash2, UserRound } from 'lucide-react';
import { Suspense } from 'react';
import Link from '@/components/localized-link';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { requireMember } from '@/features/auth/guards';
import { languagePath } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import ui from '../campus-sections.module.css';
import { getSettingsPreferences } from '../profile-data';
import { ProfileVisibility } from '../profile/profile-visibility';
import { CommunityUpdates, DeletionRequest } from './account-controls';
import { ProfileEditor } from './profile-editor';
import { SettingsViews } from './settings-views';
import styles from './settings.module.css';

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: { absolute: `${t('Ajustes')} | IGUA.DEV` } };
}

async function AccountSettings({ member }: { member: Awaited<ReturnType<typeof requireMember>> }) {
  const [{ t, language }, preferences] = await Promise.all([
    getI18n(),
    getSettingsPreferences(member),
  ]);
  if (!preferences)
    return (
      <Alert tone="destructive">
        <AlertDescription>
          {t('No pudimos cargar este espacio.')}{' '}
          <a href={languagePath(language, '/dashboard/settings?tab=cuenta')}>
            {t('Volver a intentar')}
          </a>
        </AlertDescription>
      </Alert>
    );
  const deleting = !!preferences.deletion_requested_at;
  return (
    <div className={styles.account}>
      <div className={styles.preferences}>
        <section id="novedades" className={styles.row} aria-labelledby="updates-title">
          <Bell size={21} aria-hidden="true" />
          <div>
            <h2 className={ui.title} id="updates-title">
              {t('Novedades de la comunidad')}
            </h2>
            <p>
              {t(
                'Elegí si querés recibir avisos de próximos encuentros y otras novedades de IGUA.DEV.',
              )}
            </p>
          </div>
          <CommunityUpdates enabled={preferences.updates} deleting={deleting} />
        </section>
        <section className={styles.row} aria-labelledby="visibility-title">
          <ShieldCheck size={21} aria-hidden="true" />
          <div>
            <h2 className={ui.title} id="visibility-title">
              {t('Visibilidad del perfil')}
            </h2>
            <p>
              {deleting
                ? t('Tu perfil seguirá privado mientras se procesa la solicitud de eliminación.')
                : t(
                    'El directorio puede mostrar tu nombre, ciudad, descripción, GitHub y proyectos publicados si tu perfil es público.',
                  )}
            </p>
            <Link className={ui.link} href="/dashboard/profile#directorio">
              {t('Vista previa del directorio')}
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          {deleting ? (
            <span className={styles.private}>
              <LockKeyhole size={16} aria-hidden="true" />
              {t('Privado')}
            </span>
          ) : (
            <ProfileVisibility publicProfile={!!member.profile?.public_profile} />
          )}
        </section>
      </div>
      <section className={`${styles.row} ${styles.deletion}`} aria-labelledby="delete-title">
        <Trash2 size={21} aria-hidden="true" />
        <div>
          <h2 className={ui.title} id="delete-title">
            {t('Eliminación de la cuenta')}
          </h2>
          {deleting ? (
            <p role="status">
              {t('Tu solicitud de eliminación está registrada. La organización debe procesarla.')}
            </p>
          ) : (
            <p>
              {t(
                'Al enviar la solicitud, tu perfil queda oculto. La organización completa la eliminación de la cuenta y sus archivos.',
              )}
            </p>
          )}
        </div>
        {!deleting && <DeletionRequest />}
      </section>
    </div>
  );
}

export default async function Settings() {
  const [{ t }, member] = await Promise.all([getI18n(), requireMember()]);
  const loading = (
    <div className={ui.group} role="status">
      <span className="sr-only">{t('Cargando…')}</span>
      <Skeleton className="h-44 rounded-panel" />
      <Skeleton className="h-40 rounded-panel" />
    </div>
  );
  return (
    <div className={ui.page}>
      <header className={ui.heading}>
        <h1>{t('Ajustes')}</h1>
        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard/profile">
            <UserRound size={16} aria-hidden="true" />
            {t('Mi perfil')}
          </Link>
        </Button>
      </header>
      <SettingsViews
        profile={
          <Suspense fallback={loading}>
            <ProfileEditor member={member} />
          </Suspense>
        }
        account={
          <Suspense fallback={loading}>
            <AccountSettings member={member} />
          </Suspense>
        }
      />
    </div>
  );
}

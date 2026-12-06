import { Bell, ShieldCheck, Trash2 } from 'lucide-react';
import { Suspense } from 'react';
import { ActionForm } from '@/components/action-form';
import Link from '@/components/localized-link';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import { CheckboxField } from '@/components/ui/field';
import { requireMember } from '@/features/auth/guards';
import { requestDeletion, saveCommunityUpdates } from '@/features/members/actions';
import { getI18n } from '@/lib/i18n/server';
import { CampusBanner } from '../campus-banner';
import { getSettingsPreferences, ProfileEditor } from './profile-editor';
import { SettingsViews } from './settings-views';
import styles from './settings.module.css';

type Member = Awaited<ReturnType<typeof requireMember>>;
type Translate = Awaited<ReturnType<typeof getI18n>>['t'];

function AccountLoading({ label }: { label: string }) {
  return (
    <div className={styles.loading} role="status">
      <span className="sr-only">{label}</span>
    </div>
  );
}

function AccountPreferencesError({ t }: { t: Translate }) {
  return (
    <Alert tone="destructive">
      <AlertDescription>{t('No pudimos cargar este espacio.')}</AlertDescription>
    </Alert>
  );
}

async function CommunityUpdates({ member, t }: { member: Member; t: Translate }) {
  const preferences = await getSettingsPreferences(member);
  if (!preferences) return <AccountPreferencesError t={t} />;
  return (
    <ActionForm action={saveCommunityUpdates} submit={t('Guardar preferencia')}>
      <input type="hidden" name="preferences" value="community-updates" />
      <CheckboxField
        key={String(preferences.updates)}
        name="updates"
        defaultChecked={preferences.updates}
        label={t('Quiero recibir novedades de la comunidad. Puedo cambiarlo cuando quiera.')}
      />
    </ActionForm>
  );
}

async function AccountDeletion({ member, t }: { member: Member; t: Translate }) {
  const preferences = await getSettingsPreferences(member);
  if (!preferences) return <AccountPreferencesError t={t} />;

  if (preferences.deletion_requested_at) {
    return (
      <Alert>
        <AlertDescription>
          {t('Tu solicitud de eliminación está registrada. La organización debe procesarla.')}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <ActionForm action={requestDeletion} submit={t('Solicitar eliminación de mi cuenta')} danger>
      <CheckboxField
        name="confirm"
        required
        label={t(
          'Quiero solicitar la eliminación de mi cuenta y entiendo que la organización debe completarla.',
        )}
      />
    </ActionForm>
  );
}

function AccountSettings({ member, t }: { member: Member; t: Translate }) {
  return (
    <div className={styles.account}>
      <div className={styles.preferences}>
        <section id="novedades" aria-labelledby="updates-settings-title">
          <Card className={styles.settingCard}>
            <CardHeader className={styles.cardHeading}>
              <Bell size={19} className={styles.settingIcon} aria-hidden="true" />
              <div className={styles.cardCopy}>
                <h2 className={styles.heading} id="updates-settings-title">
                  {t('Novedades de la comunidad')}
                </h2>
                <CardDescription>
                  {t(
                    'Elegí si querés recibir avisos de próximos encuentros y otras novedades de IGUA.DEV.',
                  )}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className={styles.cardBody}>
              <Suspense fallback={<AccountLoading label={t('Cargando…')} />}>
                <CommunityUpdates member={member} t={t} />
              </Suspense>
            </CardContent>
          </Card>
        </section>
        <section aria-labelledby="privacy-settings-title">
          <Card className={styles.settingCard}>
            <CardHeader className={styles.cardHeading}>
              <ShieldCheck size={19} className={styles.settingIcon} aria-hidden="true" />
              <div className={styles.cardCopy}>
                <h2 className={styles.heading} id="privacy-settings-title">
                  {t('Visibilidad del perfil')}
                </h2>
                <CardDescription>
                  {t('Elegí si querés que tu perfil sea público o privado.')}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className={styles.cardBody}>
              <Button variant="outline" asChild>
                <Link href="/dashboard/profile">{t('Mi perfil')}</Link>
              </Button>
            </CardContent>
          </Card>
        </section>
      </div>
      <section className={styles.deletion} aria-labelledby="deletion-settings-title">
        <Card className={styles.settingCard}>
          <CardHeader className={styles.cardHeading}>
            <Trash2 size={19} className={styles.settingIcon} aria-hidden="true" />
            <div className={styles.cardCopy}>
              <h2 className={styles.heading} id="deletion-settings-title">
                {t('Solicitar eliminación.')}
              </h2>
              <CardDescription>
                {t(
                  'Ocultamos tu perfil al registrar la solicitud. La organización debe completar la eliminación de la cuenta y sus archivos; la solicitud no la borra de inmediato.',
                )}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className={styles.cardBody}>
            <Suspense fallback={<AccountLoading label={t('Cargando…')} />}>
              <AccountDeletion member={member} t={t} />
            </Suspense>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

export default async function Settings() {
  const [{ t }, member] = await Promise.all([getI18n(), requireMember()]);

  return (
    <>
      <CampusBanner section="settings" title={t('Ajustes')} />
      <SettingsViews
        profile={
          <Suspense fallback={<AccountLoading label={t('Cargando…')} />}>
            <ProfileEditor member={member} />
          </Suspense>
        }
        account={<AccountSettings member={member} t={t} />}
      />
    </>
  );
}

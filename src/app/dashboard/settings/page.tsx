import { ActionForm } from '@/components/action-form';
import Link from '@/components/localized-link';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import { CheckboxField } from '@/components/ui/field';
import { requireMember } from '@/features/auth/guards';
import { requestDeletion, saveCommunityUpdates } from '@/features/members/actions';
import { getI18n } from '@/lib/i18n/server';
import { CampusBanner } from '../campus-banner';
import { CampusViews } from '../campus-views';
import { ProfileEditor } from './profile-editor';
import styles from './settings.module.css';

const settingsPath = '/dashboard/settings';

async function AccountSettings({ member }: { member: Awaited<ReturnType<typeof requireMember>> }) {
  const [{ t }, { data, error }] = await Promise.all([
    getI18n(),
    member.client
      .from('member_preferences')
      .select('deletion_requested_at,updates')
      .eq('member_id', member.user.id)
      .single(),
  ]);
  if (error) throw new Error('Could not load preferences');

  return (
    <div className={styles.account}>
      <section aria-labelledby="privacy-settings-title">
        <Card>
          <CardHeader>
            <h2 className={styles.heading} id="privacy-settings-title">
              {t('Privacidad y comunicaciones.')}
            </h2>
            <CardDescription>
              {t('Elegí la visibilidad desde')}{' '}
              <Link className={styles.profileLink} href="/dashboard/profile">
                {t('Mi perfil')}
              </Link>
              {'.'}
            </CardDescription>
          </CardHeader>
        </Card>
      </section>
      <section id="novedades" aria-labelledby="updates-settings-title">
        <Card>
          <CardHeader>
            <h2 className={styles.heading} id="updates-settings-title">
              {t('Novedades de la comunidad')}
            </h2>
            <CardDescription>
              {t(
                'Elegí si querés recibir avisos de próximos encuentros y otras novedades de IGUA.DEV.',
              )}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ActionForm action={saveCommunityUpdates} submit={t('Guardar preferencia')}>
              <input type="hidden" name="preferences" value="community-updates" />
              <CheckboxField
                name="updates"
                defaultChecked={data.updates}
                label={t(
                  'Quiero recibir novedades de la comunidad. Puedo cambiarlo cuando quiera.',
                )}
              />
            </ActionForm>
          </CardContent>
        </Card>
      </section>
      <section aria-labelledby="deletion-settings-title">
        <Card>
          <CardHeader>
            <h2 className={styles.heading} id="deletion-settings-title">
              {t('Solicitar eliminación.')}
            </h2>
            <CardDescription>
              {t(
                'Ocultamos tu perfil al registrar la solicitud. La organización debe completar la eliminación de la cuenta y sus archivos; la solicitud no la borra de inmediato.',
              )}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data?.deletion_requested_at ? (
              <Alert>
                <AlertDescription>
                  {t(
                    'Tu solicitud de eliminación está registrada. La organización debe procesarla.',
                  )}
                </AlertDescription>
              </Alert>
            ) : (
              <ActionForm
                action={requestDeletion}
                submit={t('Solicitar eliminación de mi cuenta')}
                className={styles.deletionForm}
                danger
              >
                <CheckboxField
                  name="confirm"
                  required
                  label={t(
                    'Quiero solicitar la eliminación de mi cuenta y entiendo que la organización debe completarla.',
                  )}
                />
              </ActionForm>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

export default async function Settings({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const [{ t }, member, { tab }] = await Promise.all([getI18n(), requireMember(), searchParams]);
  const account = tab === 'cuenta';

  return (
    <>
      <CampusBanner section="settings" title={t('Ajustes')} />
      <CampusViews
        label={t('Vistas de ajustes')}
        current={account ? 'cuenta' : 'perfil'}
        items={[
          { id: 'perfil', label: t('Perfil'), href: settingsPath },
          { id: 'cuenta', label: t('Cuenta'), href: `${settingsPath}?tab=cuenta` },
        ]}
      >
        {account ? <AccountSettings member={member} /> : <ProfileEditor member={member} />}
      </CampusViews>
    </>
  );
}

import { CampusNotificationFeed } from '@/components/campus-notifications-popover';
import { getI18n } from '@/lib/i18n/server';
import { CampusBanner } from '../campus-banner';

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: { absolute: `${t('Notificaciones')} | IGUA.DEV` } };
}

export default async function Notifications() {
  const { t } = await getI18n();
  return (
    <>
      <CampusBanner section="settings" title={t('Notificaciones')} />
      <CampusNotificationFeed />
    </>
  );
}

import { redirect } from 'next/navigation';
import { languagePath } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';

export default async function Notifications() {
  const { language } = await getI18n();
  redirect(languagePath(language, '/dashboard'));
}

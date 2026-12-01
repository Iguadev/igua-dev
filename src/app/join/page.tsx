import { AuthScreen } from '@/components/auth-screen';
import { getI18n } from '@/lib/i18n/server';
import { localizeMetadata } from '@/lib/seo';

const pageMetadata = {
  title: 'Sumate a la comunidad',
  description:
    'Sumate gratis a IGUA.DEV. Un lugar para aprender, construir y conectar desde Puerto Iguazú.',
  alternates: { canonical: '/join' },
};
export async function generateMetadata() {
  const { language } = await getI18n();
  return localizeMetadata(pageMetadata, language);
}
export default function Join() {
  return <AuthScreen title="Sumate a IGUA.DEV" />;
}

import { AuthScreen } from '@/components/auth-screen';
import { getI18n } from '@/lib/i18n/server';
import { localizeMetadata } from '@/lib/seo';

const pageMetadata = { title: 'Ingresar', robots: { index: false, follow: false } };
export async function generateMetadata() {
  const { language } = await getI18n();
  return localizeMetadata(pageMetadata, language);
}
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const query = await searchParams;
  const next = typeof query.next === 'string' ? query.next : undefined;
  return <AuthScreen title="Ingresá a IGUA.DEV" next={next} />;
}

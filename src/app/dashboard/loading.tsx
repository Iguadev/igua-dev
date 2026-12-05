import { BrandLoader } from '@/components/ui/brand-loader';
import { getI18n } from '@/lib/i18n/server';

export default async function CampusLoading() {
  const { t } = await getI18n();

  return <BrandLoader label={t('Cargando…')} />;
}

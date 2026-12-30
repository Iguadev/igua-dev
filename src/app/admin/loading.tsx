import { getI18n } from '@/lib/i18n/server';
import { Skeleton } from '@/components/ui/skeleton';

export default async function Loading() {
  const { t } = await getI18n();
  return (
    <div role="status" className="grid gap-6">
      <span className="sr-only">{t('Cargando…')}</span>
      <Skeleton className="h-9 w-44" />
      <Skeleton className="h-52 rounded-panel" />
      <Skeleton className="h-64 rounded-panel" />
    </div>
  );
}

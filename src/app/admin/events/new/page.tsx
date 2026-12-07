import { getI18n } from '@/lib/i18n/server';
import { requireStaff } from '@/features/auth/guards';
import { EventForm } from '@/components/event-form';
import Link from '@/components/localized-link';
import { Card, CardContent } from '@/components/ui/card';
export default async function NewEvent() {
  const [{ t }, member] = await Promise.all([getI18n(), requireStaff()]);
  const { data, error } = await member.client.from('venues').select('id,name').order('name');
  if (error) throw new Error('Could not load venues');
  return (
    <div className="grid gap-6">
      <Link href="/admin/events" className="text-link w-fit">
        {t('Volver a eventos')}
      </Link>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t('Crear evento')}</h1>
      <p className="text-sm text-muted-foreground">
        {t('Después de crear el borrador podés cargar la portada y editar la agenda.')}
      </p>
      <Card>
        <CardContent>
          <EventForm venues={data} />
        </CardContent>
      </Card>
    </div>
  );
}

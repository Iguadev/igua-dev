import Image from 'next/image';
import { notFound } from 'next/navigation';
import { EventAgenda, EventRecap } from '@/components/event-agenda-recap';
import { EventOrganizers, EventVenue } from '@/components/event-public-details';
import Link from '@/components/localized-link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { publicEventOrganizers, requireEventManager } from '@/features/admin/event-access';
import { eventEditorial } from '@/features/events/editorial';
import type { Event } from '@/lib/data';
import { languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { eventDate } from '@/lib/utils';
import { EventAdminHeader } from '../event-admin-header';

export default async function PreviewEvent({ params }: { params: Promise<{ id: string }> }) {
  const [{ t, language }, { id }] = await Promise.all([getI18n(), params]);
  const member = await requireEventManager(id);
  const [result, organizers, editorial] = await Promise.all([
    member.client
      .from('events')
      .select('*,venues(name,address,map_url)')
      .eq('id', id)
      .maybeSingle(),
    publicEventOrganizers(id),
    eventEditorial(id),
  ]);
  if (result.error) throw new Error('Could not load event preview');
  if (!result.data) notFound();
  const event = result.data as Event;
  const cover = event.cover_path
    ? (await member.client.storage.from('covers').createSignedUrl(event.cover_path, 3600)).data
    : null;
  return (
    <div className="grid gap-6">
      <EventAdminHeader event={event} current="preview" canManageTeam={member.globalStaff} />
      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">{t('Vista previa')}</h2>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/admin/events/${id}/edit`}>{t('Volver a editar')}</Link>
          </Button>
        </CardHeader>
        <CardContent className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(13rem,1fr)]">
          <article className="prose min-w-0 [overflow-wrap:anywhere]">
            {cover && (
              <div className="relative aspect-video overflow-hidden rounded-md bg-muted">
                <Image
                  src={cover.signedUrl}
                  alt=""
                  fill
                  sizes="(max-width: 1024px) 85vw, 48vw"
                  className="object-cover"
                  unoptimized
                />
              </div>
            )}
            <p>{event.description}</p>
            <EventAgenda items={editorial.agenda} timeZone={event.time_zone} />
            <EventOrganizers organizers={organizers} />
            <EventRecap recap={event.recap} photos={editorial.photos} video={editorial.video} />
          </article>
          <aside className="info-panel">
            <dl>
              <dt>{t('Inicio')}</dt>
              <dd>
                <time dateTime={event.starts_at}>
                  {eventDate(event.starts_at, event.time_zone, languageTags[language])}
                </time>
              </dd>
              <dt>{t('Fin')}</dt>
              <dd>
                <time dateTime={event.ends_at}>
                  {eventDate(event.ends_at, event.time_zone, languageTags[language])}
                </time>
              </dd>
              <dt>{t('Dónde')}</dt>
              <dd>
                <EventVenue event={event} />
              </dd>
              <dt>{t('Capacidad')}</dt>
              <dd>
                {event.capacity} {t('lugares en total.')}
              </dd>
            </dl>
          </aside>
        </CardContent>
      </Card>
    </div>
  );
}

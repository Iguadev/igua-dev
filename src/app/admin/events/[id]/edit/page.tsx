import Image from 'next/image';
import { notFound } from 'next/navigation';
import Link from '@/components/localized-link';
import { ActionForm, Field, TextArea } from '@/components/action-form';
import { EventCoverCrop } from '@/components/event-cover-crop';
import { EventForm } from '@/components/event-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { staffMutation } from '@/features/admin/actions';
import { eventOnlineUrl, requireEventManager } from '@/features/admin/event-access';
import { eventEditorial } from '@/features/events/editorial';
import { getI18n } from '@/lib/i18n/server';
import type { Event } from '@/lib/data';
import { EventAdminHeader } from '../event-admin-header';
import { EventEditorialForm } from './editorial-form';

export default async function EditEvent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const [{ t }, { id }, { saved }] = await Promise.all([getI18n(), params, searchParams]);
  const member = await requireEventManager(id);
  const [result, venues, programs, onlineUrl, editorial] = await Promise.all([
    member.client.from('events').select('*').eq('id', id).maybeSingle(),
    member.client.from('venues').select('id,name').order('name'),
    member.globalStaff
      ? member.client.from('programs').select('id,title').order('title')
      : Promise.resolve({ data: [], error: null }),
    eventOnlineUrl(id),
    eventEditorial(id),
  ]);
  if (result.error || venues.error || programs.error)
    throw new Error('Could not load event editor');
  if (!result.data) notFound();
  const event = result.data as Event;
  const cover = event.cover_path
    ? (await member.client.storage.from('covers').createSignedUrl(event.cover_path, 3600)).data
    : null;
  return (
    <div className="grid gap-6">
      <EventAdminHeader event={event} current="edit" canManageTeam={member.globalStaff} />
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" asChild>
          <Link href={`/admin/events/${id}/preview`}>{t('Vista previa')}</Link>
        </Button>
        {event.status !== 'draft' && (
          <Button variant="outline" size="sm" asChild>
            <Link href={`/events/${event.slug}`}>{t('Ver página pública ↗')}</Link>
          </Button>
        )}
      </div>
      {saved && (
        <div className="form-message" role="status">
          {t('Evento guardado.')}
        </div>
      )}
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(15rem,1fr)]">
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">{t('Detalles del evento')}</h2>
          </CardHeader>
          <CardContent>
            <EventForm
              event={event}
              venues={venues.data}
              onlineUrl={onlineUrl ?? ''}
              canPublish={member.globalStaff}
            />
          </CardContent>
        </Card>
        <div className="grid gap-5">
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">{t('Portada')}</h2>
            </CardHeader>
            <CardContent className="grid gap-4">
              {cover && (
                <div className="relative aspect-video overflow-hidden rounded-md bg-muted">
                  <Image
                    src={cover.signedUrl}
                    fill
                    alt=""
                    sizes="(max-width: 1280px) 90vw, 24rem"
                    className="object-cover"
                    unoptimized
                  />
                </div>
              )}
              <EventCoverCrop
                key={event.cover_path ?? 'new-cover'}
                eventId={id}
                labels={{
                  submit: t('Guardar portada'),
                  file: t('Imagen PNG, JPG o WebP, hasta 12 MB antes de recortar'),
                  drop: t('Arrastrá una imagen acá o elegí un archivo.'),
                  crop: t('Vista previa del recorte'),
                  horizontal: t('Encuadre horizontal'),
                  vertical: t('Encuadre vertical'),
                  invalid: t('Elegí una imagen PNG, JPG o WebP válida de hasta 12 MB.'),
                }}
              />
            </CardContent>
          </Card>
          {member.globalStaff && (
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold">{t('Contenido relacionado')}</h2>
              </CardHeader>
              <CardContent className="grid gap-6">
                <details>
                  <summary className="cursor-pointer">{t('Agregar una persona invitada.')}</summary>
                  <ActionForm
                    action={staffMutation}
                    submit={t('Agregar speaker')}
                    className="mt-4"
                    preserveDraftOnError
                  >
                    <input type="hidden" name="action" value="speaker" />
                    <input type="hidden" name="event_id" value={id} />
                    <Field name="display_name" label={t('Nombre público')} required />
                    <TextArea
                      name="bio"
                      label={t('Bio (con autorización para publicar)')}
                      maxLength={1500}
                    />
                  </ActionForm>
                </details>
                {programs.data.length > 0 && (
                  <details>
                    <summary className="cursor-pointer">{t('Asociar a un programa.')}</summary>
                    <ActionForm
                      action={staffMutation}
                      submit={t('Asociar programa')}
                      className="mt-4"
                    >
                      <input type="hidden" name="action" value="program_event" />
                      <input type="hidden" name="event_id" value={id} />
                      <div>
                        <label htmlFor="program_id">{t('Programa')}</label>
                        <select id="program_id" name="program_id" required>
                          {programs.data.map((program) => (
                            <option value={program.id} key={program.id}>
                              {program.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    </ActionForm>
                  </details>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
      <EventEditorialForm eventId={id} eventStart={event.starts_at} editorial={editorial} />
    </div>
  );
}

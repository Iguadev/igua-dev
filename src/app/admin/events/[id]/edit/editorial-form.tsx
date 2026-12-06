import Image from 'next/image';
import { ActionForm } from '@/components/action-form';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { InputField, TextareaField } from '@/components/ui/field';
import { agendaInputDate, type eventEditorial } from '@/features/events/editorial';
import { updateEventEditorial } from '@/features/events/editorial-actions';
import { recapVideoLinks } from '@/features/events/recap-video';
import { getI18n } from '@/lib/i18n/server';
import { eventDate } from '@/lib/utils';
import { languageTags } from '@/lib/i18n/routing';

type Editorial = Awaited<ReturnType<typeof eventEditorial>>;

async function AgendaFields({
  eventId,
  eventStart,
  item,
}: {
  eventId: string;
  eventStart: string;
  item?: Editorial['agenda'][number];
}) {
  const { t } = await getI18n();
  const prefix = item?.id ?? 'new-activity';
  const title = `${prefix}-title`;
  const start = `${prefix}-start`;
  const end = `${prefix}-end`;
  const description = `${prefix}-description`;
  return (
    <ActionForm
      action={updateEventEditorial}
      submit={item ? t('Guardar actividad') : t('Agregar actividad')}
      className="mt-4"
      preserveDraftOnError
      showSaveProgress
    >
      <input type="hidden" name="event_id" value={eventId} />
      <input type="hidden" name="action" value="save_agenda" />
      {item && <input type="hidden" name="id" value={item.id} />}
      <InputField
        id={title}
        name="title"
        label={t('Título')}
        required
        maxLength={150}
        defaultValue={item?.title}
      />
      <div className="form-row">
        <InputField
          id={start}
          name="starts_at"
          label={t('Inicio')}
          type="datetime-local"
          required
          defaultValue={agendaInputDate(item?.starts_at ?? eventStart)}
        />
        <InputField
          id={end}
          name="ends_at"
          label={t('Fin (opcional)')}
          type="datetime-local"
          defaultValue={agendaInputDate(item?.ends_at ?? null)}
        />
      </div>
      <TextareaField
        id={description}
        name="description"
        label={t('Descripción')}
        maxLength={1200}
        defaultValue={item?.description ?? ''}
      />
    </ActionForm>
  );
}

export async function EventEditorialForm({
  eventId,
  eventStart,
  editorial,
}: {
  eventId: string;
  eventStart: string;
  editorial: Editorial;
}) {
  const { t, language } = await getI18n();
  if (!editorial.configured) {
    return (
      <p className="notice">
        {t('La agenda y el contenido del recap se habilitan al actualizar la base de datos.')}
      </p>
    );
  }
  return (
    <div className="grid gap-5">
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">{t('Agenda del evento')}</h2>
        </CardHeader>
        <CardContent className="grid gap-4">
          {editorial.agenda.map((activity) => (
            <details className="rounded-lg border border-border p-4" key={activity.id}>
              <summary className="cursor-pointer font-medium">
                {activity.title}{' '}
                <time className="text-sm text-muted-foreground" dateTime={activity.starts_at}>
                  {eventDate(activity.starts_at, undefined, languageTags[language])}
                </time>
              </summary>
              <AgendaFields eventId={eventId} eventStart={eventStart} item={activity} />
              <ActionForm
                action={updateEventEditorial}
                submit={t('Quitar actividad')}
                className="mt-4"
                danger
                showSaveProgress
              >
                <input type="hidden" name="action" value="remove_agenda" />
                <input type="hidden" name="event_id" value={eventId} />
                <input type="hidden" name="id" value={activity.id} />
              </ActionForm>
            </details>
          ))}
          <details open={!editorial.agenda.length}>
            <summary className="cursor-pointer font-medium">{t('Agregar actividad')}</summary>
            <AgendaFields eventId={eventId} eventStart={eventStart} />
          </details>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">{t('Fotos y video del encuentro')}</h2>
        </CardHeader>
        <CardContent className="grid gap-6">
          <section aria-labelledby="recap-photo-editor" className="grid gap-3">
            <h3 id="recap-photo-editor" className="font-medium">
              {t('Fotos del encuentro')}
            </h3>
            {editorial.photos.length > 0 && (
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" role="list">
                {editorial.photos.map((photo) => (
                  <li key={photo.id} className="grid content-start gap-2">
                    {photo.url && (
                      <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-muted">
                        <Image
                          src={photo.url}
                          fill
                          alt={photo.alt_text}
                          sizes="(max-width: 640px) 90vw, 16rem"
                          className="object-cover"
                          unoptimized
                        />
                      </div>
                    )}
                    <p className="text-sm text-muted-foreground">
                      {photo.caption || photo.alt_text}
                    </p>
                    <ActionForm
                      action={updateEventEditorial}
                      submit={t('Quitar foto')}
                      danger
                      showSaveProgress
                    >
                      <input type="hidden" name="action" value="remove_photo" />
                      <input type="hidden" name="event_id" value={eventId} />
                      <input type="hidden" name="id" value={photo.id} />
                    </ActionForm>
                  </li>
                ))}
              </ul>
            )}
            <ActionForm
              action={updateEventEditorial}
              submit={t('Subir foto')}
              preserveDraftOnError
              showSaveProgress
            >
              <input type="hidden" name="event_id" value={eventId} />
              <input type="hidden" name="action" value="add_photo" />
              <InputField
                id="recap-photo"
                name="photo"
                label={t('Imagen PNG, JPG o WebP, hasta 2 MB')}
                accept="image/png,image/jpeg,image/webp"
                type="file"
                required
              />
              <InputField
                name="alt_text"
                label={t('Descripción de la imagen')}
                required
                minLength={2}
                maxLength={240}
              />
              <InputField name="caption" label={t('Pie de foto (opcional)')} maxLength={300} />
            </ActionForm>
          </section>
          <section aria-labelledby="recap-video-editor" className="grid gap-3">
            <h3 id="recap-video-editor" className="font-medium">
              {t('Video del encuentro')}
            </h3>
            <ActionForm
              action={updateEventEditorial}
              submit={t('Guardar video')}
              preserveDraftOnError
              showSaveProgress
            >
              <input type="hidden" name="event_id" value={eventId} />
              <input type="hidden" name="action" value="save_video" />
              <InputField
                name="video_url"
                label={t('Enlace de YouTube o Vimeo')}
                type="url"
                required
                defaultValue={editorial.video ? recapVideoLinks(editorial.video).external : ''}
              />
            </ActionForm>
            {editorial.video && (
              <ActionForm
                action={updateEventEditorial}
                submit={t('Quitar video')}
                danger
                showSaveProgress
              >
                <input type="hidden" name="event_id" value={eventId} />
                <input type="hidden" name="action" value="remove_video" />
              </ActionForm>
            )}
          </section>
        </CardContent>
      </Card>
    </div>
  );
}

import { getI18n } from '@/lib/i18n/server';
import { eventTimeZone } from '@/lib/utils';
import { ActionForm, Field, TextArea } from './action-form';
import { saveEvent } from '@/features/admin/actions';
import type { Event } from '@/lib/data';
import { EventModalityFields } from './event-modality-fields';

const eventInputFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: eventTimeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

function eventInputDate(date: string | null | undefined) {
  if (!date) return '';
  const parts = Object.fromEntries(
    eventInputFormatter.formatToParts(new Date(date)).map(({ type, value }) => [type, value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}`;
}

export async function EventForm({
  event,
  venues,
  canPublish = false,
  onlineUrl = '',
}: {
  event?: Event;
  venues: { id: string; name: string }[];
  canPublish?: boolean;
  onlineUrl?: string;
}) {
  const { t } = await getI18n();
  const dates = [
    { key: 'starts_at', title: t('Inicio'), required: true },
    { key: 'ends_at', title: t('Fin'), required: true },
    { key: 'registration_opens_at', title: t('Apertura de inscripción (opcional)') },
    { key: 'registration_closes_at', title: t('Cierre de inscripción (opcional)') },
  ] as const;
  return (
    <ActionForm
      action={saveEvent}
      submit={event ? t('Guardar evento') : t('Crear borrador')}
      preserveDraftOnError
      showSaveProgress
    >
      {event && <input type="hidden" name="id" value={event.id} />}
      {!event && <input type="hidden" name="status" value="draft" />}
      <div className="form-row">
        <Field
          name="title"
          label={t('Título')}
          defaultValue={event?.title}
          required
          minLength={3}
          maxLength={150}
        />
        <Field
          name="slug"
          label={t('Slug único (minúsculas y guiones)')}
          defaultValue={event?.slug}
          required
          maxLength={160}
        />
      </div>
      <TextArea
        name="description"
        label={t('Descripción')}
        defaultValue={event?.description}
        required
        minLength={20}
        maxLength={15000}
      />
      <div className="form-row">
        <Field
          name="category"
          label={t('Categoría')}
          defaultValue={event?.category}
          required
          minLength={2}
          maxLength={60}
        />
        <div>
          <label htmlFor="capacity">{t('Capacidad')}</label>
          <input
            id="capacity"
            name="capacity"
            type="number"
            min={1}
            max={10000}
            defaultValue={event?.capacity ?? 30}
            required
          />
        </div>
      </div>
      <fieldset>
        <legend>{t('Horario de Iguazú (UTC−3)')}</legend>
        <div className="form-row">
          {dates.map((date) => (
            <div key={date.key}>
              <label htmlFor={date.key}>{date.title}</label>
              <input
                id={date.key}
                name={date.key}
                type="datetime-local"
                step="1"
                defaultValue={eventInputDate(event?.[date.key])}
                required={'required' in date}
              />
            </div>
          ))}
        </div>
      </fieldset>
      <EventModalityFields
        initialModality={event ? (event.modality ?? '') : 'in_person'}
        venueId={event?.venue_id ?? ''}
        onlineUrl={onlineUrl}
        venues={venues}
        labels={{
          modality: t('Modalidad'),
          unspecified: t('Sin modalidad definida'),
          inPerson: t('Presencial'),
          online: t('Online'),
          hybrid: t('Híbrido'),
          venue: t('Espacio'),
          noVenue: t('Lugar a confirmar'),
          onlineUrl: t('Enlace de acceso online'),
          onlineHint: t('Visible para participantes confirmados y el equipo del evento.'),
        }}
      />
      <div className="form-row">
        {event && canPublish && (
          <div>
            <label htmlFor="status">{t('Publicación')}</label>
            <select id="status" name="status" defaultValue={event.status}>
              <option value="draft">{t('Borrador')}</option>
              <option value="published">{t('Publicado')}</option>
              <option value="completed">{t('Finalizado')}</option>
              <option value="cancelled">{t('Cancelado')}</option>
            </select>
          </div>
        )}
        <div>
          <label htmlFor="registration_status">{t('Inscripción')}</label>
          <select
            id="registration_status"
            name="registration_status"
            defaultValue={event?.registration_status || 'closed'}
          >
            <option value="closed">{t('Cerrada')}</option>
            <option value="open">{t('Abierta')}</option>
          </select>
        </div>
      </div>
      {event && (
        <TextArea
          name="recap"
          label={t('Resumen posterior (opcional)')}
          defaultValue={event.recap || ''}
          maxLength={15000}
        />
      )}
    </ActionForm>
  );
}

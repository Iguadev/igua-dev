import Image from 'next/image';
import { getI18n } from '@/lib/i18n/server';
import { languageTags } from '@/lib/i18n/routing';
import type { eventEditorial } from '@/features/events/editorial';
import { recapVideoLinks } from '@/features/events/recap-video';
import { EventRecapPlayer } from './event-recap-player';
import styles from './public-event-content.module.css';

type Editorial = Awaited<ReturnType<typeof eventEditorial>>;

export async function EventAgenda({
  items,
  timeZone,
}: {
  items: Editorial['agenda'];
  timeZone: string;
}) {
  const { t, language } = await getI18n();
  if (!items.length) return null;
  const day = new Intl.DateTimeFormat(languageTags[language], { dateStyle: 'full', timeZone });
  const dateTime = new Intl.DateTimeFormat(languageTags[language], {
    timeStyle: 'short',
    timeZone,
  });
  const grouped = Map.groupBy(items, (item) => day.format(new Date(item.starts_at)));
  return (
    <section aria-labelledby="event-agenda" className={styles.section}>
      <h2 id="event-agenda">{t('Agenda del evento')}</h2>
      {[...grouped].map(([label, blocks]) => (
        <div key={label} className={styles.agendaDay}>
          <h3>{label}</h3>
          <ol className={styles.agendaList} role="list">
            {blocks.map((item) => (
              <li key={item.id}>
                <div className={styles.agendaTime}>
                  <time dateTime={item.starts_at}>{dateTime.format(new Date(item.starts_at))}</time>
                  {item.ends_at && (
                    <>
                      {' '}
                      –{' '}
                      <time dateTime={item.ends_at}>{dateTime.format(new Date(item.ends_at))}</time>
                    </>
                  )}
                </div>
                <div>
                  <h4>{item.title}</h4>
                  {item.description && <p>{item.description}</p>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </section>
  );
}

export async function EventRecap({
  recap,
  photos,
  video,
}: {
  recap: string | null;
  photos: Editorial['photos'];
  video: Editorial['video'];
}) {
  const { t } = await getI18n();
  const images = photos.filter((photo): photo is typeof photo & { url: string } =>
    Boolean(photo.url),
  );
  if (!recap && !images.length && !video) return null;
  return (
    <section aria-labelledby="event-recap" className={styles.section}>
      <h2 id="event-recap">{t('Lo que nos dejó el encuentro.')}</h2>
      {recap && <p className={styles.recapText}>{recap}</p>}
      {images.length > 0 && (
        <ul className={styles.gallery} aria-label={t('Fotos del encuentro')} role="list">
          {images.map((photo) => (
            <li key={photo.id}>
              <figure>
                <a
                  href={photo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.photo}
                >
                  <Image
                    src={photo.url}
                    alt={photo.alt_text}
                    sizes="(max-width: 44rem) 48vw, 25vw"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </a>
                {photo.caption && <figcaption>{photo.caption}</figcaption>}
              </figure>
            </li>
          ))}
        </ul>
      )}
      {video && (
        <EventRecapPlayer
          {...recapVideoLinks(video)}
          labels={{
            title: t('Video del encuentro'),
            play: t('Reproducir video'),
            external: t('Abrir video'),
          }}
        />
      )}
    </section>
  );
}

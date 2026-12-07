import { ArrowUpRight } from 'lucide-react';
import { ResourceSaveButton } from '@/components/resource-save-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Resource } from '@/features/resources/catalog';
import { getI18n } from '@/lib/i18n/server';
import styles from '../campus-learning.module.css';

export async function LearningResourceCard({
  resource,
  saved,
  externalCourse = false,
}: {
  resource: Resource;
  saved?: boolean;
  externalCourse?: boolean;
}) {
  const { t } = await getI18n();
  const title = t(resource.title);

  return (
    <article className={styles.resourceCard}>
      <header className={styles.itemHeading}>
        <h3>{externalCourse ? resource.provider : title}</h3>
        {!externalCourse && <p className={styles.itemMeta}>{resource.provider}</p>}
      </header>
      <p className={styles.itemDescription}>
        {externalCourse
          ? t('El contenido y el acceso se gestionan en el sitio del curso.')
          : t(resource.description)}
      </p>
      <ul className={styles.itemTags} role="list">
        <li>
          <Badge variant="secondary">{t(resource.format)}</Badge>
        </li>
        <li>
          <Badge variant="secondary">{t(resource.language)}</Badge>
        </li>
      </ul>
      <footer className={styles.resourceActions}>
        <Button asChild size="sm" variant={externalCourse ? 'default' : 'outline'}>
          <a href={resource.url} target="_blank" rel="noopener noreferrer">
            {t(externalCourse ? 'Abrir curso externo' : 'Abrir recurso')}
            <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
            <span className="sr-only">
              {' '}
              · {title}. {t('Abrir recurso en una pestaña nueva.')}
            </span>
          </a>
        </Button>
        {saved !== undefined && (
          <ResourceSaveButton resourceId={resource.id} title={title} saved={saved} />
        )}
      </footer>
    </article>
  );
}

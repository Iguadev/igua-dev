import { ArrowUpRight, Bookmark, ChevronRight, GraduationCap } from 'lucide-react';
import Image from 'next/image';
import Link from '@/components/localized-link';
import { Button } from '@/components/ui/button';
import type { Resource } from '@/features/resources/catalog';
import { getI18n } from '@/lib/i18n/server';
import { LearningBookmark } from '../learning-bookmark';
import styles from '../campus-learning.module.css';

export async function CourseFeature({
  item,
  saved,
  mode = 'catalog',
}: {
  item?: Resource;
  saved?: boolean;
  mode?: 'catalog' | 'detail' | 'bookmark';
}) {
  const { t } = await getI18n();
  const Icon = mode === 'bookmark' ? Bookmark : GraduationCap;
  const Heading = mode === 'detail' ? 'h1' : 'h2';
  const title = item ? t(item.title) : t('¿Por dónde querés empezar?');

  return (
    <section className={styles.feature} aria-labelledby={item ? `item-${item.id}` : 'my-courses'}>
      <div className={styles.landscape}>
        <Image src="/campus/learning.webp" alt="" fill unoptimized loading="eager" />
      </div>
      <div className={styles.featureCopy}>
        {item && (
          <div className={styles.byline}>
            <Icon size={19} aria-hidden="true" />
            {mode === 'bookmark' ? t('Último recurso guardado') : t('Curso externo')}
            <span>{item.provider}</span>
            <span>{t(item.language)}</span>
          </div>
        )}
        <Heading id={item ? `item-${item.id}` : 'my-courses'}>{title}</Heading>
        <p>
          {item
            ? t(item.description)
            : t('Guardá un curso o un recurso de una ruta para volver a encontrarlo acá.')}
        </p>
        <div className={styles.actions}>
          {mode !== 'catalog' && item ? (
            <Button asChild>
              <a href={item.url} target="_blank" rel="noopener noreferrer">
                {mode === 'bookmark' ? t('Abrir recurso') : t('Abrir curso externo')}
                <ArrowUpRight size={16} aria-hidden="true" />
                <span className="sr-only"> {t('Abrir recurso en una pestaña nueva.')}</span>
              </a>
            </Button>
          ) : (
            <Button asChild>
              <Link
                href={item ? `/dashboard/courses/${item.id}` : '/dashboard/courses?tab=marketplace'}
              >
                {item ? t('Ver detalles del curso') : t('Explorar catálogo')}
                <ChevronRight size={16} aria-hidden="true" />
              </Link>
            </Button>
          )}
          {item && saved !== undefined && (
            <LearningBookmark id={item.id} title={title} saved={saved} showLabel />
          )}
        </div>
        {mode === 'detail' && (
          <p className={styles.externalNote}>
            {t('El contenido y el acceso se gestionan en el sitio del curso.')}
          </p>
        )}
      </div>
    </section>
  );
}

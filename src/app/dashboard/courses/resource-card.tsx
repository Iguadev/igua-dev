import {
  ArrowUpRight,
  Blocks,
  BookOpen,
  CloudUpload,
  GitBranch,
  Orbit,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import type { Resource } from '@/features/resources/catalog';
import { getI18n } from '@/lib/i18n/server';
import { LearningBookmark } from '../learning-bookmark';
import styles from '../campus-learning.module.css';

const topicIcons = {
  product: BookOpen,
  git: GitBranch,
  ai: Terminal,
  agents: Blocks,
  blockchain: Orbit,
  deploy: CloudUpload,
  security: ShieldCheck,
};

export async function LearningResourceCard({
  resource,
  saved,
  step,
}: {
  resource: Resource;
  saved?: boolean;
  step?: number;
}) {
  const { t } = await getI18n();
  const title = t(resource.title);
  const Icon = topicIcons[resource.category];

  return (
    <article className={styles.resource} data-topic={resource.category}>
      <span className={styles.resourceIcon} aria-hidden="true">
        {step ?? <Icon size={20} strokeWidth={1.7} />}
      </span>
      <div className={styles.resourceContent}>
        <h3>
          <a href={resource.url} target="_blank" rel="noopener noreferrer">
            {step && (
              <span className="sr-only">
                {t('Paso')} {step}.{' '}
              </span>
            )}
            {title}
            {'\u00a0'}
            <ArrowUpRight size={16} aria-hidden="true" />
            <span className="sr-only"> {t('Abrir recurso en una pestaña nueva.')}</span>
          </a>
        </h3>
        <p>{t(resource.description)}</p>
        <div className={styles.meta}>
          <span>{resource.provider}</span>
          <span>{t(resource.format)}</span>
          <span>{t(resource.language)}</span>
        </div>
      </div>
      {saved !== undefined && <LearningBookmark id={resource.id} title={title} saved={saved} />}
    </article>
  );
}

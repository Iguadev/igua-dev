import { Bot, ChevronRight, GitBranch, Orbit } from 'lucide-react';
import Link from '@/components/localized-link';
import type { learningPaths } from '@/features/resources/learning-paths';
import { getI18n } from '@/lib/i18n/server';
import styles from './campus-learning.module.css';

type Path = ReturnType<typeof learningPaths>[number];

const pathIcons = {
  'primer-proyecto-web': GitBranch,
  'programar-con-ia': Bot,
  'primeros-pasos-con-stellar': Orbit,
};

export function PathIcon({ id }: { id: Path['id'] }) {
  const Icon = pathIcons[id];
  return <Icon size={21} strokeWidth={1.7} aria-hidden="true" />;
}

export async function PathList({
  paths,
  savedIds,
  personal = false,
}: {
  paths: Path[];
  savedIds: Set<string> | null;
  personal?: boolean;
}) {
  const { t } = await getI18n();
  if (!paths.length) return null;

  return (
    <section className={styles.section} aria-labelledby="learning-paths">
      <h2 id="learning-paths">
        {personal ? t('Rutas con recursos guardados') : t('Rutas de aprendizaje')}
      </h2>
      <ul className={styles.paths} role="list">
        {paths.map(({ id, title, description, steps }) => {
          const saved = steps.filter((step) => savedIds?.has(step.id)).length;
          return (
            <li key={id}>
              <Link href={`/dashboard/courses/${id}`} className={styles.path} data-path={id}>
                <span className={styles.pathTop}>
                  <span className={styles.pathIcon}>
                    <PathIcon id={id} />
                  </span>
                  <span>
                    {steps.length} {steps.length === 1 ? t('paso') : t('pasos')}
                  </span>
                </span>
                <h3>{t(title)}</h3>
                <p>{t(description)}</p>
                <span className={styles.pathAction}>
                  {saved
                    ? t('{cantidad} de {total} recursos guardados')
                        .replace('{cantidad}', String(saved))
                        .replace('{total}', String(steps.length))
                    : t('Ver ruta')}
                  <ChevronRight size={16} aria-hidden="true" />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

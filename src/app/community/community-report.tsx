import { ArrowRight, CalendarDays, FolderKanban } from 'lucide-react';
import Link from '@/components/localized-link';
import { getI18n } from '@/lib/i18n/server';
import styles from './community-report.module.css';

const destinations = [
  { href: '/projects', title: 'Proyectos', Icon: FolderKanban, tone: 'ochre' },
  { href: '/events', title: 'Eventos', Icon: CalendarDays, tone: 'green' },
] as const;

export async function CommunityReport() {
  const { t } = await getI18n();

  return (
    <section className={styles.report} id="balance" aria-labelledby="community-report-title">
      <h2 id="community-report-title">{t('Balance de la comunidad')}</h2>
      <div className={styles.actions}>
        {destinations.map(({ href, title, Icon, tone }) => (
          <Link key={href} href={href} className={styles.action} data-tone={tone} data-scroll-motion>
            <span className={styles.icon}>
              <Icon size={25} strokeWidth={1.7} aria-hidden="true" />
            </span>
            <span>{t(title)}</span>
            <ArrowRight className={styles.arrow} size={21} aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  );
}

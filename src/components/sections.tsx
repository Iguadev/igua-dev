import { getI18n } from '@/lib/i18n/server';
import Link from '@/components/localized-link';
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Code2,
  Cpu,
  GitBranch,
  Lightbulb,
  MapPin,
  MoveUpRight,
  type LucideIcon,
} from 'lucide-react';
import { Button } from './ui/button';
import type { Program } from '@/lib/data';
import { pick } from '@/lib/i18n/routing';
import { MarkerWord } from './marker-word';
import programStyles from './program-cards.module.css';

export function PageIntro({
  label,
  title,
  children,
}: {
  label?: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="page-intro">
      {label && (
        <div className="eyebrow">
          <span className="tiny-cross">+</span>
          {label}
        </div>
      )}
      <h1>{title}</h1>
      {children && <div className="intro-copy">{children}</div>}
    </div>
  );
}
export async function EmptyState({
  kind = 'events',
  compact = false,
}: {
  kind?: 'events' | 'projects' | 'partners';
  compact?: boolean;
}) {
  const { t, language } = await getI18n();
  const items = {
    events: {
      icon: CalendarDays,
      title: t('El próximo encuentro empieza con vos.'),
      body: t(
        'Estamos preparando los primeros encuentros de IGUA.DEV. Sumate a la comunidad y elegí recibir las novedades cuando abramos inscripciones.',
      ),
      cta: t('Quiero ser parte'),
      href: '/join',
      label: t('Próximamente, en Iguazú'),
    },
    projects: {
      icon: GitBranch,
      title: t('El primer commit puede ser tuyo.'),
      body: t(
        'Este espacio está listo para las primeras ideas de la comunidad. Compartí lo que estás construyendo y encontrá personas para hacerlo crecer.',
      ),
      cta: t('Compartir mi proyecto'),
      href: '/dashboard/projects',
      label: t('Un espacio para construir'),
    },
    partners: {
      icon: Lightbulb,
      title: t('Las buenas ideas crecen acompañadas.'),
      body: t(
        'Buscamos personas y organizaciones que quieran abrir oportunidades para el talento local. Conversemos sobre cómo colaborar.',
      ),
      cta: t('Quiero colaborar'),
      href: '/partners#colaborar',
      label: t('Alianzas por construir'),
    },
  }[kind];
  const Icon = items.icon;
  return (
    <div className={`empty-state ticket-${kind} ${compact ? 'compact' : ''}`} data-scroll-motion>
      <div className="empty-copy">
        <h3>{items.title}</h3>
        <p>{items.body}</p>
        <Button asChild>
          <Link href={items.href}>
            {items.cta}
            <ArrowUpRight size={16} />
          </Link>
        </Button>
      </div>
      <div className="ticket-stub">
        <Icon size={30} strokeWidth={1.6} aria-hidden="true" />
        <strong>{items.label}</strong>
        <span>
          <MapPin size={14} aria-hidden="true" />
          Puerto Iguazú, AR
        </span>
      </div>
    </div>
  );
}
const programIcons: Partial<Record<string, LucideIcon>> = {
  software: Code2,
  ai: Cpu,
  blockchain: GitBranch,
  builders: Lightbulb,
};

const previewProgramStyles = {
  grid: 'program-grid preview',
  card: 'program-card',
  top: 'program-top',
  mark: 'program-mark',
  status: 'program-status',
};

export async function ProgramCards({
  programs,
  preview = false,
}: {
  programs: Program[];
  preview?: boolean;
}) {
  const { t } = await getI18n();
  const styles = preview ? previewProgramStyles : programStyles;
  const Heading = preview ? 'h3' : 'h2';

  return (
    <div className={styles.grid}>
      {programs.map((program) => {
        const Icon = programIcons[program.slug] ?? BookOpen;
        const title = t(program.title);
        const titleId = `program-${program.id}-title`;
        const status = t(
          program.status === 'active'
            ? 'Activo'
            : program.status === 'archived'
              ? 'Archivado'
              : 'En preparación',
        );
        return (
          <article
            className={preview ? `${styles.card} accent-${program.accent}` : styles.card}
            key={program.id}
            id={program.slug}
            aria-labelledby={titleId}
            data-accent={program.accent}
            data-status={program.status}
            data-scroll-motion={preview ? undefined : 'card'}
          >
            <div className={styles.top}>
              <div className={styles.mark}>
                <Icon size={28} strokeWidth={1.5} aria-hidden="true" />
              </div>
              <span className={styles.status}>{status}</span>
            </div>
            <Heading id={titleId}>{title}</Heading>
            <p>{t(program.description)}</p>
            {preview ? (
              <Link
                href={`/programs#${program.slug}`}
                aria-label={`${t('Conocé')} ${title}`}
                className="program-link"
              >
                <MoveUpRight size={19} aria-hidden="true" />
              </Link>
            ) : (
              <footer className={programStyles.action}>
                <Link href="/join" aria-label={`${t('Me interesa')} — ${title}`}>
                  {t('Me interesa')}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </footer>
            )}
          </article>
        );
      })}
    </div>
  );
}
export async function ClosingCTA() {
  const { t, language } = await getI18n();
  return (
    <section className="closing" data-nav-tone="green">
      <div className="container closing-inner">
        <div>
          <h2>
            {t('Tu próximo proyecto.')}
            <br />
            <MarkerWord
              text={t('Tu próxima comunidad.')}
              word={pick(language, { es: 'comunidad', pt: 'comunidade', en: 'community' })}
            />
          </h2>
          <p>{t('No necesitás saberlo todo. Con tener ganas de empezar, alcanza.')}</p>
        </div>
        <div>
          <Button asChild>
            <Link href="/join">
              {t('Unirme a IGUA.DEV')}
              <ArrowUpRight size={18} />
            </Link>
          </Button>
          <span className="free-note">{t('Gratis. Abierta. Hecha entre todos.')}</span>
        </div>
      </div>
    </section>
  );
}

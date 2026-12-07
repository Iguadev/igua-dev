import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  CalendarDays,
  GitBranch,
  Globe,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { getI18n } from '@/lib/i18n/server';
import { localizeMetadata } from '@/lib/seo';
import Link from '@/components/localized-link';
import { CommunityChannelIcon } from '@/components/community-channel-links';
import { PublicPageMotion } from '@/components/public-page-motion';
import { Button } from '@/components/ui/button';
import { communityLinks } from '@/lib/social-links';
import styles from './community.module.css';
import { CommunityReport } from './community-report';

const pageMetadata = {
  title: 'Una comunidad abierta',
  description: 'Conocé cómo participar en IGUA.DEV y nuestro código de convivencia.',
  alternates: { canonical: '/community' },
};

const paths = [
  {
    icon: BookOpen,
    tone: 'green',
    href: '/recursos',
    title: 'Recursos para aprender',
    description: 'Encontrá guías y cursos para dar tu próximo paso.',
  },
  {
    icon: CalendarDays,
    tone: 'ochre',
    href: '/events',
    title: 'Ver agenda',
    description: 'Explorá la agenda para encontrar tu próximo encuentro.',
  },
  {
    icon: GitBranch,
    tone: 'earth',
    href: '/projects',
    title: 'Ver proyectos',
    description: 'Conocé lo que se está construyendo en la comunidad.',
  },
  {
    icon: Users,
    tone: 'sand',
    href: '/members',
    title: 'Ver el directorio',
    description: 'Conocé a quienes comparten su perfil y sus proyectos en IGUA.DEV.',
  },
];

const channelActions = {
  Discord: 'Entrá al servidor',
  WhatsApp: 'Entrá al grupo',
} as const;

const guidelines = [
  'Tratar a todas las personas con respeto, sin discriminación ni acoso.',
  'Hacer preguntas y dar feedback con buena fe. Criticamos ideas, sin atacar personas.',
  'Respetar la privacidad. Pedí permiso antes de publicar fotos o datos de otras personas.',
  'Compartir conocimiento sin spam ni promoción insistente.',
  'Respetar las licencias y reconocer el trabajo ajeno.',
];

export async function generateMetadata() {
  const { language } = await getI18n();
  return localizeMetadata(pageMetadata, language);
}

export default async function Community() {
  const { t } = await getI18n();
  const preferences = `/login?${new URLSearchParams({ next: '/dashboard/settings?tab=cuenta#novedades' })}`;
  return (
    <PublicPageMotion className={`container page-content ${styles.page}`}>
      <header className={styles.hero} data-public-enter>
        <h1>{t('Tu stack no importa. Tus ganas, sí.')}</h1>
        <div className={styles.heroCopy}>
          <p>
            {t(
              'Estés dando tus primeros pasos o lleves años construyendo, tu experiencia puede sumar algo que todavía nos falta.',
            )}
          </p>
          <Link className="text-link" href="/join">
            {t('Sumate a la comunidad')}
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <section className={styles.channels} aria-labelledby="community-channels-title">
        <h2 id="community-channels-title">{t('Sumate a la conversación')}</h2>
        <div className={styles.channelGrid}>
          {communityLinks.map(({ name, url }) => (
            <a className={styles.channel} href={url} key={name} data-channel={name} data-scroll-motion>
              <span className={styles.channelIcon}>
                <CommunityChannelIcon name={name} />
              </span>
              <div className={styles.channelCopy}>
                <h3>{name}</h3>
                <span>{t(channelActions[name])}</span>
              </div>
              <ArrowUpRight className={styles.channelArrow} size={23} aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>

      <section className={styles.participation} aria-labelledby="community-participate">
        <h2 id="community-participate">{t('Formas de participar.')}</h2>
        <p>
          {t(
            'Vení a un encuentro. Proponé un tema. Mostrá un proyecto. Ayudá a alguien con su primera contribución. La comunidad toma forma con lo que cada persona trae.',
          )}
        </p>
        <ul className={styles.paths} role="list">
          {paths.map(({ icon: Icon, tone, href, title, description }) => (
            <li key={href}>
              <Link href={href} className={styles.path} data-tone={tone} data-scroll-motion>
                <div className={styles.pathTop}>
                  <Icon size={25} strokeWidth={1.7} aria-hidden="true" />
                  <ArrowUpRight size={17} aria-hidden="true" />
                </div>
                <h3>{t(title)}</h3>
                <p>{t(description)}</p>
              </Link>
            </li>
          ))}
        </ul>
        <aside className={styles.location} aria-labelledby="community-open">
          <Globe size={23} strokeWidth={1.6} aria-hidden="true" />
          <div>
            <h3 id="community-open">{t('Desde Iguazú, con apertura.')}</h3>
            <p>
              {t(
                'Podés participar aunque vivas en otra ciudad. Cada evento indicará si es presencial, virtual o híbrido.',
              )}
            </p>
          </div>
        </aside>
      </section>

      <CommunityReport />

      <section
        className={`${styles.panel} ${styles.conduct}`}
        id="convivencia"
        aria-labelledby="conduct-title"
        data-scroll-motion
      >
        <div>
          <ShieldCheck size={28} strokeWidth={1.7} aria-hidden="true" />
          <h2 id="conduct-title">{t('Código de convivencia.')}</h2>
          <p>
            {t(
              'Queremos que este sea un espacio seguro para aprender y colaborar. Al participar, te comprometés a:',
            )}
          </p>
          <Link className="text-link" href="/reglamento">
            {t('Leer el reglamento completo')}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className={styles.conductDetails}>
          <ul role="list">
            {guidelines.map((guideline) => (
              <li key={guideline}>{t(guideline)}</li>
            ))}
          </ul>
          <p>
            {t(
              'Si una situación te incomoda durante un encuentro, hablá con la persona organizadora identificada en la página de ese evento. La organización podrá pedir que se detenga una conducta o retirar la participación para cuidar a la comunidad.',
            )}
          </p>
        </div>
      </section>

      <section
        className={`${styles.panel} ${styles.updates}`}
        aria-labelledby="community-updates-title"
        data-scroll-motion
      >
        <Bell size={26} strokeWidth={1.6} aria-hidden="true" />
        <div>
          <h2 id="community-updates-title">{t('Avisos de próximos encuentros')}</h2>
          <p>
            {t(
              'Elegí en tu cuenta si querés recibir novedades de la comunidad. Podés cambiarlo cuando quieras.',
            )}
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href={preferences}>
            {t('Configurar avisos')}
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </Button>
      </section>
    </PublicPageMotion>
  );
}

import { ArrowRight, CalendarDays, GitBranch, Globe, ShieldCheck, UsersRound } from 'lucide-react';
import { getI18n } from '@/lib/i18n/server';
import { localizeMetadata } from '@/lib/seo';
import Link from '@/components/localized-link';
import { PageIntro } from '@/components/sections';
import styles from '../public-info.module.css';

const pageMetadata = {
  title: 'Una comunidad abierta',
  description: 'Conocé cómo participar en IGUA.DEV y nuestro código de convivencia.',
  alternates: { canonical: '/community' },
};

const paths = [
  {
    icon: CalendarDays,
    href: '/events',
    title: 'Ver agenda',
    description: 'Explorá la agenda para encontrar tu próximo encuentro.',
  },
  {
    icon: UsersRound,
    href: '/members',
    title: 'Ver el directorio',
    description: 'Conocé a quienes comparten su perfil y sus proyectos en IGUA.DEV.',
  },
  {
    icon: GitBranch,
    href: '/projects',
    title: 'Ver proyectos',
    description: 'Conocé lo que se está construyendo en la comunidad.',
  },
];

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
  return (
    <div className={`container page-content ${styles.page}`}>
      <header className={styles.communityHero}>
        <PageIntro label={t('Hay lugar para vos')} title={t('Tu stack no importa. Tus ganas, sí.')}>
          <p>
            {t(
              'Estés dando tus primeros pasos o lleves años construyendo, tu experiencia puede sumar algo que todavía nos falta.',
            )}
          </p>
          <Link className="button button-primary" href="/join">
            {t('Sumate a la comunidad')}
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </PageIntro>
        <aside className={styles.openCommunity} aria-labelledby="community-open">
          <Globe size={31} strokeWidth={1.5} aria-hidden="true" />
          <h2 id="community-open">{t('Desde Iguazú, con apertura.')}</h2>
          <p>
            {t(
              'Podés participar aunque vivas en otra ciudad. Cada evento indicará si es presencial, virtual o híbrido.',
            )}
          </p>
        </aside>
      </header>

      <section className={styles.participation} aria-labelledby="community-participate">
        <h2 id="community-participate">{t('Formas de participar.')}</h2>
        <p>
          {t(
            'Vení a un encuentro. Proponé un tema. Mostrá un proyecto. Ayudá a alguien con su primera contribución. La comunidad toma forma con lo que cada persona trae.',
          )}
        </p>
        <ul className={styles.paths}>
          {paths.map(({ icon: Icon, href, title, description }) => (
            <li key={href}>
              <Link href={href} className={styles.path}>
                <span className={styles.pathIcon}>
                  <Icon size={23} strokeWidth={1.7} aria-hidden="true" />
                </span>
                <h3>
                  {t(title)}
                  <ArrowRight size={18} aria-hidden="true" />
                </h3>
                <p>{t(description)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.conduct} id="convivencia" aria-labelledby="conduct-title">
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
          <ul>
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
    </div>
  );
}

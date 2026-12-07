import Image from 'next/image';
import {
  ArrowRight,
  Code2,
  DoorOpen,
  HandHeart,
  MapPin,
  Network,
  Plus,
  Share2,
  Wrench,
} from 'lucide-react';
import { FrontierMap } from '@/components/frontier-map';
import { PublicPageMotion } from '@/components/public-page-motion';
import { CommunityChannelLinks } from '@/components/community-channel-links';
import { JsonLd } from '@/components/json-ld';
import { pick } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { faqEntities, localizeMetadata } from '@/lib/seo';
import Link from '@/components/localized-link';
import { Button } from '@/components/ui/button';
import { content } from '@/lib/data';
import styles from './about.module.css';

const principles = [
  [DoorOpen, 'Puertas abiertas.', 'Empezar de cero también es empezar.', 'green'],
  [Wrench, 'Aprender haciendo.', 'Preguntar, probar, equivocarse y volver a intentar.', 'ochre'],
  [Share2, 'Compartir para crecer.', 'El conocimiento vale más cuando circula.', 'earth'],
  [HandHeart, 'Respeto por las personas.', 'La diversidad de experiencias nos hace mejores.', 'sand'],
] as const;
const pageMetadata = {
  title: 'Desde Iguazú, hacia el mundo',
  description:
    'La misión y los valores de IGUA.DEV, una comunidad independiente de tecnología en Puerto Iguazú.',
  alternates: { canonical: '/about' },
};
export async function generateMetadata() {
  const { language } = await getI18n();
  return localizeMetadata(pageMetadata, language);
}
export default async function About() {
  const [{ t, language }, page] = await Promise.all([getI18n(), content('about')]);
  const faqs = pick(language, {
    pt: [
      {
        question: 'O que é a IGUA.DEV?',
        answer:
          'A IGUA.DEV é uma comunidade independente e aberta de tecnologia com base em Puerto Iguazú, Misiones, Argentina. Ela conecta developers, estudantes, designers, founders e pessoas curiosas por tecnologia.',
      },
      {
        question: 'Posso participar de fora de Iguazú?',
        answer:
          'Sim. Pessoas de outras cidades e países são bem-vindas. Cada evento publicado vai indicar se é presencial, online ou híbrido.',
      },
      {
        question: 'A participação é gratuita?',
        answer:
          'Sim. A participação é gratuita e aberta a pessoas de todos os níveis de experiência. As inscrições abrem quando os serviços da comunidade estiverem conectados.',
      },
      {
        question: 'O que posso aprender aqui?',
        answer:
          'Você pode explorar engenharia de software, open source, inteligência artificial, automação, blockchain e tecnologias emergentes, e empreendedorismo. A biblioteca de recursos reúne tutoriais e documentação de quem cria as ferramentas.',
      },
    ],
    en: [
      {
        question: 'What is IGUA.DEV?',
        answer:
          'IGUA.DEV is an independent, technology-agnostic community based in Puerto Iguazú, Misiones, Argentina. It connects developers, students, designers, founders, and people curious about technology.',
      },
      {
        question: 'Can I take part from outside Iguazú?',
        answer:
          'Yes. People from other cities and countries are welcome. Each published event will state whether it is in person, online, or hybrid.',
      },
      {
        question: 'Is membership free?',
        answer:
          'Yes. Membership is free and open to people at every experience level. Registration opens once the community services are connected.',
      },
      {
        question: 'What can I learn here?',
        answer:
          'Explore software engineering, open source, AI, automation, blockchain and emerging technology, and entrepreneurship. The resources library links to tutorials and documentation from the people who make the tools.',
      },
    ],
    es: [
      {
        question: '¿Qué es IGUA.DEV?',
        answer:
          'IGUA.DEV es una comunidad independiente y abierta de tecnología con base en Puerto Iguazú, Misiones, Argentina. Conecta a developers, estudiantes, diseñadores, founders y personas curiosas por la tecnología.',
      },
      {
        question: '¿Puedo participar desde fuera de Iguazú?',
        answer:
          'Sí. Recibimos a personas de otras ciudades y países. Cada evento publicado indicará si es presencial, virtual o híbrido.',
      },
      {
        question: '¿La membresía es gratuita?',
        answer:
          'Sí. La membresía es gratuita y está abierta a todos los niveles de experiencia. El registro se habilitará cuando se conecten los servicios de la comunidad.',
      },
      {
        question: '¿Qué puedo aprender acá?',
        answer:
          'Podés explorar software, open source, inteligencia artificial, automatización, blockchain y tecnologías emergentes, y emprendimientos. La biblioteca de recursos reúne tutoriales y documentación de quienes crean las herramientas.',
      },
    ],
  });
  return (
    <PublicPageMotion className={`container page-content ${styles.page}`}>
      <header className={styles.hero} data-public-enter>
        <h1>
          {page?.title || t('El talento está acá. Las oportunidades también pueden estarlo.')}
        </h1>
        <div className={styles.heroAside}>
          <p>
            {t(
              'IGUA.DEV nace para conectar a quienes quieren aprender, crear y hacer crecer la tecnología desde Puerto Iguazú.',
            )}
          </p>
          <Link className="text-link" href="/events">
            {t('Explorar eventos')}
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <section className={styles.mosaic} aria-labelledby="about-story">
        <article className={`${styles.panel} ${styles.story}`} data-scroll-motion>
          <Image
            className={styles.symbol}
            src="/brand/symbol-reverse.svg"
            alt=""
            width={240}
            height={200}
            unoptimized
          />
          <h2 id="about-story">{t('Un punto de encuentro.')}</h2>
          <div className={styles.storyText}>
            <p className={styles.storyBody}>
              {page?.body ||
                t(
                  'Somos una comunidad independiente de developers, estudiantes, diseñadores, founders y personas curiosas por la tecnología. Queremos que una idea encuentre a su equipo, que una pregunta abra una conversación y que aprender no sea una tarea solitaria.',
                )}
            </p>
            <p>
              {t(
                'Nuestra ciudad es parte de una región que conecta Argentina, Brasil y Paraguay. Esa cercanía nos inspira a pensar sin fronteras, con los pies en Iguazú.',
              )}
            </p>
          </div>
        </article>
        <div className={`${styles.panel} ${styles.frontier}`} data-scroll-motion>
          <FrontierMap language={language} />
          <p>
            <MapPin size={17} aria-hidden="true" />
            {t('Desde Puerto Iguazú, Misiones, Argentina.')}
          </p>
        </div>
        <article className={`${styles.panel} ${styles.note}`} data-tone="earth" data-scroll-motion>
          <Code2 className={styles.noteIcon} size={30} strokeWidth={1.6} aria-hidden="true" />
          <div className={styles.noteBody}>
            <h3>{t('Construir desde donde estamos.')}</h3>
            <p>
              {t(
                'No hace falta esperar a mudarse a una capital tecnológica para empezar. Queremos crear espacios para compartir conocimiento y convertir problemas reales en proyectos útiles.',
              )}
            </p>
            <Link className="text-link" href="/projects">
              {t('Ver proyectos')}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </article>
        <article className={`${styles.panel} ${styles.note}`} data-tone="ochre" data-scroll-motion>
          <Network className={styles.noteIcon} size={30} strokeWidth={1.6} aria-hidden="true" />
          <div className={styles.noteBody}>
            <h3>{t('Una comunidad, muchos caminos.')}</h3>
            <p>
              {t(
                'Nos interesa el software, el diseño, los datos, la inteligencia artificial, las tecnologías emergentes y todo lo que todavía nos queda por descubrir. Ninguna tecnología define quién puede participar.',
              )}
            </p>
            <Link className="text-link" href="/programs">
              {t('Explorar programas')}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </article>
      </section>

      <CommunityChannelLinks className={styles.channels} title={t('Sumate a la conversación')} />

      <section className={styles.values} aria-labelledby="about-values">
        <h2 id="about-values">{t('Lo que nos guía.')}</h2>
        <ul className={styles.principles} role="list" data-scroll-motion>
          {principles.map(([Icon, title, description, tone]) => (
            <li key={title} className={`${styles.panel} ${styles.principle}`} data-tone={tone}>
              <Icon className={styles.principleIcon} size={32} strokeWidth={1.5} aria-hidden="true" />
              <div>
                <h3>{t(title)}</h3>
                <p>{t(description)}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="faq" className={styles.faq} aria-labelledby="faq-title" data-scroll-motion>
        <div>
          <h2 id="faq-title">
            {pick(language, {
              es: 'Algunas respuestas para empezar.',
              pt: 'Algumas respostas para começar.',
              en: 'A few things worth knowing.',
            })}
          </h2>
          <Link className="text-link" href="/recursos">
            {pick(language, {
              es: 'Explorar recursos',
              pt: 'Explorar recursos',
              en: 'Explore the resources',
            })}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className={styles.questions}>
          {faqs.map((faq) => (
            <details key={faq.question}>
              <summary>
                {faq.question}
                <Plus size={20} aria-hidden="true" />
              </summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className={`${styles.panel} ${styles.callout}`} aria-labelledby="about-organization" data-scroll-motion>
        <div>
          <h2 id="about-organization">{t('La organización también se construye.')}</h2>
          <p>
            {t(
              'Estamos en la etapa inicial. Publicaremos los perfiles de quienes organizan cuando estén confirmados y autoricen compartirlos.',
            )}
          </p>
        </div>
        <Button asChild>
          <Link href="/join">
            {t('Sumate a la comunidad')}
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </Button>
      </section>

      <JsonLd data={faqEntities(language, faqs)} />
    </PublicPageMotion>
  );
}

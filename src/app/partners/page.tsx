import {
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Handshake,
  Laptop,
  Lightbulb,
  MapPin,
} from 'lucide-react';
import { getI18n } from '@/lib/i18n/server';
import { localizeMetadata } from '@/lib/seo';
import { PageIntro } from '@/components/sections';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ActionForm, Field, TextArea } from '@/components/action-form';
import { partners } from '@/lib/data';
import { rateLimitConfigured } from '@/lib/rate-limit';
import { submitInquiry } from '@/features/partners/actions';
import styles from '../public-info.module.css';

const collaborationOptions = [
  { icon: Laptop, label: 'Colaboración tecnológica y mentorías.' },
  { icon: BookOpen, label: 'Vínculos con instituciones educativas.' },
  { icon: CalendarDays, label: 'Apoyo a encuentros y actividades.' },
  { icon: MapPin, label: 'Espacios y equipamiento.' },
  { icon: Lightbulb, label: 'Oportunidades para quienes empiezan.' },
];
const pageMetadata = {
  title: 'Construyamos oportunidades juntos',
  description: 'Apoyá el talento de Puerto Iguazú. Proponé una colaboración con IGUA.DEV.',
  alternates: { canonical: '/partners' },
};
export async function generateMetadata() {
  const { language } = await getI18n();
  return localizeMetadata(pageMetadata, language);
}
export default async function Partners() {
  const [{ t }, all] = await Promise.all([getI18n(), partners()]);
  const enabled = rateLimitConfigured();
  return (
    <div className={`container page-content ${styles.page}`}>
      <header className={styles.partnersHero}>
        <PageIntro
          label={t('Aliados de la comunidad')}
          title={t('El talento local necesita oportunidades reales.')}
        >
          <p>
            {t(
              'Tu organización puede ayudar a que más personas aprendan, se conecten y construyan tecnología desde Iguazú.',
            )}
          </p>
          {enabled && (
            <a href="#colaborar" className="button button-primary">
              {t('Quiero colaborar')}
              <ArrowDown size={17} aria-hidden="true" />
            </a>
          )}
        </PageIntro>
      </header>

      <div className={styles.partnersGrid}>
        <div>
          <section aria-labelledby="collaboration-options">
            <h2 id="collaboration-options">{t('Colaborar puede tomar muchas formas.')}</h2>
            <ul className={styles.opportunities}>
              {collaborationOptions.map(({ icon: Icon, label }) => (
                <li key={label}>
                  <Icon size={22} strokeWidth={1.65} aria-hidden="true" />
                  {t(label)}
                </li>
              ))}
            </ul>
          </section>
          <section className={styles.mission} aria-labelledby="collaboration-mission">
            <h3 id="collaboration-mission">{t('Una misión compartida.')}</h3>
            <p>
              {t(
                'Priorizamos propuestas que aporten valor a las personas y respeten la independencia de la comunidad. Colaborar no implica acceder a datos privados de sus integrantes.',
              )}
            </p>
          </section>
        </div>

        <section className={styles.proposal} id="colaborar" aria-labelledby="proposal-title">
          <Handshake size={32} strokeWidth={1.55} aria-hidden="true" />
          <h2 id="proposal-title">{t('Conversemos.')}</h2>
          {enabled ? (
            <>
              <p>
                {t(
                  'Contanos qué tenés en mente. Usaremos tu email solamente para responder a esta consulta.',
                )}
              </p>
              <ActionForm
                action={submitInquiry}
                submit={t('Enviar propuesta')}
                className={styles.proposalForm}
                preserveDraftOnError
              >
                <Field
                  name="name"
                  label={t('Tu nombre')}
                  autoComplete="name"
                  required
                  maxLength={100}
                />
                <Field
                  name="email"
                  label={t('Email de contacto')}
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                />
                <Field
                  name="organization"
                  autoComplete="organization"
                  label={t('Organización o iniciativa')}
                  required
                  maxLength={150}
                />
                <div>
                  <label htmlFor="category">{t('Tipo de colaboración')}</label>
                  <select id="category" name="category">
                    <option value="technology">{t('Tecnología')}</option>
                    <option value="education">{t('Educación')}</option>
                    <option value="community">{t('Apoyo a la comunidad')}</option>
                    <option value="event">{t('Eventos')}</option>
                    <option value="venue">{t('Espacios')}</option>
                  </select>
                </div>
                <TextArea
                  name="message"
                  label={t('¿Cómo te gustaría colaborar?')}
                  required
                  minLength={20}
                  maxLength={3000}
                />
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="website_check">{t('Dejá este campo vacío')}</label>
                  <input id="website_check" name="website_check" tabIndex={-1} autoComplete="off" />
                </div>
                <label className="check-label">
                  <input type="checkbox" name="consent" required />
                  {t(
                    'Acepto que IGUA.DEV use estos datos para responder mi consulta. Leí la política de privacidad.',
                  )}
                </label>
              </ActionForm>
            </>
          ) : (
            <Alert>
              <AlertDescription>
                {t('El canal de consultas todavía no está habilitado.')}
              </AlertDescription>
            </Alert>
          )}
        </section>
      </div>

      <section className={styles.confirmed} aria-labelledby="confirmed-partners">
        <h2 id="confirmed-partners">{t('Alianzas confirmadas.')}</h2>
        {all.length ? (
          <ul className={styles.partnerList}>
            {all.map((partner) => (
              <li key={partner.id}>
                <h3>
                  {partner.website ? (
                    <a href={partner.website} target="_blank" rel="noopener noreferrer">
                      {partner.name}
                      <ArrowUpRight size={16} aria-hidden="true" />
                      <span className="sr-only">{' ' + t('Abre en una pestaña nueva.')}</span>
                    </a>
                  ) : (
                    partner.name
                  )}
                </h3>
                <p>{partner.category}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p>
            {t(
              'Todavía no hay alianzas publicadas. Este espacio mostrará únicamente colaboraciones confirmadas.',
            )}
          </p>
        )}
      </section>
    </div>
  );
}

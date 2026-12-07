import { getI18n } from '@/lib/i18n/server';
import { localizeMetadata } from '@/lib/seo';
import { PageIntro, ProgramCards, ClosingCTA } from '@/components/sections';
import { PublicPageMotion } from '@/components/public-page-motion';
import { programs } from '@/lib/data';
import styles from '@/components/program-cards.module.css';
const pageMetadata = {
  title: 'Programas para aprender y construir',
  description:
    'Software, open source, AI, tecnologías emergentes y emprendimientos. Explorá los programas de IGUA.DEV.',
  alternates: { canonical: '/programs' },
};
export async function generateMetadata() {
  const { language } = await getI18n();
  return localizeMetadata(pageMetadata, language);
}
export default async function Programs() {
  const [{ t }, all] = await Promise.all([getI18n(), programs()]);
  return (
    <>
      <PublicPageMotion className={`container page-content ${styles.catalogPage}`}>
        <PageIntro title={t('Muchos caminos. Las mismas ganas de crear.')}>
          <p>
            {t(
              'Estos son los ejes que queremos construir con la comunidad. Los encuentros y las actividades se publicarán a medida que estén confirmados.',
            )}
          </p>
        </PageIntro>
        {all.length ? (
          <ProgramCards programs={all} />
        ) : (
          <div className="notice" data-scroll-motion>
            {t('Estamos preparando los programas. Volvé pronto para conocer las propuestas.')}
          </div>
        )}
      </PublicPageMotion>
      <ClosingCTA />
    </>
  );
}

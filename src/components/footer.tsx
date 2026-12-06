import { Globe } from 'lucide-react';
import { getI18n } from '@/lib/i18n/server';
import Link from '@/components/localized-link';
import { communityLinks, socialLinks } from '@/lib/social-links';
import { Wordmark } from './brand';
import { CommunityChannelIcon } from './community-channel-links';
import styles from './footer.module.css';

// Brand paths from Font Awesome Free 6.7.2 by Fonticons, Inc. (CC BY 4.0).
// https://fontawesome.com/license/free
const socialIcons = {
  X: {
    viewBox: '0 0 512 512',
    path: 'M389.2 48h70.6L305.6 224.2 487 464H345L233.7 318.6 106.5 464H35.8L200.7 275.5 26.8 48H172.4L272.9 180.9 389.2 48zM364.4 421.8h39.1L151.1 88h-42L364.4 421.8z',
  },
  LinkedIn: {
    viewBox: '0 0 448 512',
    path: 'M100.28 448H7.4V148.9h92.88zM53.79 108.1C24.09 108.1 0 83.5 0 53.8a53.79 53.79 0 0 1 107.58 0c0 29.7-24.1 54.3-53.79 54.3zM447.9 448h-92.68V302.4c0-34.7-.7-79.2-48.29-79.2-48.29 0-55.69 37.7-55.69 76.7V448h-92.78V148.9h89.08v40.8h1.3c12.4-23.5 42.69-48.3 87.88-48.3 94 0 111.28 61.9 111.28 142.3V448z',
  },
  Instagram: {
    viewBox: '0 0 448 512',
    path: 'M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9 26.2 26.2 58 34.4 93.9 36.2 37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z',
  },
};

export async function Footer() {
  const { t } = await getI18n();
  return (
    <footer className={`site-footer ${styles.footer}`}>
      <div className="container">
        <div className={styles.main}>
          <div className={styles.brand}>
            <Link href="/" aria-label={t('IGUA.DEV, inicio')}>
              <Wordmark />
            </Link>
            <p>{t('Desde Puerto Iguazú, Misiones, Argentina.')}</p>
          </div>
          <nav className={styles.links} aria-label={t('Enlaces del pie')}>
            <Link href="/about">{t('Nuestra historia')}</Link>
            <Link href="/members">{t('Directorio de miembros')}</Link>
            <Link href="/recursos">{t('Recursos para aprender')}</Link>
            <Link href="/partners">{t('Colaborá con la comunidad')}</Link>
            <Link href="/reglamento">{t('Reglamento')}</Link>
            <Link href="/privacy">{t('Privacidad')}</Link>
          </nav>
        </div>
        <div className={styles.bottom}>
          <span>© {new Date().getFullYear()} IGUA.DEV</span>
          <nav className={styles.social} aria-label={t('Redes sociales')}>
            <a href="https://iguazu.dev" aria-label={t('Sitio web')} title={t('Sitio web')}>
              <Globe size={20} aria-hidden="true" />
            </a>
            {communityLinks.map(({ name, url }) => (
              <a key={name} href={url} aria-label={name} title={name}>
                <CommunityChannelIcon name={name} />
              </a>
            ))}
            {socialLinks.map(({ name, url }) => {
              const icon = socialIcons[name];
              return (
                <a key={name} href={url} aria-label={name} title={name}>
                  <svg
                    width="22"
                    height="22"
                    viewBox={icon.viewBox}
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d={icon.path} />
                  </svg>
                </a>
              );
            })}
          </nav>
        </div>
      </div>
    </footer>
  );
}

import { redirect } from 'next/navigation';
import { memberDestination } from '@/features/auth/destination';
import { identity } from '@/features/auth/guards';
import { getI18n } from '@/lib/i18n/server';
import { AuthPanel } from './auth-panel';
import { LoginIllustration } from './login-illustration';
import { MarkerWord } from './marker-word';
import styles from './auth-screen.module.css';

type AuthScreenProps = {
  title: 'Ingresá a IGUA.DEV' | 'Sumate a IGUA.DEV';
  next?: string;
};

export async function AuthScreen({ title, next }: AuthScreenProps) {
  const [{ t, language }, member] = await Promise.all([getI18n(), identity()]);
  if (member) redirect(memberDestination(language, next, member.profile?.onboarded === true));

  return (
    <div className={styles.layout} data-slot="auth-screen">
      <section className={styles.access} aria-labelledby="auth-title">
        <h1 className={styles.title} id="auth-title">
          <MarkerWord text={t(title)} word="IGUA.DEV" />
        </h1>
        <AuthPanel next={next} />
      </section>
      <div className={styles.welcome} aria-hidden="true">
        <LoginIllustration />
      </div>
    </div>
  );
}

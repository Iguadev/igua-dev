import type { requireMember } from '@/features/auth/guards';
import { getI18n } from '@/lib/i18n/server';
import { LockKeyhole } from 'lucide-react';
import { languagePath } from '@/lib/i18n/routing';
import { getSettingsPreferences, profileInterests, experienceOptions } from '../profile-data';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { SelectField } from '@/components/ui/choice-field';
import { CheckboxField, InputField } from '@/components/ui/field';
import { ProfileLocationFields } from '@/components/profile-location-fields';
import { saveProfile } from '@/features/members/actions';
import { decodeProfileActivities } from '@/features/members/activities';
import { countryOptions, savedCountryCode } from '@/lib/countries';
import { ProfileOnboardingForm } from '../profile/profile-onboarding-form';
import { ProfileActivitiesField } from './profile-activities-field';
import { BioField } from './bio-field';
import { ProfileEditForm } from './profile-edit-form';
import styles from './profile-editor.module.css';

export async function ProfileEditor({
  member,
  next,
}: {
  member: Awaited<ReturnType<typeof requireMember>>;
  next?: string;
}) {
  const { t, language } = await getI18n();
  const p = member.profile;
  const [interests, preferences] = await Promise.all([
    profileInterests(member),
    getSettingsPreferences(member),
  ]);
  if (!interests || !preferences) {
    const href = p?.onboarded ? '/dashboard/settings' : '/dashboard/profile';
    return (
      <Alert tone="destructive">
        <AlertDescription>
          {t('No pudimos cargar este espacio.')}{' '}
          <a
            href={languagePath(
              language,
              href + (!p?.onboarded && next ? '?' + new URLSearchParams({ next }) : ''),
            )}
          >
            {t('Volver a intentar')}
          </a>
        </AlertDescription>
      </Alert>
    );
  }
  const basics = (
    <fieldset className={styles.group} aria-describedby="profile-required-help">
      <legend>{t('Datos básicos')}</legend>
      <p className={styles.hint} id="profile-required-help">
        {t('Nombre, país y ciudad son obligatorios.')}
      </p>
      <div className={styles.identityFields}>
        <InputField
          id="display_name"
          name="display_name"
          label={t('¿Cómo te llamás?')}
          defaultValue={p?.display_name}
          required
          minLength={2}
          maxLength={80}
          autoComplete="nickname"
        />
        <SelectField
          name="experience"
          label={t('Tu experiencia')}
          defaultValue={p?.experience || 'starting'}
          options={experienceOptions(t)}
        />
      </div>
      <ProfileLocationFields
        countries={countryOptions(language)}
        savedCountry={savedCountryCode(preferences.country)}
        savedCity={p?.city || null}
      />
    </fieldset>
  );
  const activities = (
    <ProfileActivitiesField
      initial={decodeProfileActivities(
        preferences.activities,
        preferences.other_activity,
        preferences.activity_order,
      )}
    />
  );
  const interestFields = interests.length > 0 && (
    <fieldset className={styles.detailGroup}>
      <legend>{t('¿Qué te interesa?')}</legend>
      <div className={styles.checks}>
        {interests.map(({ id, name, selected }) => (
          <CheckboxField
            name="interests"
            value={id}
            defaultChecked={selected}
            label={t(name)}
            key={id}
          />
        ))}
      </div>
    </fieldset>
  );
  const links = (
    <fieldset className={styles.detailGroup}>
      <legend>{t('Descripción y enlaces')}</legend>
      <BioField initial={p?.bio || ''} />
      <InputField
        id="github_url"
        name="github_url"
        label={t('GitHub (opcional)')}
        type="url"
        defaultValue={p?.github_url || ''}
        placeholder="https://github.com/…"
      />
      <InputField
        id="linkedin_url"
        name="linkedin_url"
        label={t('LinkedIn (opcional)')}
        type="url"
        defaultValue={p?.linkedin_url || ''}
        placeholder="https://www.linkedin.com/in/…"
      />
      <InputField
        id="website"
        name="website"
        placeholder="https://…"
        label={t('Tu web (opcional)')}
        type="url"
        defaultValue={p?.website || ''}
      />
    </fieldset>
  );
  const visibility = (
    <fieldset className={styles.detailGroup}>
      <legend>{t(p?.onboarded ? 'Novedades' : 'Visibilidad y novedades')}</legend>
      {!p?.onboarded && (
        <>
          <input type="hidden" name="profile_visibility_choice" value="on" />
          <CheckboxField
            name="public_profile"
            defaultChecked={p?.public_profile || false}
            label={t(
              'Quiero mostrar mi nombre, ciudad, descripción, GitHub y proyectos publicados en el directorio público.',
            )}
          />
        </>
      )}
      <CheckboxField
        disabled={!!preferences.deletion_requested_at && !preferences.updates}
        key={String(preferences.updates)}
        name="updates"
        defaultChecked={preferences.updates}
        label={t('Quiero recibir novedades de la comunidad. Puedo cambiarlo cuando quiera.')}
      />
    </fieldset>
  );
  const privacyHint = (
    <p className={styles.privacy}>
      <LockKeyhole size={15} aria-hidden="true" />
      {t('Tu perfil es privado por defecto.')}
    </p>
  );

  if (!p?.onboarded) {
    return (
      <ProfileOnboardingForm
        next={next}
        steps={[
          {
            id: 'basics',
            title: t('Datos básicos'),
            content: (
              <div className={`${styles.form} ${styles.step} ${styles.singleGroup}`}>{basics}</div>
            ),
          },
          {
            id: 'interests',
            title: t('Actividades e intereses'),
            content: (
              <div className={`${styles.form} ${styles.step}`}>
                {activities}
                {interestFields}
              </div>
            ),
          },
          {
            id: 'intro',
            title: t('Descripción y enlaces'),
            content: (
              <div className={`${styles.form} ${styles.step} ${styles.singleGroup}`}>{links}</div>
            ),
          },
          {
            id: 'privacy',
            title: t('Visibilidad y novedades'),
            content: (
              <div className={`${styles.form} ${styles.step} ${styles.singleGroup}`}>
                {visibility}
                {privacyHint}
              </div>
            ),
          },
        ]}
      />
    );
  }

  return (
    <div className={styles.editor}>
      <ProfileEditForm
        action={saveProfile}
        savedUpdates={preferences.updates}
        className={styles.form}
      >
        <div className={styles.editGrid}>
          <div className={styles.editColumn}>
            {basics}
            {links}
            {visibility}
          </div>
          <div className={styles.editColumn} id="actividades">
            {activities}
            {interestFields}
          </div>
        </div>
      </ProfileEditForm>
    </div>
  );
}

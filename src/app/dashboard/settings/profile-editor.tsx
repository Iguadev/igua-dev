import type { requireMember } from '@/features/auth/guards';
import { getI18n } from '@/lib/i18n/server';
import { LockKeyhole } from 'lucide-react';
import { cache } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { SelectField } from '@/components/ui/choice-field';
import { CheckboxField, InputField, TextareaField } from '@/components/ui/field';
import { ProfileLocationFields } from '@/components/profile-location-fields';
import { saveProfile } from '@/features/members/actions';
import { decodeProfileActivities } from '@/features/members/activities';
import { countryOptions, savedCountryCode } from '@/lib/countries';
import { ProfileOnboardingForm } from '../profile/profile-onboarding-form';
import { ProfileActivitiesField } from './profile-activities-field';
import { ProfileEditForm } from './profile-edit-form';
import styles from './profile-editor.module.css';

export const getSettingsPreferences = cache(
  async (member: Awaited<ReturnType<typeof requireMember>>) => {
    const { data } = await member.client
      .from('member_preferences')
      .select('*')
      .eq('member_id', member.user.id)
      .single();
    return data;
  },
);

export async function ProfileEditor({
  member,
  next,
}: {
  member: Awaited<ReturnType<typeof requireMember>>;
  next?: string;
}) {
  const { t, language } = await getI18n();
  const p = member.profile;
  const [interests, selected, preferences] = await Promise.all([
    member.client.from('interests').select('id,name').order('name'),
    member.client.from('member_interests').select('interest_id').eq('member_id', member.user.id),
    getSettingsPreferences(member),
  ]);
  if (interests.error || selected.error || !preferences) {
    if (!p?.onboarded) throw new Error('Could not load profile');
    return (
      <Alert tone="destructive">
        <AlertDescription>{t('No pudimos cargar este espacio.')}</AlertDescription>
      </Alert>
    );
  }
  const interestIds = new Set(selected.data.map(({ interest_id }) => interest_id));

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
          options={[
            { value: 'starting', label: t('Estoy empezando') },
            { value: 'student', label: t('Estudiante') },
            { value: 'junior', label: 'Junior' },
            { value: 'mid', label: t('Intermedia') },
            { value: 'senior', label: t('Avanzada') },
          ]}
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
  const interestFields = interests.data.length > 0 && (
    <fieldset className={styles.detailGroup}>
      <legend>{t('¿Qué te interesa?')}</legend>
      <div className={styles.checks}>
        {interests.data.map(({ id, name }) => (
          <CheckboxField
            name="interests"
            value={id}
            defaultChecked={interestIds.has(id)}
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
      <TextareaField
        id="bio"
        name="bio"
        label={t('Algo sobre vos (hasta 500 caracteres)')}
        defaultValue={p?.bio || ''}
        maxLength={500}
      />
      <div className={styles.links}>
        <InputField
          id="github_url"
          name="github_url"
          label={t('GitHub (opcional)')}
          type="url"
          defaultValue={p?.github_url || ''}
          placeholder="https://github.com/tu-usuario"
        />
        <InputField
          id="linkedin_url"
          name="linkedin_url"
          label={t('LinkedIn (opcional)')}
          type="url"
          defaultValue={p?.linkedin_url || ''}
          placeholder="https://www.linkedin.com/in/tu-usuario"
        />
      </div>
      <InputField
        id="website"
        name="website"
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
            label={t('Quiero mostrar mi nombre, ciudad, bio y GitHub en el directorio público.')}
          />
        </>
      )}
      <CheckboxField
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
          </div>
          <div className={styles.editColumn}>
            {activities}
            {interestFields}
            {visibility}
          </div>
        </div>
      </ProfileEditForm>
    </div>
  );
}

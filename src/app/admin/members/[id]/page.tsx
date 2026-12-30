import { notFound } from 'next/navigation';
import { z } from 'zod';
import { ActionForm, Field } from '@/components/action-form';
import Link from '@/components/localized-link';
import { StatusBadge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { requireStaff } from '@/features/auth/guards';
import {
  accountStatus,
  accountStatusLabels,
  accountStatusTones,
  adminMemberAccount,
  memberListState,
  type MemberListParams,
  memberRole,
  memberRoleLabels,
} from '@/features/admin/member-accounts';
import {
  updateMemberProfile,
  updateMemberRole,
  updateMemberStatus,
} from '@/features/admin/member-actions';
import { countryOptions, savedCountryCode } from '@/lib/countries';
import { languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { eventDate, eventTimeZone } from '@/lib/utils';

const experienceLabels = {
  starting: 'Recién empiezo',
  student: 'Estudiante',
  junior: 'Junior',
  mid: 'Intermedio',
  senior: 'Senior',
} as const;

const historyLabels = {
  MEMBER_PROFILE: 'Perfil actualizado.',
  MEMBER_ROLE: 'Rol actualizado.',
  MEMBER_STATUS: 'Estado de la cuenta actualizado.',
} as const;

const historySchema = z.array(
  z.object({
    id: z.uuid(),
    created_at: z.string(),
    action: z.enum(['MEMBER_PROFILE', 'MEMBER_ROLE', 'MEMBER_STATUS']),
    details: z.object({
      reason: z.string().optional(),
      role: memberRole.optional(),
      status: accountStatus.optional(),
    }),
    actor: z.object({ display_name: z.string() }).nullable(),
  }),
);

function localDateField(value: string | null) {
  if (!value) return '';
  const parts = new Intl.DateTimeFormat('sv-SE', {
    timeZone: eventTimeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(value));
  const date = Object.fromEntries(parts.map(({ type, value: part }) => [type, part]));
  return `${date.year}-${date.month}-${date.day}T${date.hour}:${date.minute}`;
}

export default async function MemberDetails({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<MemberListParams>;
}) {
  const [admin, { t, language }, { id }, filters] = await Promise.all([
    requireStaff(true),
    getI18n(),
    params,
    searchParams,
  ]);
  if (!z.uuid().safeParse(id).success) notFound();
  const [profileResult, preferences, statusResult, historyResult] = await Promise.all([
    admin.client
      .from('profiles')
      .select(
        'display_name,city,experience,bio,github_url,linkedin_url,website,created_at,onboarded,public_profile,member_roles(role)',
      )
      .eq('id', id)
      .maybeSingle(),
    admin.client
      .from('member_preferences')
      .select('country,deletion_requested_at')
      .eq('member_id', id)
      .maybeSingle(),
    admin.client.rpc('admin_member_account', { p_member: id }).maybeSingle(),
    admin.client
      .from('audit_logs')
      .select('id,action,details,created_at,actor:profiles!audit_logs_actor_id_fkey(display_name)')
      .eq('record_id', id)
      .in('action', Object.keys(historyLabels))
      .order('created_at', { ascending: false })
      .limit(50),
  ]);
  if (profileResult.error || preferences.error || statusResult.error || historyResult.error) {
    throw new Error('Could not load member details');
  }
  if (!profileResult.data) notFound();
  const profile = profileResult.data;
  const status = adminMemberAccount.parse(statusResult.data);
  const history = historySchema.parse(historyResult.data);
  const primaryRole =
    memberRole.options.find((role) => profile.member_roles.some((row) => row.role === role)) ??
    'member';
  const ownAccount = admin.user.id === id;
  const currentCountry = preferences.data?.country;
  const country = savedCountryCode(currentCountry);
  const date = (value: string) => eventDate(value, eventTimeZone, languageTags[language]);

  return (
    <section className="grid min-w-0 gap-6">
      <header className="grid gap-3">
        <Link
          className="text-link w-fit text-sm"
          href={{ pathname: '/admin/members', query: memberListState(filters).detailQuery }}
        >
          {t('Volver a usuarios')}
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-semibold tracking-tight [overflow-wrap:anywhere]">
            {profile.display_name || t('Onboarding pendiente')}
          </h1>
          <StatusBadge tone={accountStatusTones[status.status]}>
            {t(accountStatusLabels[status.status])}
          </StatusBadge>
        </div>
        <dl className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <div>
            <dt className="font-medium text-foreground">{t('Fecha de alta')}</dt>
            <dd>
              <time dateTime={profile.created_at}>{date(profile.created_at)}</time>
            </dd>
          </div>
          <div>
            <dt className="font-medium text-foreground">{t('Perfil')}</dt>
            <dd>
              {t(
                !profile.onboarded
                  ? 'Onboarding pendiente'
                  : profile.public_profile
                    ? 'Público'
                    : 'Privado',
              )}
            </dd>
          </div>
          {status.suspended_until && (
            <div>
              <dt className="font-medium text-foreground">{t('Suspensión hasta')}</dt>
              <dd>
                <time dateTime={status.suspended_until}>{date(status.suspended_until)}</time>
              </dd>
            </div>
          )}
        </dl>
        {preferences.data?.deletion_requested_at && (
          <p className="notice">
            {t('Solicitó eliminación. Procesar según la guía de operaciones.')}
          </p>
        )}
      </header>

      <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card>
          <CardHeader>
            <CardTitle>{t('Datos del perfil')}</CardTitle>
          </CardHeader>
          <CardContent>
            <ActionForm
              action={updateMemberProfile}
              submit={t('Guardar perfil')}
              preserveDraftOnError
            >
              <input type="hidden" name="id" value={id} />
              <Field
                name="display_name"
                label={t('Nombre público')}
                defaultValue={profile.display_name}
                maxLength={80}
              />
              <div>
                <label htmlFor="country">{t('País')}</label>
                <select id="country" name="country" defaultValue={country ?? ''}>
                  <option value="">
                    {currentCountry && !country ? currentCountry : t('Sin país asignado')}
                  </option>
                  {countryOptions(language).map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <Field name="city" label={t('Ciudad')} defaultValue={profile.city} maxLength={100} />
              <div>
                <label htmlFor="experience">{t('Experiencia')}</label>
                <select id="experience" name="experience" defaultValue={profile.experience}>
                  {Object.entries(experienceLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {t(label)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="bio">{t('Bio')}</label>
                <textarea id="bio" name="bio" defaultValue={profile.bio} maxLength={500} rows={4} />
              </div>
              <Field
                name="github_url"
                label={t('GitHub (opcional)')}
                type="url"
                defaultValue={profile.github_url ?? ''}
                maxLength={500}
              />
              <Field
                name="linkedin_url"
                label={t('LinkedIn (opcional)')}
                type="url"
                defaultValue={profile.linkedin_url ?? ''}
                maxLength={500}
              />
              <Field
                name="website"
                label={t('Sitio web (opcional)')}
                type="url"
                defaultValue={profile.website ?? ''}
                maxLength={500}
              />
            </ActionForm>
          </CardContent>
        </Card>

        <div className="grid min-w-0 gap-6">
          <Card>
            <CardHeader>
              <CardTitle id="rol" tabIndex={-1} className="scroll-mt-24">
                {t('Rol y acceso')}
              </CardTitle>
              <CardDescription>
                {t('El acceso se recupera con el método vinculado en Pollar.')}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-5">
              <dl className="text-sm">
                <dt className="font-medium">{t('Correo verificado')}</dt>
                <dd className="text-muted-foreground [overflow-wrap:anywhere]">
                  {status.verified_email ?? t('Sin correo verificado')}
                </dd>
              </dl>
              <ActionForm
                action={updateMemberRole}
                submit={t('Actualizar rol')}
                disabled={ownAccount}
              >
                <input type="hidden" name="id" value={id} />
                <div>
                  <label htmlFor="role">{t('Rol')}</label>
                  <select id="role" name="role" defaultValue={primaryRole} disabled={ownAccount}>
                    {memberRole.options.map((role) => (
                      <option key={role} value={role}>
                        {t(memberRoleLabels[role])}
                      </option>
                    ))}
                  </select>
                </div>
              </ActionForm>
            </CardContent>
          </Card>

          {!ownAccount && (
            <Card>
              <CardHeader>
                <CardTitle>{t('Estado de la cuenta')}</CardTitle>
              </CardHeader>
              <CardContent>
                <ActionForm
                  action={updateMemberStatus}
                  submit={t('Actualizar estado')}
                  preserveDraftOnError
                >
                  <input type="hidden" name="id" value={id} />
                  <div>
                    <label htmlFor="status">{t('Estado')}</label>
                    <select id="status" name="status" defaultValue={status.status}>
                      {accountStatus.options.map((value) => (
                        <option key={value} value={value}>
                          {t(accountStatusLabels[value])}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="until">{t('Suspensión hasta')}</label>
                    <input
                      id="until"
                      name="until"
                      type="datetime-local"
                      defaultValue={localDateField(status.suspended_until)}
                      aria-describedby="until-help"
                    />
                    <small id="until-help">
                      {t('Completá este campo solo para suspensiones. Hora de Iguazú.')}
                    </small>
                  </div>
                  <div>
                    <label htmlFor="reason">{t('Motivo del cambio')}</label>
                    <textarea
                      id="reason"
                      name="reason"
                      required
                      minLength={3}
                      maxLength={500}
                      rows={3}
                    />
                  </div>
                </ActionForm>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('Historial de cambios')}</CardTitle>
        </CardHeader>
        <CardContent>
          {history.length ? (
            <ol className="grid divide-y divide-border text-sm">
              {history.map((entry) => (
                <li className="grid min-w-0 gap-1 py-3 [overflow-wrap:anywhere]" key={entry.id}>
                  <strong>{t(historyLabels[entry.action])}</strong>
                  <div className="flex flex-wrap gap-x-4 text-muted-foreground">
                    <span>{entry.actor?.display_name || t('Administrador')}</span>
                    <time dateTime={entry.created_at}>{date(entry.created_at)}</time>
                    {entry.details.status && (
                      <span>{t(accountStatusLabels[entry.details.status])}</span>
                    )}
                    {entry.details.role && <span>{t(memberRoleLabels[entry.details.role])}</span>}
                  </div>
                  {entry.details.reason && <p>{entry.details.reason}</p>}
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-muted-foreground">
              {t('Todavía no hay cambios registrados.')}
            </p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}

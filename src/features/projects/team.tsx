import { ActionForm } from '@/components/action-form';
import { requireMember } from '@/features/auth/guards';
import { changeProjectTeam } from '@/features/projects/actions';
import { getI18n } from '@/lib/i18n/server';
import { ProjectMemberPicker } from '@/features/projects/member-picker';

async function inviteOptions(
  client: Awaited<ReturnType<typeof requireMember>>['client'],
  admin: boolean,
  excluded: Set<string>,
) {
  const options = [];
  const pageSize = 500;
  for (let start = 0; ; start += pageSize) {
    let query = client
      .from('profiles')
      .select('id, display_name, city')
      .eq('onboarded', true)
      .neq('display_name', '')
      .order('display_name')
      .order('id')
      .range(start, start + pageSize - 1);
    if (!admin) query = query.eq('public_profile', true);
    const { data, error } = await query;
    if (error) return null;
    for (const person of data) {
      if (excluded.has(person.id)) continue;
      options.push({
        value: person.id as string,
        label: person.city ? `${person.display_name} (${person.city})` : person.display_name,
      });
    }
    if (data.length < pageSize) return options;
  }
}

export function TeamAction({
  project,
  operation,
  member,
  submit,
}: {
  project: string;
  operation: 'accept' | 'decline' | 'leave' | 'remove';
  member?: string;
  submit: string;
}) {
  return (
    <ActionForm action={changeProjectTeam} submit={submit}>
      <input type="hidden" name="project" value={project} />
      <input type="hidden" name="operation" value={operation} />
      {member && <input type="hidden" name="member" value={member} />}
    </ActionForm>
  );
}

export async function ProjectTeam({ project, owner }: { project: string; owner: string }) {
  const [{ t }, member] = await Promise.all([getI18n(), requireMember()]);
  const { data, error } = await member.client.rpc('project_team', { p_project: project });
  if (error) throw new Error('Could not load project team');
  const admin = member.roles.includes('admin');
  const canManage = member.user.id === owner || admin;
  const team: { member_id: string; display_name: string; state: string }[] = data;
  if (!team.length) return null;
  const options = canManage
    ? await inviteOptions(member.client, admin, new Set(team.map((person) => person.member_id)))
    : null;

  return (
    <section className="info-panel stack">
      <h2>{t('Equipo del proyecto')}</h2>
      <ul className="stack">
        {team.map((person) => (
          <li key={person.member_id} className="stack">
            <div>
              <strong>{person.display_name || t('Integrante')}</strong>
              {' · '}
              {person.state === 'owner'
                ? t('Responsable')
                : person.state === 'invited'
                  ? t('Invitación pendiente')
                  : t('Integrante')}
            </div>
            {canManage && person.state !== 'owner' && (
              <TeamAction
                project={project}
                operation="remove"
                member={person.member_id}
                submit={
                  person.state === 'invited' ? t('Cancelar invitación') : t('Quitar integrante')
                }
              />
            )}
          </li>
        ))}
      </ul>
      {canManage &&
        (options ? (
          <ProjectMemberPicker project={project} options={options} />
        ) : (
          <p role="alert">{t('No pudimos cargar la lista de integrantes.')}</p>
        ))}
      {member.user.id !== owner && team.some((person) => person.member_id === member.user.id) && (
        <TeamAction project={project} operation="leave" submit={t('Salir del equipo')} />
      )}
    </section>
  );
}

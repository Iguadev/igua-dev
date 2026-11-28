import { ActionForm } from '@/components/action-form';
import { requireMember } from '@/features/auth/guards';
import { changeProjectTeam } from '@/features/projects/actions';
import { getI18n } from '@/lib/i18n/server';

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
  const canManage = member.user.id === owner || member.roles.includes('admin');
  const team: { member_id: string; display_name: string; state: string }[] = data;
  if (!team.length) return null;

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
      {canManage && (
        <ActionForm action={changeProjectTeam} submit={t('Invitar integrante')}>
          <input type="hidden" name="project" value={project} />
          <input type="hidden" name="operation" value="invite" />
          <div>
            <label htmlFor={`member-${project}`}>{t('Código de integrante')}</label>
            <input
              name="member"
              id={`member-${project}`}
              required
              maxLength={36}
              autoComplete="off"
              aria-describedby={`member-help-${project}`}
            />
            <small id={`member-help-${project}`}>
              {t(
                'Pedile su código a la persona que querés invitar. Lo encuentra en Mis proyectos.',
              )}
            </small>
          </div>
        </ActionForm>
      )}
      {member.user.id !== owner && team.some((person) => person.member_id === member.user.id) && (
        <TeamAction project={project} operation="leave" submit={t('Salir del equipo')} />
      )}
    </section>
  );
}

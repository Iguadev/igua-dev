import 'server-only';
import { requireMember } from '@/features/auth/guards';
import { missingProjectOptionalColumn, projectDetailColumnSets } from '@/features/projects/columns';
import type { projectStatusLabels, projectVisibilityLabels } from '@/features/projects/labels';

export type ProjectSummary = {
  id: string;
  owner_id: string;
  slug: string;
  title: string;
  status: keyof typeof projectStatusLabels;
  visibility: keyof typeof projectVisibilityLabels;
  rejection_reason: string | null;
  project_technologies: { name: string }[];
};

export type ProjectDetails = Pick<
  ProjectSummary,
  'id' | 'title' | 'visibility' | 'project_technologies'
> & {
  description: string;
  github_url: string | null;
  demo_url: string | null;
  cta_label?: string | null;
  cta_url?: string | null;
  cover_path: string | null;
  logo_path?: string | null;
};

export type Invitation = { project_id: string; title: string };
const columns =
  'id,owner_id,slug,title,status,visibility,rejection_reason,project_technologies(name)';

export async function memberProjects() {
  const { client, user } = await requireMember();
  const [owned, shared, invitations] = await Promise.all([
    client
      .from('projects')
      .select(columns)
      .eq('owner_id', user.id)
      .order('created_at', { ascending: false })
      .overrideTypes<ProjectSummary[], { merge: false }>(),
    client
      .from('project_members')
      .select(`projects!inner(${columns})`)
      .eq('member_id', user.id)
      .eq('state', 'accepted')
      .neq('projects.owner_id', user.id)
      .overrideTypes<{ projects: ProjectSummary }[], { merge: false }>(),
    client.rpc('project_invitations'),
  ]);
  const inbox: Invitation[] | null = invitations.data;
  return {
    owned: owned.data,
    shared: shared.data?.map((item) => item.projects) ?? null,
    invitations: inbox,
  };
}

// A public project may be readable even without a team membership.
export async function memberProject(id: string, edit: boolean) {
  const { client, user } = await requireMember();
  const read = (fields: string) => {
    const query = client
      .from('projects')
      .select(`${fields},owner_id,rejection_reason`)
      .eq('id', id);
    if (edit) query.eq('owner_id', user.id);
    return query
      .maybeSingle()
      .overrideTypes<
        ProjectDetails & Pick<ProjectSummary, 'owner_id' | 'rejection_reason'>,
        { merge: false }
      >();
  };
  let result = await read(projectDetailColumnSets[0]);
  for (const fields of projectDetailColumnSets.slice(1)) {
    if (!missingProjectOptionalColumn(result.error)) break;
    result = await read(fields);
  }
  const project = result.data;
  if (result.error) return { status: 'error' } as const;
  if (!project) return { status: 'missing' } as const;
  if (project.owner_id !== user.id) {
    if (edit) return { status: 'missing' } as const;
    const membership = await client
      .from('project_members')
      .select('member_id')
      .eq('project_id', project.id)
      .eq('member_id', user.id)
      .eq('state', 'accepted')
      .maybeSingle();
    if (membership.error) return { status: 'error' } as const;
    if (!membership.data) return { status: 'missing' } as const;
  }
  const paths = [project.logo_path, edit && project.cover_path].filter(
    (path): path is string => !!path,
  );
  const images = paths.length
    ? await client.storage.from('covers').createSignedUrls(paths, 600)
    : null;
  const url = (path?: string | null) =>
    path ? (images?.data?.find((item) => item.path === path)?.signedUrl ?? undefined) : undefined;
  return {
    status: 'ready',
    project,
    logoUrl: url(project.logo_path),
    coverUrl: url(project.cover_path),
  } as const;
}

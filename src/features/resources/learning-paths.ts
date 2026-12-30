import type { Resource } from './catalog';

const paths = [
  {
    id: 'primer-proyecto-web',
    title: 'De Git a tu primer despliegue',
    description: 'Versioná tu código, cuidá los secretos y publicá un proyecto web.',
    resources: ['github-git', 'github-sensitive-data', 'vercel-docs'],
  },
  {
    id: 'programar-con-ia',
    title: 'Programar con agentes de IA',
    description:
      'Probá un agente de programación y aprendé a darle contexto y verificar su trabajo.',
    resources: ['codex-academy', 'cursor-docs', 'claude-code', 'skills-directory'],
  },
  {
    id: 'primeros-pasos-con-stellar',
    title: 'Primeros pasos con Stellar',
    description: 'Conocé la red y encontrá documentación para desarrollar sobre Stellar.',
    resources: ['stellar-developers', 'stellar-docs'],
  },
] as const;

export function learningPaths(resources: readonly Resource[]) {
  const byId = new Map(resources.map((resource) => [resource.id, resource]));
  return paths
    .map(({ id, title, description, resources: ids }) => ({
      id,
      title,
      description,
      steps: ids.map((resourceId) => byId.get(resourceId)).filter((item) => item !== undefined),
    }))
    .filter(({ steps }) => steps.length > 0);
}

export function externalCourses(resources: readonly Resource[]) {
  return resources.filter(({ id }) => id === 'ai-engineering-from-scratch');
}

export function inBookmarkOrder(resources: readonly Resource[], ids: ReadonlySet<string>) {
  const byId = new Map(resources.map((resource) => [resource.id, resource]));
  return Array.from(ids).flatMap((id) => byId.get(id) ?? []);
}

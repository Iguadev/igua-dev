import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { cache } from 'react';
import { supabaseConfig } from '@/lib/env';
import { resources, type Resource } from '@/features/resources/catalog';

// Only this anonymous client uses the persistent cache. Session reads use the SSR client.
const publicDb = cache((collection: string) => {
  const config = supabaseConfig();
  if (!config) return null;
  return createClient(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch(input, init) {
        if (init?.method !== 'GET') return fetch(input, init);
        return fetch(input, { ...init, next: { revalidate: 60, tags: [`public-${collection}`] } });
      },
    },
  });
});

export const resourceCatalog = cache(async function resourceCatalog(): Promise<
  readonly Resource[]
> {
  const client = publicDb('resource');
  if (!client) return resources;
  const { data, error } = await client
    .from('resources')
    .select(
      'id,title,provider,description,url,englishUrl:english_url,category,format,language,tags',
    )
    .order('sort_order')
    .order('id')
    .returns<Resource[]>();
  // Preserve the public catalog until the migration reaches this environment.
  if (error?.code === 'PGRST205' || error?.code === '42P01') return resources;
  if (error) throw new Error('Could not load resources');
  const databaseResources = data ?? [];
  const databaseIds = new Set(databaseResources.map(({ id }) => id));
  // New bundled entries remain visible while their data migrations roll out.
  return [...databaseResources, ...resources.filter(({ id }) => !databaseIds.has(id))];
});

export type EventModality = 'in_person' | 'online' | 'hybrid';
export type Event = {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  cover_path: string | null;
  starts_at: string;
  ends_at: string;
  time_zone: string;
  modality?: EventModality | null;
  venue_id: string | null;
  capacity: number;
  status: string;
  registration_status: string;
  registration_opens_at: string | null;
  registration_closes_at: string | null;
  recap: string | null;
  venues: { name: string; address: string; map_url: string | null } | null;
};
export type Project = {
  id: string;
  slug: string;
  title: string;
  description: string;
  github_url: string | null;
  demo_url: string | null;
  cta_label?: string | null;
  cta_url?: string | null;
  cover_path?: string | null;
  logo_path?: string | null;
  owner_id: string;
  status: string;
  visibility: string;
  technologies?: string[];
};
export type Program = {
  id: string;
  slug: string;
  title: string;
  description: string;
  status: string;
  accent: string;
};
export const programIdeas: Program[] = [
  {
    id: 'software',
    slug: 'software',
    title: 'Software Engineering & Open Source',
    description:
      'Código que se comparte. Aprendé buenas prácticas, contribuí a proyectos abiertos y construí junto a otras personas.',
    status: 'planned',
    accent: 'green',
  },
  {
    id: 'ai',
    slug: 'ai',
    title: 'AI & Automation',
    description:
      'De la curiosidad al prototipo. Explorá inteligencia artificial y automatizá problemas del mundo real.',
    status: 'planned',
    accent: 'purple',
  },
  {
    id: 'blockchain',
    slug: 'blockchain',
    title: 'Blockchain & Emerging Technology',
    description:
      'Entendé qué hay detrás. Experimentá con redes, contratos y nuevas formas de construir tecnología.',
    status: 'planned',
    accent: 'blue',
  },
  {
    id: 'builders',
    slug: 'builders',
    title: 'Builders & Entrepreneurship',
    description:
      'Una idea es un punto de partida. Convertí problemas cercanos en productos útiles, con feedback y colaboración.',
    status: 'planned',
    accent: 'orange',
  },
];
export const events = cache(async function events() {
  const client = publicDb('event');
  if (!client) return [] as Event[];
  const { data, error } = await client
    .from('events')
    .select('*, venues(name,address,map_url)')
    .neq('status', 'draft')
    .order('starts_at');
  if (error) throw new Error('Could not load events');
  return (data ?? []) as Event[];
});
export const projects = cache(async function projects() {
  const client = publicDb('project');
  if (!client) return [] as Project[];
  const { data, error } = await client
    .from('projects')
    .select('*')
    .eq('status', 'published')
    .eq('visibility', 'public')
    .order('created_at', { ascending: false });
  if (error) throw new Error('Could not load projects');
  return (data ?? []) as Project[];
});

export const projectsPerPage = 20;

export const publicProjectPage = cache(async function publicProjectPage(
  page: number,
): Promise<{ items: Project[]; total: number }> {
  const client = publicDb('project');
  if (!client) return { items: [], total: 0 };

  const start = (page - 1) * projectsPerPage;
  const end = start + projectsPerPage - 1;
  if (!Number.isSafeInteger(end)) return { items: [], total: 0 };

  const { data, count, error, status } = await client
    .from('projects')
    .select('*', { count: 'exact' })
    .eq('status', 'published')
    .eq('visibility', 'public')
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .range(start, end)
    .overrideTypes<Project[], { merge: false }>();
  // PostgREST rejects offsets beyond the last row.
  if (error && status !== 416) throw new Error('Could not load projects');
  return { items: data ?? [], total: count ?? 0 };
});

export async function projectCoverUrls(
  projects: readonly Pick<Project, 'cover_path' | 'logo_path'>[],
) {
  const paths = [
    ...new Set(
      projects.flatMap(({ cover_path, logo_path }) =>
        [logo_path, cover_path].filter((path): path is string => Boolean(path)),
      ),
    ),
  ];
  const client = paths.length ? publicDb('project') : null;
  const urls = new Map<string, string>();
  if (!client) return urls;

  const { data } = await client.storage.from('covers').createSignedUrls(paths, 600);
  for (const { path, signedUrl } of data ?? []) {
    if (path && signedUrl) urls.set(path, signedUrl);
  }
  return urls;
}

export const programs = cache(async function programs() {
  const client = publicDb('program');
  if (!client) return programIdeas;
  const { data, error } = await client
    .from('programs')
    .select('*')
    .neq('status', 'draft')
    .order('sort_order');
  if (error) throw new Error('Could not load programs');
  return (data ?? []) as Program[];
});
export const partners = cache(async function partners() {
  const client = publicDb('partner');
  if (!client) return [];
  const { data, error } = await client
    .from('partners')
    .select('id,name,website,category')
    .eq('approved', true);
  if (error) throw new Error('Could not load partners');
  return data ?? [];
});
export const content = cache(async function content(slug: string) {
  const client = publicDb('content');
  if (!client) return null;
  const { data, error } = await client
    .from('content_pages')
    .select('title,body')
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle();
  if (error) throw new Error('Could not load content');
  return data;
});

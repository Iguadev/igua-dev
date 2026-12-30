import { notFound } from 'next/navigation';
import { requireStaff } from '@/features/auth/guards';
import { getI18n } from '@/lib/i18n/server';
import { defaultPages } from '@/features/content/pages';
import type { PageRecord, ProgramRecord } from '@/features/admin/editor';
import { ContentEditor } from './content-editor';

type Params = { page?: string; program?: string; view?: string; new?: string };

export default async function Content({ searchParams }: { searchParams: Promise<Params> }) {
  const [{ t }, member, query] = await Promise.all([getI18n(), requireStaff(true), searchParams]);
  const creating = query.new === '1';
  if (query.view === 'programs' || typeof query.program === 'string') {
    const { data, error } = await member.client
      .from('programs')
      .select('id,slug,title,description,accent,status,sort_order,updated_at')
      .order('sort_order')
      .order('title')
      .overrideTypes<ProgramRecord[], { merge: false }>();
    if (error) throw new Error('Could not load programs');
    const current = creating
      ? undefined
      : query.program
        ? data.find((p) => p.slug === query.program)
        : data[0];
    if (!creating && query.program && !current) notFound();
    return (
      <ContentEditor
        key={current ? `${current.id}:${current.updated_at}` : 'new-program'}
        program
        record={current}
        options={data.map((item) => ({ slug: item.slug, label: item.title }))}
      />
    );
  }
  const { data, error } = await member.client
    .from('content_pages')
    .select('id,slug,title,body,published,updated_at')
    .order('title')
    .overrideTypes<PageRecord[], { merge: false }>();
  if (error) throw new Error('Could not load pages');
  const options = [
    { slug: 'about', label: t('Nosotros') },
    { slug: 'origin', label: t('Inicio (origen)') },
    ...data
      .filter((item) => !Object.hasOwn(defaultPages, item.slug))
      .map((item) => ({ slug: item.slug, label: item.title })),
  ];
  const slug = creating ? '' : typeof query.page === 'string' ? query.page : 'about';
  const current = data.find((p) => p.slug === slug);
  const fallback = Object.hasOwn(defaultPages, slug)
    ? defaultPages[slug as keyof typeof defaultPages]
    : undefined;
  if (!creating && !current && !fallback) notFound();
  return (
    <ContentEditor
      key={slug + ':' + (current?.updated_at ?? 'default')}
      program={false}
      record={current}
      options={options}
      defaults={!current && fallback ? { slug, ...fallback } : undefined}
    />
  );
}

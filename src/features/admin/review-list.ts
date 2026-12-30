import { z } from 'zod';

export const reviewPageSize = 15;
export type ReviewParams = Record<string, string | string[] | undefined>;
export type ReviewPath = '/admin/projects' | '/admin/partners';
export type ReviewFilters = Record<string, string>;

export function reviewQuery(params: ReviewParams) {
  const keyword = typeof params.q === 'string' ? params.q.trim().slice(0, 100) : '';
  const page =
    typeof params.pagina === 'string' && /^\d{1,6}$/.test(params.pagina)
      ? Math.max(1, Number(params.pagina))
      : 1;
  const start = (page - 1) * reviewPageSize;
  return {
    keyword,
    page,
    start,
    end: start + reviewPageSize - 1,
    id: z.uuid().safeParse(params.id).data,
  };
}

export function reviewHref(
  path: ReviewPath,
  filters: ReviewFilters,
  keyword = '',
  page = 1,
  details: ReviewFilters = {},
) {
  const params = new URLSearchParams(filters);
  if (keyword) params.set('q', keyword);
  if (page > 1) params.set('pagina', String(page));
  for (const [name, value] of Object.entries(details)) params.set(name, value);
  return params.size ? `${path}?${params}` : path;
}

export function reviewSearch(keyword: string) {
  return `%${keyword.replace(/[\\%_]/g, '\\$&')}%`;
}

export const inquiryLabels = { new: 'Nueva', contacted: 'Contactada', closed: 'Cerrada' } as const;
export const inquiryCategories = {
  technology: 'Tecnología',
  education: 'Educación',
  community: 'Apoyo a la comunidad',
  event: 'Eventos',
  venue: 'Espacios',
} as const;

export function inquiryCategory(category: string) {
  return Object.hasOwn(inquiryCategories, category)
    ? inquiryCategories[category as keyof typeof inquiryCategories]
    : category;
}

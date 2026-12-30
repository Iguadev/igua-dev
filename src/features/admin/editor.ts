import { z } from 'zod';

const base = {
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  title: z.string().trim().min(3).max(150),
};

export const pageInput = z.object({
  ...base,
  slug: base.slug.max(80),
  body: z.string().trim().min(20).max(15000),
});

export const programInput = z.object({
  ...base,
  slug: base.slug.max(100),
  description: z.string().trim().min(20).max(2000),
  accent: z.enum(['green', 'purple', 'blue', 'orange']),
  status: z.enum(['draft', 'planned', 'active', 'archived']),
  sort_order: z.coerce.number().int().min(0).max(100),
});

type Saved = { id: string; updated_at: string };
export type PageRecord = z.infer<typeof pageInput> & Saved & { published: boolean };
export type ProgramRecord = z.infer<typeof programInput> & Saved;

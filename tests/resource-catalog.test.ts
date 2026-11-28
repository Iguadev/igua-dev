import { expect, it, vi } from 'vitest';
import { resources } from '@/features/resources/catalog';
import { resourceCatalog } from '@/lib/data';
import { db } from '@/lib/supabase/server';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/supabase/server', () => ({ db: vi.fn() }));

it('includes bundled resources missing from the database and preserves existing database rows', async () => {
  const course = resources.find(({ id }) => id === 'ai-engineering-from-scratch')!;
  const existingRows = resources
    .filter(({ id }) => id !== course.id)
    .map((resource) => ({ ...resource, title: resource.title + ' (database)' }));
  const query = {
    select: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    returns: vi.fn().mockResolvedValue({ data: existingRows, error: null }),
  };
  vi.mocked(db).mockResolvedValue({
    from: vi.fn().mockReturnValue(query),
  } as unknown as Awaited<ReturnType<typeof db>>);

  expect(await resourceCatalog()).toEqual([...existingRows, course]);
});

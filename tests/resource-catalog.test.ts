import { expect, it, vi } from 'vitest';
import { createClient } from '@supabase/supabase-js';
import { resources } from '@/features/resources/catalog';
import { resourceCatalog } from '@/lib/data';

vi.mock('server-only', () => ({}));
vi.mock('@supabase/supabase-js', () => ({ createClient: vi.fn() }));
vi.mock('@/lib/env', () => ({
  supabaseConfig: () => ({ url: 'http://127.0.0.1:54321', key: 'sb_publishable_test' }),
}));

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
  vi.mocked(createClient).mockReturnValue({
    from: vi.fn().mockReturnValue(query),
  } as unknown as ReturnType<typeof createClient>);

  expect(await resourceCatalog()).toEqual([...existingRows, course]);
});

import { describe, expect, it } from 'vitest';
import { auditHref, auditPageSize, auditQuery } from '../src/features/admin/audit';
import { pageInput, programInput } from '../src/features/admin/editor';
import {
  reviewHref,
  reviewQuery,
  reviewSearch,
  reviewPageSize,
} from '../src/features/admin/review-list';
import { defaultPages } from '../src/features/content/pages';

describe('admin content', () => {
  it('accepts the site defaults and trims whitespace before measuring content', () => {
    for (const [slug, copy] of Object.entries(defaultPages)) {
      expect(pageInput.parse({ slug, ...copy })).toEqual({ slug, ...copy });
      expect(pageInput.safeParse({ slug, ...copy, body: ' '.repeat(40) }).success).toBe(false);
    }
  });
  it('keeps program identifiers and ordering within the public catalog constraints', () => {
    const program = {
      slug: 'test-2',
      title: 'Título',
      description: 'Descripción para la prueba.',
      status: 'archived',
      accent: 'blue',
      sort_order: '0',
    };
    expect(programInput.parse(program).sort_order).toBe(0);
    for (const patch of [
      { slug: 'two--words' },
      { slug: '-before' },
      { slug: 'trail-' },
      { sort_order: 101 },
      { sort_order: 1.5 },
      { status: 'published' },
      { description: 'x'.repeat(2001) },
    ]) {
      expect(programInput.safeParse({ ...program, ...patch }).success).toBe(false);
    }
  });
});

describe('admin queues and history', () => {
  it('allows only supported filter values and retains them when paging', () => {
    const filters = auditQuery({ action: 'UPDATE', resource: 'programs', page: '2' });
    expect(filters.start).toBe(auditPageSize);
    expect(filters.end).toBe(2 * auditPageSize - 1);
    expect(auditHref(filters, 1)).toBe('/admin/settings?resource=programs&action=UPDATE#activity');
    expect(auditHref(filters, 3)).toBe(
      '/admin/settings?resource=programs&action=UPDATE&page=3#activity',
    );
    expect(auditQuery({ action: 'toString', resource: ['partners'], page: '-2' })).toEqual(
      auditQuery({}),
    );
  });
  it('preserves search text when selecting or paging and ignores malformed values', () => {
    const filters = reviewQuery({ q: ' Test & UI ', pagina: '2', id: 'bad' });
    expect(filters).toEqual({
      id: undefined,
      keyword: 'Test & UI',
      page: 2,
      start: reviewPageSize,
      end: 2 * reviewPageSize - 1,
    });
    expect(
      reviewHref('/admin/projects', { estado: 'pending' }, filters.keyword, 2, { id: 'abc' }),
    ).toBe('/admin/projects?estado=pending&q=Test+%26+UI&pagina=2&id=abc');
    expect(reviewQuery({ q: ['duplicate'], pagina: '1e9' })).toEqual(reviewQuery({}));
    expect(reviewSearch('100%_test')).toBe('%100\\%\\_test%');
  });
});

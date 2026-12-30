import { describe, expect, it } from 'vitest';
import { findResources, resources } from '@/features/resources/catalog';
import {
  externalCourses,
  inBookmarkOrder,
  learningPaths,
} from '@/features/resources/learning-paths';

describe('Campus learning materials', () => {
  it('keeps the bookmark order and localized links, skipping unavailable resources', () => {
    const localized = findResources('', 'all', undefined, 'en');
    const saved = inBookmarkOrder(localized, new Set(['github-git', 'missing', 'codex-academy']));
    expect(saved.map(({ id }) => id)).toEqual(['github-git', 'codex-academy']);
    expect(saved[0].url).toBe('https://docs.github.com/en/get-started/using-git');
  });

  it('keeps the curriculum order and omits missing steps and empty paths', () => {
    const available = inBookmarkOrder(resources, new Set(['vercel-docs', 'github-git']));
    expect(learningPaths(available)).toMatchObject([
      { id: 'primer-proyecto-web', steps: [{ id: 'github-git' }, { id: 'vercel-docs' }] },
    ]);
  });

  it('includes an external course only when it belongs to the selected collection', () => {
    const ids = new Set(['github-git']);
    expect(externalCourses(inBookmarkOrder(resources, ids))).toEqual([]);
    ids.add('ai-engineering-from-scratch');
    expect(externalCourses(inBookmarkOrder(resources, ids))).toMatchObject([
      { id: 'ai-engineering-from-scratch' },
    ]);
  });

  it('matches formats without accents and respects the topic filter', () => {
    expect(findResources('GUIA practica', 'security')).toMatchObject([
      { id: 'github-sensitive-data' },
    ]);
    expect(findResources('guía práctica', 'git')).toEqual([]);
  });
});

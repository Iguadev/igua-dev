import { describe, it, expect } from 'vitest';
import { safeNext, csv } from '../src/lib/utils';
import { profileSchema, projectSchema, eventSchema } from '../src/lib/validation';
import { countryOptions, isCountryCode, savedCountryCode } from '../src/lib/countries';
describe('unsafe input boundaries', () => {
  it('restores saved country names even when a country is unavailable for new selections', () => {
    expect(savedCountryCode('Costa Rica')).toBe('CR');
    expect(savedCountryCode('Brasil')).toBe('BR');
    expect(savedCountryCode('PY')).toBe('PY');
    expect(savedCountryCode('Alemania')).toBe('DE');
    expect(savedCountryCode('Unknown place')).toBeNull();
    expect(isCountryCode('DE')).toBe(true);
    expect(isCountryCode('ZZ')).toBe(false);
  });
  it('offers Spanish-speaking countries in the Americas and Brazil as selectable countries', () => {
    const options = countryOptions('es');
    const selectableCodes = options.filter(({ disabled }) => !disabled).map(({ value }) => value);
    expect(selectableCodes.sort()).toEqual(
      'AR BO BR CL CO CR CU DO EC GT HN MX NI PA PE PR PY SV UY VE'.split(' '),
    );
    expect(options).toContainEqual({ value: 'DE', label: 'Alemania', disabled: true });
    expect(options).toContainEqual({ value: 'HT', label: 'Haití', disabled: true });
  });
  it('keeps redirects on the same origin', () => {
    for (const path of [
      'https://attacker.test',
      '//evil.test',
      '/\\evil.test',
      'javascript:alert(1)',
      '/\n/evil.test',
      null,
    ])
      expect(safeNext(path)).toBe('/dashboard');
    expect(safeNext('/events/meetup')).toBe('/events/meetup');
  });
  it('neutralizes CSV formulas and preserves escaping', () => {
    expect(csv([['=HYPERLINK("evil")', 'hi, there', 'a"b']])).toBe(
      '\uFEFF"\'=HYPERLINK(""evil"")","hi, there","a""b"',
    );
  });
  it('rejects active URLs on projects', () => {
    expect(
      projectSchema.safeParse({
        title: 'Project',
        description: 'A sufficiently long description for a real project',
        github_url: 'javascript:alert(1)',
        demo_url: '',
        technologies: 'React',
        visibility: 'public',
      }).success,
    ).toBe(false);
  });
  it('requires a complete project call to action', () => {
    const base = {
      title: 'Project',
      description: 'A sufficiently long description for a real project',
      github_url: '',
      demo_url: '',
      technologies: 'React',
      visibility: 'public' as const,
    };
    expect(projectSchema.safeParse({ ...base, cta_label: 'Probar ahora', cta_url: '' }).success).toBe(
      false,
    );
    expect(
      projectSchema.safeParse({
        ...base,
        cta_label: '',
        cta_url: 'https://example.test/demo',
      }).success,
    ).toBe(false);
    expect(
      projectSchema.safeParse({
        ...base,
        cta_label: 'Probar ahora',
        cta_url: 'javascript:alert(1)',
      }).success,
    ).toBe(false);
    expect(
      projectSchema.safeParse({
        ...base,
        cta_label: 'Probar ahora',
        cta_url: 'https://example.test/demo',
      }).success,
    ).toBe(true);
  });
  it('keeps public profile consent explicit', () => {
    expect(
      profileSchema.safeParse({
        display_name: 'Ada',
        city: 'Iguazú',
        country: 'AR',
        experience: 'starting',
        bio: '',
        github_url: '',
        linkedin_url: '',
        website: '',
        interests: [],
        updates: false,
      }).success,
    ).toBe(false);
  });
  it('rejects reversed event dates', () => {
    expect(
      eventSchema.safeParse({
        title: 'Meetup',
        slug: 'meetup',
        description: 'A description for this test event',
        category: 'Software',
        starts_at: '2027-03-20T18:00:00-03:00',
        ends_at: '2027-03-20T16:00:00-03:00',
        capacity: 10,
        status: 'draft',
        registration_status: 'closed',
        venue_id: '',
        registration_opens_at: '',
        registration_closes_at: '',
        recap: '',
      }).success,
    ).toBe(false);
  });
});

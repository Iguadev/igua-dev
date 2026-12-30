import { createClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import { memberSchedule, upcomingAgenda, type Registration } from '@/app/dashboard/events/schedule';
import { memberProject } from '@/app/dashboard/projects/data';
import { dashboardSchedule } from '@/app/dashboard/overview';
import { requireMember } from '@/features/auth/guards';
import { activeRegistrations } from '@/features/events/next-registered-event';
import type { Event } from '@/lib/data';

vi.mock('server-only', () => ({}));
vi.mock('@/features/auth/guards', () => ({ requireMember: vi.fn() }));

const now = Date.parse('2026-12-15T12:00:00Z');
function event(id: string, offset: number, status = 'published'): Event {
  return {
    id,
    slug: id,
    title: id,
    starts_at: new Date(now + offset * 60_000).toISOString(),
    ends_at: new Date(now + (offset + 60) * 60_000).toISOString(),
    time_zone: 'America/Argentina/Buenos_Aires',
    status,
    description: '',
    category: '',
    cover_path: null,
    venue_id: null,
    venues: null,
    capacity: 10,
    registration_status: 'open',
    registration_opens_at: null,
    registration_closes_at: null,
    recap: null,
  };
}

describe('member dashboard', () => {
  it('keeps the next registration and counts all active places with one member-scoped request', async () => {
    const current = event('current', -5);
    const request = vi.fn(async (input: RequestInfo | URL) => {
      const url = new URL(input.toString());
      expect(url.searchParams.get('event_registrations.member_id')).toBe('eq.member-id');
      expect(url.searchParams.get('event_registrations.status')).toBe('in.(confirmed,waitlisted)');
      expect(url.searchParams.get('event_registrations.attended_at')).toBe('is.null');
      expect(url.searchParams.get('status')).toBe('eq.published');
      expect(url.searchParams.get('ends_at')).toBe(`gt.${new Date(now).toISOString()}`);
      expect(url.searchParams.get('limit')).toBe('1');
      return Response.json([{ ...current, event_registrations: [{ status: 'confirmed' }] }], {
        headers: { 'Content-Range': '0-0/3' },
      });
    });
    const client = createClient('https://example.invalid', 'unused-test-key', {
      global: { fetch: request },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    vi.mocked(requireMember).mockResolvedValue({
      client,
      user: {
        id: 'member-id',
        app_metadata: {},
        user_metadata: {},
        aud: 'authenticated',
        created_at: new Date(now).toISOString(),
      },
      profile: null,
      roles: [],
    });
    const result = await activeRegistrations(new Date(now).toISOString());
    expect(request).toHaveBeenCalledOnce();
    expect(result).toMatchObject({
      count: 3,
      next: { id: 'current', registrationStatus: 'confirmed' },
    });
  });

  it('prioritizes the member pass, excludes duplicates and shows three other dates in order', () => {
    const pass = { ...event('mine', 45), registrationStatus: 'waitlisted' as const, venue: null };
    const all = [
      event('late', 60),
      pass,
      event('first', 10),
      event('live', -15),
      event('next', 30),
    ];
    const { featured, agenda } = dashboardSchedule(all, pass, now, true);
    expect(featured).toBe(pass);
    expect(agenda?.map(({ id }) => id)).toEqual(['live', 'first', 'next']);
  });

  it('suggests only future published events without suggesting a registration exists', () => {
    const all = [
      event('draft', 1, 'draft'),
      event('cancelled', 2, 'cancelled'),
      event('finished', -60),
      event('current', 0),
      event('later', 30),
      event('upcoming', 15),
    ];
    const { featured, agenda } = dashboardSchedule(all, null, now, true);
    expect(featured).toMatchObject({ id: 'upcoming', registrationStatus: null });
    expect(agenda?.map(({ id }) => id)).toEqual(['current', 'later']);
    expect(dashboardSchedule(all, null, now, false).featured).toBeNull();
  });

  it('keeps the member pass available when the public agenda fails and distinguishes an empty agenda', () => {
    const pass = { ...event('mine', 30), registrationStatus: 'confirmed' as const, venue: null };
    expect(dashboardSchedule(null, pass, now, false)).toEqual({ featured: pass, agenda: null });
    expect(dashboardSchedule([], null, now, true)).toEqual({ featured: null, agenda: [] });
  });
});

describe('member events', () => {
  const registered = (
    id: string,
    offset: number,
    status: Registration['status'] = 'confirmed',
  ): Registration => ({ id, events: event(id, offset), status, attended_at: null });

  it('keeps live registrations and waitlisted places in order until attendance or closing', () => {
    const schedule = memberSchedule(
      [
        registered('waiting', 5, 'waitlisted'),
        registered('ended', -60),
        registered('active', -15),
        { ...registered('attended', -10), attended_at: new Date(now).toISOString() },
        { ...registered('missing', 0), events: null },
        registered('cancelled', 20, 'cancelled'),
        { ...registered('withdrawn', 1), events: event('withdrawn', 1, 'cancelled') },
      ],
      now,
    );
    expect(schedule.upcoming.map((item) => item.id)).toEqual(['active', 'waiting']);
    expect(schedule.history.map((item) => item.id)).toEqual([
      'cancelled',
      'withdrawn',
      'attended',
      'ended',
      'missing',
    ]);
  });

  it('matches agenda status by event and never offers a pass for a cancelled place', () => {
    const rows = upcomingAgenda(
      [
        event('later', 60),
        event('ended', -60),
        event('live', -15),
        event('hidden', 10, 'draft'),
        event('next', 10),
      ],
      [
        registered('later', 60, 'cancelled'),
        registered('next', 10, 'waitlisted'),
        { ...registered('live', -15), attended_at: new Date(now).toISOString() },
      ],
      now,
    );
    expect(rows.map((row) => [row.id, row.status])).toEqual([
      ['live', 'confirmed'],
      ['next', 'waitlisted'],
      ['later', undefined],
    ]);
    expect(rows[0].attended_at).toBe(new Date(now).toISOString());
  });
});

describe('dashboard project links', () => {
  function session(fetch: typeof globalThis.fetch) {
    const client = createClient('https://example.invalid', 'unused-test-key', {
      global: { fetch },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    vi.mocked(requireMember).mockResolvedValue({
      client,
      user: {
        id: 'member-id',
        app_metadata: {},
        user_metadata: {},
        aud: 'authenticated',
        created_at: new Date(now).toISOString(),
      },
      profile: null,
      roles: [],
    });
  }

  it('limits the editor query to owned projects', async () => {
    const requests: URL[] = [];
    session(async (input) => {
      requests.push(new URL(String(input)));
      return Response.json([]);
    });
    expect(await memberProject('project-id', true)).toEqual({ status: 'missing' });
    expect(requests[0].searchParams.get('owner_id')).toBe('eq.member-id');
    expect(requests[0].searchParams.get('id')).toBe('eq.project-id');
  });

  it.each([true, false])(
    'requires an accepted membership to open another owner’s team (accepted = %s)',
    async (accepted) => {
      const requests: URL[] = [];
      session(async (input) => {
        const url = new URL(String(input));
        requests.push(url);
        if (url.pathname.endsWith('/projects'))
          return Response.json([{ id: 'project-id', owner_id: 'other' }]);
        return Response.json(accepted ? [{ member_id: 'member-id' }] : []);
      });
      const result = await memberProject('project-id', false);
      expect(result.status).toBe(accepted ? 'ready' : 'missing');
      expect(requests[1].searchParams.get('state')).toBe('eq.accepted');
      expect(requests[1].searchParams.get('member_id')).toBe('eq.member-id');
      expect(requests[1].searchParams.get('project_id')).toBe('eq.project-id');
    },
  );
});

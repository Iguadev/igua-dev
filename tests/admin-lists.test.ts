import { describe, expect, it } from 'vitest';
import { eventFilters, eventListHref, registrationWindow } from '../src/features/admin/event-list';
import { memberListState } from '../src/features/admin/member-accounts';

describe('admin list navigation', () => {
  it('retains the event view and encoded title when paging', () => {
    const { status, keyword, page } = eventFilters({
      status: 'upcoming',
      q: '  Web & UX  ',
      page: '3',
    });
    expect(eventListHref(status, keyword, page)).toBe(
      '/admin/events?status=upcoming&q=Web+%26+UX&page=3',
    );
    expect(eventListHref('draft', keyword)).toBe('/admin/events?status=draft&q=Web+%26+UX');
    expect(eventListHref()).toBe('/admin/events');
  });

  it('limits search length and discards repeated or unsupported filters', () => {
    expect(eventFilters({ status: ['published', 'draft'], q: ['abc'], page: ['3'] })).toEqual({
      status: undefined,
      keyword: '',
      page: 1,
    });
    expect(eventFilters({ status: 'all', q: 'e'.repeat(101), page: '-1' })).toEqual({
      status: undefined,
      keyword: 'e'.repeat(100),
      page: 1,
    });
    expect(eventFilters({ page: '1000000' }).page).toBe(1);
  });

  it('links back to the same member results and exports all matching pages', () => {
    const state = memberListState({
      q: '  Ana ',
      group: 'team',
      role: 'organizer',
      status: 'active',
      page: '3',
    });
    expect(state.detailQuery).toEqual({
      q: 'Ana',
      group: 'team',
      role: 'organizer',
      status: 'active',
      page: 3,
    });
    expect(state.query).toEqual({ q: 'Ana', group: 'team', role: 'organizer', status: 'active' });
    expect(
      memberListState({ role: 'admin', status: 'unknown', page: '0', q: ['a'] }).detailQuery,
    ).toEqual({});
  });
});

describe('registration labels in the admin calendar', () => {
  const event = {
    status: 'published',
    registration_status: 'open',
    registration_opens_at: '2030-03-01T09:00:00-03:00',
    registration_closes_at: '2030-03-02T09:00:00-03:00',
    starts_at: '2030-03-02T10:00:00-03:00',
  };
  const opening = Date.parse(event.registration_opens_at);
  const closing = Date.parse(event.registration_closes_at);
  const start = Date.parse(event.starts_at);

  it('includes the opening instant and excludes the closing instant', () => {
    expect(registrationWindow(event, opening - 1)).toBe('scheduled');
    expect(registrationWindow(event, opening)).toBe('open');
    expect(registrationWindow(event, closing - 1)).toBe('open');
    expect(registrationWindow(event, closing)).toBe('closed');
  });

  it('closes at the start even when no registration dates are set', () => {
    const noDates = { ...event, registration_opens_at: null, registration_closes_at: null };
    expect(registrationWindow(noDates, start - 1)).toBe('open');
    expect(registrationWindow(noDates, start)).toBe('closed');
  });

  it('always respects manual closure and event publication status', () => {
    expect(registrationWindow({ ...event, registration_status: 'closed' }, opening - 1)).toBe(
      'closed',
    );
    for (const status of ['draft', 'completed', 'cancelled']) {
      expect(registrationWindow({ ...event, status }, opening)).toBe('closed');
    }
  });
});

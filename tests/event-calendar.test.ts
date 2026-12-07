import { describe, expect, it } from 'vitest';
import { eventCalendar } from '@/features/events/calendar';

const event = {
  eventUrl: 'https://www.iguazu.dev/en/events/encuentro',
  title: 'Construcción, código; comunidad \\ redes\r\n' + '🌱'.repeat(25),
  startsAt: '2026-12-03T16:00:00-03:00',
  endsAt: '2026-12-03T17:00:00-03:00',
  location: 'Puerto Iguazú, Misiones',
};

describe('event calendar download', () => {
  it('preserves event times, public links, escaped text and multibyte title characters', () => {
    const calendar = eventCalendar(event)!;
    const lines = calendar.content.split('\r\n');
    const encoder = new TextEncoder();

    expect(calendar.filename).toBe('encuentro.ics');
    expect(lines).toContain('UID:encuentro@www.iguazu.dev');
    expect(lines).toContain('DTSTART:20261203T190000Z');
    expect(lines).toContain('DTEND:20261203T200000Z');
    expect(lines).toContain(`URL:${event.eventUrl}`);
    expect(lines).toContain('LOCATION:Puerto Iguazú\\, Misiones');
    expect(lines.every((line) => encoder.encode(line).length <= 75)).toBe(true);
    expect(calendar.content.replaceAll('\r\n ', '')).toContain(
      `SUMMARY:Construcción\\, código\\; comunidad \\\\ redes\\n${'🌱'.repeat(25)}`,
    );
  });

  it('skips calendar links when timestamps cannot describe a valid interval', () => {
    expect(eventCalendar({ ...event, startsAt: '' })).toBeNull();
    expect(eventCalendar({ ...event, endsAt: event.startsAt })).toBeNull();
  });
});

const encoder = new TextEncoder();

function calendarDate(value: Date) {
  return value
    .toISOString()
    .replaceAll(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z');
}

function calendarText(value: string) {
  return value
    .replaceAll('\\', '\\\\')
    .replaceAll(/[,;]/g, '\\$&')
    .replaceAll(/\r\n|\r|\n/g, '\\n');
}

function foldLine(line: string) {
  let output = '';
  let length = 0;
  // Folding counts UTF-8 bytes, including the space on a continuation line.
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (length + size > 75) {
      output += '\r\n ';
      length = 1;
    }
    output += character;
    length += size;
  }
  return output;
}

export function eventCalendar({
  title,
  eventUrl,
  startsAt,
  endsAt,
  location,
}: {
  title: string;
  eventUrl: string;
  startsAt: string;
  endsAt: string;
  location?: string;
}) {
  const start = new Date(startsAt);
  const end = new Date(endsAt);
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start) {
    return null;
  }

  const url = new URL(eventUrl);
  const slug = url.pathname.split('/').filter(Boolean).at(-1) ?? 'evento';
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//IGUA.DEV//Eventos//ES',
    'BEGIN:VEVENT',
    `UID:${slug}@${url.hostname}`,
    `DTSTAMP:${calendarDate(new Date())}`,
    `DTSTART:${calendarDate(start)}`,
    `DTEND:${calendarDate(end)}`,
    `SUMMARY:${calendarText(title)}`,
    `URL:${url.href}`,
    `DESCRIPTION:${calendarText(url.href)}`,
    ...(location ? [`LOCATION:${calendarText(location)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return { filename: `${slug}.ics`, content: `${lines.map(foldLine).join('\r\n')}\r\n` };
}

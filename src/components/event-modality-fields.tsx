'use client';

import { useState } from 'react';
import type { EventModality } from '@/lib/data';

export function EventModalityFields({
  initialModality,
  venueId,
  onlineUrl,
  venues,
  labels,
}: {
  initialModality: EventModality | '';
  venueId: string;
  onlineUrl: string;
  venues: { id: string; name: string }[];
  labels: {
    modality: string;
    unspecified: string;
    inPerson: string;
    online: string;
    hybrid: string;
    venue: string;
    noVenue: string;
    onlineUrl: string;
    onlineHint: string;
  };
}) {
  const [modality, setModality] = useState(initialModality);
  const showVenue = modality !== 'online';
  const showOnlineUrl = modality === 'online' || modality === 'hybrid';
  return (
    <fieldset>
      <legend>{labels.modality}</legend>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        {(
          [
            ...(initialModality === '' ? [['', labels.unspecified] as const] : []),
            ['in_person', labels.inPerson],
            ['online', labels.online],
            ['hybrid', labels.hybrid],
          ] as const
        ).map(([value, label]) => (
          <label key={value} className="flex! min-h-12 w-fit cursor-pointer items-center gap-2">
            <input
              type="radio"
              name="modality"
              value={value}
              defaultChecked={value === initialModality}
              onChange={() => setModality(value)}
              className="min-h-0! w-auto! p-0! accent-primary"
            />
            {label}
          </label>
        ))}
      </div>
      <div hidden={!showVenue}>
        <label htmlFor="venue_id">{labels.venue}</label>
        <select id="venue_id" name="venue_id" defaultValue={venueId} disabled={!showVenue}>
          <option value="">{labels.noVenue}</option>
          {venues.map((venue) => (
            <option value={venue.id} key={venue.id}>
              {venue.name}
            </option>
          ))}
        </select>
      </div>
      <div hidden={!showOnlineUrl}>
        <label htmlFor="online_url">{labels.onlineUrl}</label>
        <input
          id="online_url"
          name="online_url"
          type="url"
          defaultValue={onlineUrl}
          disabled={!showOnlineUrl}
          aria-describedby="online-url-hint"
        />
        <small id="online-url-hint">{labels.onlineHint}</small>
      </div>
    </fieldset>
  );
}

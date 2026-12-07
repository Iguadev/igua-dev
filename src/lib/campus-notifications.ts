import { eventTimeZone } from './utils';

export type CampusNotification = {
  id: string;
  title: string;
  createdAt: string;
  description?: string;
  read: boolean;
};

export const initialCampusNotifications: readonly CampusNotification[] = [];

const groupByDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: eventTimeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function groupCampusNotifications(notifications: readonly CampusNotification[]) {
  const items = notifications
    .map((notification) => {
      const timestamp = Date.parse(notification.createdAt);
      return { notification, timestamp: Number.isFinite(timestamp) ? timestamp : -Infinity };
    })
    .sort((a, b) => b.timestamp - a.timestamp);
  const groups = new Map<string | null, CampusNotification[]>();

  for (const { notification, timestamp } of items) {
    let date = null;
    if (Number.isFinite(timestamp)) {
      const parts = Object.fromEntries(
        groupByDate.formatToParts(timestamp).map(({ type, value }) => [type, value]),
      );
      date = `${parts.year}-${parts.month}-${parts.day}`;
    }
    const group = groups.get(date);
    if (group) group.push(notification);
    else groups.set(date, [notification]);
  }
  return Array.from(groups, ([date, entries]) => ({ date, entries }));
}

export function markCampusNotificationsRead(
  notifications: readonly CampusNotification[],
  id?: string,
) {
  return notifications.map((notification) =>
    !notification.read && (id === undefined || notification.id === id)
      ? { ...notification, read: true }
      : notification,
  );
}

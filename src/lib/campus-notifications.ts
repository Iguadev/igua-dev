export type CampusNotification = {
  id: string;
  title: string;
  createdAt: string;
  description?: string;
  read: boolean;
};

export const initialCampusNotifications: readonly CampusNotification[] = [];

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

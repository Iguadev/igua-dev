'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import { markCampusNotificationsRead, type CampusNotification } from '@/lib/campus-notifications';

type NotificationState = {
  notifications: readonly CampusNotification[];
  onRead: (id: string) => void;
  onReadAll: () => void;
};

const CampusNotificationContext = createContext<NotificationState | null>(null);

export function CampusNotificationProvider({
  initialNotifications,
  children,
}: {
  initialNotifications: readonly CampusNotification[];
  children: ReactNode;
}) {
  const [notifications, setNotifications] = useState(initialNotifications);

  return (
    <CampusNotificationContext.Provider
      value={{
        notifications,
        onRead: (id) => setNotifications((current) => markCampusNotificationsRead(current, id)),
        onReadAll: () => setNotifications((current) => markCampusNotificationsRead(current)),
      }}
    >
      {children}
    </CampusNotificationContext.Provider>
  );
}

export function useCampusNotifications() {
  const state = useContext(CampusNotificationContext);
  if (!state) throw new Error('Campus notifications need the campus provider');
  return state;
}

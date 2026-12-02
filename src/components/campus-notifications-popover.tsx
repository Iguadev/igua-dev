'use client';

import { useId, useState } from 'react';
import { Bell, ChevronDown } from 'lucide-react';
import type { CampusNotification } from '@/lib/campus-notifications';
import { languageTags } from '@/lib/i18n/routing';
import { eventTimeZone } from '@/lib/utils';
import { useI18n } from './i18n/provider';
import { Button } from './ui/button';
import { Tooltip } from './ui/tooltip';
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from './ui/overlays';
import styles from './campus-notifications-popover.module.css';

export function CampusNotificationsPopover({
  notifications,
  onRead,
  onReadAll,
}: {
  notifications: readonly CampusNotification[];
  onRead: (id: string) => void;
  onReadAll: () => void;
}) {
  const { language, t } = useI18n();
  const [expanded, setExpanded] = useState<string | null>(null);
  const detailsPrefix = useId();
  const locale = languageTags[language];
  const unread = notifications.filter((notification) => !notification.read).length;
  const unreadLabel = t('Sin leer');
  const title = t('Notificaciones');
  const count = new Intl.NumberFormat(locale).format(unread);
  const dates = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: eventTimeZone,
  });

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Tooltip label={title} render={<Button type="button" variant="outline" size="icon" />} />
        }
        className={styles.trigger}
        aria-label={unread ? `${title}, ${count} ${unreadLabel.toLocaleLowerCase(locale)}` : title}
      >
        <Bell size={18} strokeWidth={1.75} aria-hidden="true" />
        {unread > 0 && <span className={styles.triggerDot} aria-hidden="true" />}
      </PopoverTrigger>
      <PopoverContent side="top" align="end" sideOffset={10} className={styles.panel}>
        <header className={styles.header}>
          <PopoverTitle>{title}</PopoverTitle>
          {notifications.length > 0 && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className={styles.markAll}
              aria-disabled={unread === 0}
              onClick={() => {
                if (unread > 0) onReadAll();
              }}
            >
              {t('Marcar todas como leídas')}
            </Button>
          )}
        </header>
        {notifications.length > 0 ? (
          <ul className={styles.list}>
            {notifications.map((notification, index) => {
              const detailsId = `${detailsPrefix}-${index}`;
              const hasDetails = Boolean(notification.description);
              const isExpanded = hasDetails && expanded === notification.id;
              const createdAt = new Date(notification.createdAt);
              const validDate = Number.isFinite(createdAt.getTime());

              return (
                <li key={notification.id}>
                  <button
                    type="button"
                    className={styles.notification}
                    data-unread={!notification.read || undefined}
                    aria-disabled={notification.read && !hasDetails ? true : undefined}
                    aria-expanded={hasDetails ? isExpanded : undefined}
                    aria-controls={hasDetails ? detailsId : undefined}
                    onClick={() => {
                      if (!notification.read) onRead(notification.id);
                      if (hasDetails) setExpanded(isExpanded ? null : notification.id);
                    }}
                  >
                    <span className={styles.notificationTitle}>{notification.title}</span>
                    <span className={styles.meta}>
                      <span className={styles.status}>
                        {notification.read ? t('Leída') : unreadLabel}
                      </span>
                      {validDate && (
                        <time dateTime={createdAt.toISOString()}>{dates.format(createdAt)}</time>
                      )}
                    </span>
                    {hasDetails && <ChevronDown size={16} aria-hidden="true" />}
                  </button>
                  {hasDetails && (
                    <p className={styles.details} id={detailsId} hidden={!isExpanded}>
                      {notification.description}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <PopoverDescription className={styles.empty}>
            {t('Todavía no hay notificaciones para mostrar.')}
          </PopoverDescription>
        )}
      </PopoverContent>
    </Popover>
  );
}

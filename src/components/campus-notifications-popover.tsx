'use client';

import { useId, useState } from 'react';
import { Bell, ChevronDown } from 'lucide-react';
import { groupCampusNotifications } from '@/lib/campus-notifications';
import { languageTags } from '@/lib/i18n/routing';
import { eventTimeZone } from '@/lib/utils';
import { useCampusNotifications } from './campus-notification-state';
import { useI18n } from './i18n/provider';
import Link from './localized-link';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Tooltip } from './ui/tooltip';
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from './ui/overlays';
import styles from './campus-notifications-popover.module.css';

export function CampusNotificationsPopover({ onNavigate }: { onNavigate?: () => void }) {
  const { notifications } = useCampusNotifications();
  const { language, t } = useI18n();
  const [open, setOpen] = useState(false);
  const locale = languageTags[language];
  const unread = notifications.filter((notification) => !notification.read).length;
  const unreadLabel = t('Sin leer');
  const title = t('Notificaciones');
  const count = new Intl.NumberFormat(locale).format(unread);

  return (
    <Popover open={open} onOpenChange={setOpen}>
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
          <ReadAll />
        </header>
        {notifications.length > 0 ? (
          <NotificationGroups />
        ) : (
          <PopoverDescription className={styles.empty}>
            {t('Todavía no hay notificaciones para mostrar.')}
          </PopoverDescription>
        )}
        <div className={styles.feedLink}>
          <Button asChild variant="ghost" size="sm">
            <Link
              href="/dashboard/notifications"
              onNavigate={() => {
                setOpen(false);
                onNavigate?.();
              }}
            >
              {t('Ver todas las notificaciones')}
            </Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function CampusNotificationFeed() {
  const { notifications } = useCampusNotifications();
  const { t } = useI18n();

  return (
    <Card className="gap-0 py-0">
      {notifications.length ? (
        <>
          <header className={styles.header}>
            <h2>{t('Actividad reciente')}</h2>
            <ReadAll />
          </header>
          <NotificationGroups />
        </>
      ) : (
        <p className={styles.empty}>{t('Todavía no hay notificaciones para mostrar.')}</p>
      )}
    </Card>
  );
}

function ReadAll() {
  const { notifications, onReadAll } = useCampusNotifications();
  const { t } = useI18n();
  const hasUnread = notifications.some((notification) => !notification.read);
  if (!notifications.length) return null;

  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      className={styles.markAll}
      aria-disabled={!hasUnread}
      onClick={() => {
        if (hasUnread) onReadAll();
      }}
    >
      {t('Marcar todas como leídas')}
    </Button>
  );
}

function NotificationGroups() {
  const { notifications, onRead } = useCampusNotifications();
  const { language, t } = useI18n();
  const [expanded, setExpanded] = useState<string | null>(null);
  const prefix = useId();
  const locale = languageTags[language];
  const dateLabel = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' });
  const timeLabel = new Intl.DateTimeFormat(locale, {
    timeStyle: 'short',
    timeZone: eventTimeZone,
  });

  return (
    <div>
      {groupCampusNotifications(notifications).map(({ date, entries }) => (
        <section key={date ?? 'undated'} className={styles.group}>
          <h3 className={styles.groupTitle}>
            {date ? (
              <time dateTime={date}>{dateLabel.format(new Date(date))}</time>
            ) : (
              t('Sin fecha')
            )}
          </h3>
          <ul className={styles.list}>
            {entries.map((notification, index) => {
              const detailsId = `${prefix}-${date ?? 'undated'}-${index}`;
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
                        {notification.read ? t('Leída') : t('Sin leer')}
                      </span>
                      {validDate && (
                        <time dateTime={createdAt.toISOString()}>
                          {timeLabel.format(createdAt)}
                        </time>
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
        </section>
      ))}
    </div>
  );
}

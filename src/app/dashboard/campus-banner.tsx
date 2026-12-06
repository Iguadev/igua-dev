import {
  Bell,
  Bookmark,
  CalendarDays,
  FolderGit2,
  GraduationCap,
  Settings,
  UserRound,
  Wallet,
} from 'lucide-react';
import type { ReactNode } from 'react';
import styles from './campus-banner.module.css';

const sectionIcons = {
  courses: GraduationCap,
  resources: Bookmark,
  events: CalendarDays,
  projects: FolderGit2,
  profile: UserRound,
  settings: Settings,
  notifications: Bell,
  wallet: Wallet,
};

export function CampusBanner({
  section,
  title,
  id,
  description,
  children,
}: {
  section: keyof typeof sectionIcons;
  title: string;
  id?: string;
  description?: string;
  children?: ReactNode;
}) {
  const Icon = sectionIcons[section];

  return (
    <header className={styles.banner} data-section={section}>
      <div className={styles.identity} data-compact={description ? undefined : true}>
        <span className={styles.icon}>
          <Icon size={21} strokeWidth={1.65} aria-hidden="true" />
        </span>
        <div className={styles.content}>
          <h1 id={id}>{title}</h1>
          {description && <p>{description}</p>}
        </div>
      </div>
      {children && <div className={styles.actions}>{children}</div>}
    </header>
  );
}

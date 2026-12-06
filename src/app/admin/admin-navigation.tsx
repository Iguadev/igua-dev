'use client';

import { useState, useActionState } from 'react';
import { useSelectedLayoutSegment } from 'next/navigation';
import {
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  FileText,
  FolderGit2,
  Handshake,
  LayoutDashboard,
  LogOut,
  Settings,
  SquarePlus,
  Users,
} from 'lucide-react';
import { Wordmark } from '@/components/brand';
import { useI18n } from '@/components/i18n/provider';
import Link from '@/components/localized-link';
import { signOut } from '@/features/auth/actions';
import { AdminCommandMenu } from './admin-command-menu';
import styles from './admin.module.css';

const mainLinks = [
  { segment: null, href: '/admin', title: 'Resumen', Icon: LayoutDashboard },
  { segment: 'members', href: '/admin/members', title: 'Usuarios', Icon: Users },
  { segment: 'events', href: '/admin/events', title: 'Eventos', Icon: CalendarDays },
];

const secondaryLinks = [
  { segment: 'projects', href: '/admin/projects', title: 'Proyectos', Icon: FolderGit2 },
  { segment: 'partners', href: '/admin/partners', title: 'Alianzas', Icon: Handshake },
  { segment: 'content', href: '/admin/content', title: 'Contenido', Icon: FileText },
  { segment: 'settings', href: '/admin/settings', title: 'Configuración', Icon: Settings },
];

export function AdminNavigation({
  globalStaff,
  fullAdmin,
}: {
  globalStaff: boolean;
  fullAdmin: boolean;
}) {
  const { t } = useI18n();
  const segment = useSelectedLayoutSegment();
  const [open, setOpen] = useState(false);
  const [state, logout, pending] = useActionState(signOut, {});
  const home = globalStaff ? '/admin' : '/admin/events';
  const links = mainLinks.filter((link) =>
    link.segment === 'members' ? fullAdmin : link.segment !== null || globalStaff,
  );
  const close = () => setOpen(false);
  const commands = [
    ...(globalStaff
      ? [{ href: '/admin/events/new', title: 'Crear evento', Icon: SquarePlus }]
      : []),
    ...links,
    ...(fullAdmin ? secondaryLinks : []),
    { href: '/dashboard', title: 'Mi espacio', Icon: ArrowUpRight },
  ];

  function navList(items: typeof mainLinks) {
    return (
      <ul className={styles.links}>
        {items.map(({ segment: section, href, title, Icon }) => (
          <li key={href}>
            <Link
              className={styles.navLink}
              href={href}
              aria-current={segment === section ? 'page' : undefined}
              onNavigate={close}
            >
              <Icon aria-hidden="true" size={18} strokeWidth={1.75} />
              <span>{t(title)}</span>
            </Link>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarHeader}>
        <Link href={home} className={styles.brand} onNavigate={close}>
          <Wordmark />
          <span>{t('Administración')}</span>
        </Link>
        <div className={styles.sidebarControls}>
          <AdminCommandMenu commands={commands} onNavigate={close} />
          <button
            className={styles.navToggle}
            type="button"
            aria-expanded={open}
            aria-controls="admin-navigation"
            onClick={() => setOpen(!open)}
          >
            {t('Menú')}
            <ChevronDown aria-hidden="true" size={16} />
          </button>
        </div>
      </div>
      <div id="admin-navigation" className={styles.sidebarBody} data-open={open}>
        <nav aria-label={t('Administración')} className={styles.navigation}>
          {navList(links)}
          {fullAdmin && (
            <div className={styles.secondaryNav}>
              <span>{t('Gestión del sitio')}</span>
              {navList(secondaryLinks)}
            </div>
          )}
        </nav>
        <div className={styles.sidebarFooter}>
          <Link className={styles.navLink} href="/dashboard" onNavigate={close}>
            <ArrowUpRight aria-hidden="true" size={18} strokeWidth={1.75} />
            <span>{t('Mi espacio')}</span>
          </Link>
          <form action={logout}>
            <button className={styles.navLink} type="submit" disabled={pending}>
              <LogOut aria-hidden="true" size={18} strokeWidth={1.75} />
              <span>{t(pending ? 'Un momento…' : 'Cerrar sesión')}</span>
            </button>
            {'message' in state && state.message && <span role="alert">{t(state.message)}</span>}
          </form>
        </div>
      </div>
    </aside>
  );
}

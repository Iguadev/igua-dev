'use client';

import { useState, useActionState, useEffect, useRef } from 'react';
import { useSelectedLayoutSegment } from 'next/navigation';
import {
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  CalendarClock,
  ClipboardList,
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
import { LanguageSwitch } from '@/components/i18n/language-switch';
import { useI18n } from '@/components/i18n/provider';
import Link from '@/components/localized-link';
import { signOut } from '@/features/auth/actions';
import { AdminCommandMenu } from './admin-command-menu';
import styles from './admin.module.css';

const mainLinks = [
  { segment: null, href: '/admin', title: 'Resumen', Icon: LayoutDashboard },
  { segment: 'events', href: '/admin/events', title: 'Eventos', Icon: CalendarDays },
  { segment: 'members', href: '/admin/members', title: 'Usuarios', Icon: Users },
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
  displayName,
  role,
}: {
  globalStaff: boolean;
  fullAdmin: boolean;
  displayName: string;
  role: string;
}) {
  const { t } = useI18n();
  const segment = useSelectedLayoutSegment();
  const [open, setOpen] = useState(false);
  const sidebar = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const onOutside = (event: Event) => {
      if (event.target instanceof Node && !sidebar.current?.contains(event.target)) setOpen(false);
    };
    const desktop = window.matchMedia('(min-width: 54rem)');
    const closeMenu = () => setOpen(false);
    desktop.addEventListener('change', closeMenu);
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('focusin', onOutside);
    return () => {
      desktop.removeEventListener('change', closeMenu);
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('focusin', onOutside);
    };
  }, [open]);
  const [state, logout, pending] = useActionState(signOut, {});
  const home = globalStaff ? '/admin' : '/admin/events';
  const links = mainLinks.filter((link) =>
    link.segment === 'members' ? fullAdmin : link.segment !== null || globalStaff,
  );
  const close = () => setOpen(false);
  const commands = [
    ...links,
    ...(globalStaff
      ? [{ href: '/admin/events/new', title: 'Crear evento', Icon: SquarePlus }]
      : []),
    { href: '/admin/events?status=draft', title: 'Eventos en borrador', Icon: CalendarClock },
    ...(fullAdmin
      ? [
          {
            href: '/admin/projects?estado=pending',
            title: 'Proyectos pendientes',
            Icon: ClipboardList,
          },
        ]
      : []),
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
    <aside
      ref={sidebar}
      className={styles.sidebar}
      onKeyDown={(event) => {
        if (
          open &&
          event.key === 'Escape' &&
          !event.defaultPrevented &&
          !sidebar.current?.querySelector('.language-menu[data-open="true"]')
        ) {
          close();
          toggle.current?.focus();
        }
      }}
    >
      <div className={styles.sidebarHeader}>
        <Link href={home} className={styles.brand} onNavigate={close}>
          <Wordmark />
          <span>{t('Administración')}</span>
        </Link>
        <div className={styles.sidebarControls}>
          <AdminCommandMenu commands={commands} onNavigate={close} />
          <button
            ref={toggle}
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
          <div className={styles.identity}>
            <div>
              <strong title={displayName}>{displayName}</strong>
              <span>{role}</span>
            </div>
            <LanguageSwitch />
          </div>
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

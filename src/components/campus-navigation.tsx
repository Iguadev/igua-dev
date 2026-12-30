'use client';

import {
  useActionState,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { usePathname, useSearchParams, useSelectedLayoutSegment } from 'next/navigation';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Coins,
  FolderGit2,
  Globe,
  GraduationCap,
  LayoutGrid,
  LogOut,
  PanelLeft,
  Settings,
  UserRound,
  Wallet,
  X,
} from 'lucide-react';
import { signOut } from '@/features/auth/actions';
import { campusSidebarPreferenceKey } from '@/lib/campus-sidebar';
import { formatInitialWalletBalances } from '@/lib/campus-wallet';
import { languagePath, languages, languageTags } from '@/lib/i18n/routing';
import { Symbol, Wordmark } from './brand';
import { CampusLinkStatus } from './campus-link-status';
import { CampusNotificationsPopover } from './campus-notifications-popover';
import { useI18n } from './i18n/provider';
import Link from './localized-link';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/overlays';
import { Tooltip } from './ui/tooltip';
import { useWalletVisibility } from './wallet-visibility';
import styles from './campus.module.css';

const sections = [
  {
    title: 'Aprendizaje',
    links: [
      { segment: null, href: '/dashboard', label: 'Inicio', Icon: LayoutGrid },
      { segment: 'courses', href: '/dashboard/courses', label: 'Cursos', Icon: GraduationCap },
      { segment: 'resources', href: '/dashboard/resources', label: 'Recursos', Icon: Bookmark },
    ],
  },
  {
    title: 'Comunidad',
    links: [
      { segment: 'events', href: '/dashboard/events', label: 'Eventos', Icon: CalendarDays },
      { segment: 'projects', href: '/dashboard/projects', label: 'Proyectos', Icon: FolderGit2 },
    ],
  },
] as const;
const sectionLabels = new Map<string, string>([
  ...sections.flatMap(({ links }) =>
    links.flatMap(({ segment, label }) => (segment ? [[segment, label] as const] : [])),
  ),
  ['profile', 'Mi perfil'],
  ['settings', 'Ajustes'],
  ['wallet', 'Billetera'],
  ['notifications', 'Notificaciones'],
]);
const languageNames = { es: 'Español', pt: 'Português', en: 'English' };

type NavigationProps = {
  memberName?: string | null;
  administration: ReactNode;
  courseEnrollmentCount: number;
};

function CampusBrand({
  showCompactMark = false,
  onNavigate,
}: {
  showCompactMark?: boolean;
  onNavigate?: () => void;
}) {
  const { t } = useI18n();
  return (
    <Link
      className={styles.brand}
      href="/dashboard"
      aria-label={`${t('Campus')} IGUA.DEV`}
      onNavigate={onNavigate}
    >
      <Wordmark />
      {showCompactMark && <Symbol className={styles.compactMark} />}
    </Link>
  );
}

function SidebarSections({
  collapsed = false,
  courseEnrollmentCount,
  onNavigate,
  prefetchOnIntent = false,
}: Pick<NavigationProps, 'courseEnrollmentCount'> & {
  collapsed?: boolean;
  onNavigate?: () => void;
  prefetchOnIntent?: boolean;
}) {
  const active = useSelectedLayoutSegment();
  const { language, t } = useI18n();
  const courseCount = new Intl.NumberFormat(languageTags[language]).format(courseEnrollmentCount);
  const siteLabel = t('Volver al sitio');
  const [prefetchHref, setPrefetchHref] = useState<string | null>(null);
  const prefetchTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(prefetchTimer.current), []);

  function queuePrefetch(href: string) {
    window.clearTimeout(prefetchTimer.current);
    prefetchTimer.current = window.setTimeout(() => setPrefetchHref(href), 150);
  }

  function clearPrefetchIntent() {
    window.clearTimeout(prefetchTimer.current);
    setPrefetchHref(null);
  }

  const siteLink = (
    <Link className={styles.utilityLink} href="/" onNavigate={onNavigate}>
      <Globe size={18} strokeWidth={1.75} aria-hidden="true" />
      <span className={styles.linkLabel}>{siteLabel}</span>
      <ArrowUpRight className={styles.siteArrow} size={14} aria-hidden="true" />
    </Link>
  );

  return (
    <div className={styles.sidebarScroll}>
      <nav aria-label={t('Navegación del campus')} className={styles.navigation}>
        {sections.map(({ title, links }) => (
          <div className={styles.navGroup} key={title}>
            <p className={styles.groupLabel} aria-hidden="true">
              {t(title)}
            </p>
            <ul aria-label={t(title)} role="list">
              {links.map(({ segment, href, label, Icon }) => {
                const linkLabel = t(label);
                const link = (
                  <Link
                    href={href}
                    prefetch={active === segment ? false : prefetchHref === href ? true : undefined}
                    aria-current={active === segment ? 'page' : undefined}
                    onNavigate={onNavigate}
                    className={styles.navLink}
                    onPointerEnter={
                      prefetchOnIntent && active !== segment
                        ? (event) => {
                            if (event.pointerType === 'mouse') queuePrefetch(href);
                          }
                        : undefined
                    }
                    onFocus={
                      prefetchOnIntent && active !== segment
                        ? (event) => {
                            if (event.currentTarget.matches(':focus-visible')) queuePrefetch(href);
                          }
                        : undefined
                    }
                    onPointerLeave={prefetchOnIntent ? clearPrefetchIntent : undefined}
                    onBlur={prefetchOnIntent ? clearPrefetchIntent : undefined}
                  >
                    <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                    <span className={styles.linkLabel}>{linkLabel}</span>
                    {segment === 'courses' && courseEnrollmentCount > 0 && (
                      <Badge variant="secondary" className={styles.courseCount}>
                        {courseCount}
                        <span className="sr-only">
                          {' '}
                          {courseEnrollmentCount === 1 ? t('Inscripción') : t('Inscripciones')}
                        </span>
                      </Badge>
                    )}
                    <CampusLinkStatus />
                  </Link>
                );
                return (
                  <li key={href}>
                    {collapsed ? <Tooltip label={linkLabel} side="right" render={link} /> : link}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className={styles.utilities}>
        {collapsed ? <Tooltip label={siteLabel} side="right" render={siteLink} /> : siteLink}
      </div>
    </div>
  );
}

function CampusAccount({
  memberName,
  administration,
}: Pick<NavigationProps, 'memberName' | 'administration'>) {
  const { language, t } = useI18n();
  const segment = useSelectedLayoutSegment();
  const pathname = usePathname();
  const search = useSearchParams();
  const query = search.size ? `?${search}` : '';
  const formRef = useRef<HTMLFormElement>(null);
  const [, signOutAction, signingOut] = useActionState(signOut, {});
  const { usd, iguacoins } = formatInitialWalletBalances(language);
  const { hidden: balancesHidden } = useWalletVisibility();
  const name = memberName?.trim();
  const accountLabel = t('Menú de la cuenta');
  const initials = name
    ?.split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join('')
    .toLocaleUpperCase();

  return (
    <div className={styles.account}>
      <CampusNotificationsPopover />
      <form ref={formRef} action={signOutAction} hidden />
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          className={styles.accountTrigger}
          aria-label={name ? `${accountLabel}, ${name}` : accountLabel}
          aria-busy={signingOut}
          disabled={signingOut}
          render={<Tooltip label={accountLabel} side="bottom" render={<button type="button" />} />}
        >
          <span className={styles.initials} aria-hidden="true">
            {initials || <UserRound size={16} />}
          </span>
          <span className={styles.memberName} title={name}>
            {signingOut ? t('Un momento…') : name || t('Tu cuenta')}
          </span>
          <ChevronDown size={15} className={styles.accountChevron} aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          side="bottom"
          align="end"
          sideOffset={8}
          className={styles.accountMenu}
        >
          <p className={styles.mobileAccountName}>{name || t('Tu cuenta')}</p>
          <DropdownMenuGroup>
            <DropdownMenuItem
              render={<Link href="/dashboard/profile" />}
              aria-current={segment === 'profile' ? 'page' : undefined}
            >
              <UserRound aria-hidden="true" />
              {t('Mi perfil')}
            </DropdownMenuItem>
            <DropdownMenuItem
              render={<Link href="/dashboard/settings" />}
              aria-current={segment === 'settings' ? 'page' : undefined}
            >
              <Settings aria-hidden="true" />
              {t('Ajustes')}
            </DropdownMenuItem>
            <DropdownMenuItem
              render={<Link href="/dashboard/wallet" />}
              aria-current={segment === 'wallet' ? 'page' : undefined}
              aria-label={
                balancesHidden
                  ? t('Billetera')
                  : `${t('Billetera')}. ${usd}. ${iguacoins} Iguacoins`
              }
            >
              <Wallet aria-hidden="true" />
              {t('Billetera')}
              {!balancesHidden && (
                <span className={styles.walletBalance} aria-hidden="true">
                  {usd}
                  <Coins size={13} />
                  {iguacoins}
                </span>
              )}
            </DropdownMenuItem>
            {administration}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup aria-label={t('Idioma')}>
            <div className={styles.menuLabel} aria-hidden="true">
              {t('Idioma')}
            </div>
            {languages.map((option) => {
              const href = languagePath(option, pathname) + query;
              return (
                <DropdownMenuItem
                  key={option}
                  label={languageNames[option]}
                  aria-current={option === language ? 'true' : undefined}
                  render={
                    <a
                      href={href}
                      hrefLang={languageTags[option]}
                      lang={languageTags[option]}
                      onClick={(event) => {
                        event.currentTarget.href = href + window.location.hash;
                      }}
                    />
                  }
                >
                  <span>{languageNames[option]}</span>
                  {option === language && (
                    <Check className={styles.languageCheck} aria-hidden="true" />
                  )}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled={signingOut} onClick={() => formRef.current?.requestSubmit()}>
            <LogOut aria-hidden="true" />
            {t('Cerrar sesión')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function CampusNavigation(props: NavigationProps) {
  const { t } = useI18n();
  const pathname = usePathname();
  const segment = useSelectedLayoutSegment();
  const sectionLabel = segment ? sectionLabels.get(segment) : 'Inicio';
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const shellRef = useRef<HTMLElement | null>(null);
  const toggleLabel = t(collapsed ? 'Expandir menú lateral' : 'Plegar menú lateral');

  useLayoutEffect(() => {
    const shell = document.getElementById('campus-shell');
    shellRef.current = shell;
    try {
      const saved = localStorage.getItem(campusSidebarPreferenceKey) === 'collapsed';
      shell?.toggleAttribute('data-sidebar-collapsed', saved);
      setCollapsed(saved);
    } catch {
      // The panel remains usable when browser storage is unavailable.
    }
  }, []);

  function toggleSidebar() {
    const next = !collapsed;
    shellRef.current?.toggleAttribute('data-sidebar-collapsed', next);
    setCollapsed(next);
    try {
      localStorage.setItem(campusSidebarPreferenceKey, next ? 'collapsed' : 'expanded');
    } catch {
      // Keep the current panel state for this visit.
    }
  }

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 56rem)');
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  useEffect(() => {
    if (!window.location.hash) {
      const content = document.getElementById('campus-content');
      if (content) content.scrollTop = 0;
    }
  }, [pathname]);

  return (
    <>
      <aside id="campus-sidebar" className={styles.sidebar}>
        <div className={styles.sidebarBrand}>
          <CampusBrand showCompactMark />
        </div>
        <Tooltip
          className={styles.sidebarToggle}
          label={toggleLabel}
          side="right"
          aria-controls="campus-sidebar"
          aria-expanded={!collapsed}
          onClick={toggleSidebar}
          render={<button type="button" />}
        >
          <span className={styles.sidebarToggleIcon}>
            <ArrowLeft size={14} aria-hidden="true" />
          </span>
        </Tooltip>
        <SidebarSections
          collapsed={collapsed}
          courseEnrollmentCount={props.courseEnrollmentCount}
          prefetchOnIntent
        />
      </aside>
      <header className={styles.topbar}>
        <div className={styles.topbarInner}>
          <div className={styles.mobileNavigation}>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Tooltip
                  label={t('Menú del campus')}
                  side="bottom"
                  render={<Button type="button" variant="outline" size="icon" />}
                >
                  <PanelLeft size={20} aria-hidden="true" />
                </Tooltip>
              </DialogTrigger>
              <DialogContent className={styles.drawer} aria-describedby={undefined}>
                <DialogTitle className="sr-only">{t('Menú del campus')}</DialogTitle>
                <div className={styles.drawerHeader}>
                  <CampusBrand onNavigate={() => setOpen(false)} />
                  <DialogClose asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label={t('Cerrar menú del campus')}
                    >
                      <X size={18} aria-hidden="true" />
                    </Button>
                  </DialogClose>
                </div>
                <SidebarSections
                  courseEnrollmentCount={props.courseEnrollmentCount}
                  onNavigate={() => setOpen(false)}
                />
              </DialogContent>
            </Dialog>
            <CampusBrand />
          </div>
          {sectionLabel && (
            <div className={styles.location}>
              <Link href="/dashboard">{t('Mi espacio')}</Link>
              <ChevronRight size={14} aria-hidden="true" />
              <span>{t(sectionLabel)}</span>
            </div>
          )}
          <CampusAccount memberName={props.memberName} administration={props.administration} />
        </div>
      </header>
    </>
  );
}

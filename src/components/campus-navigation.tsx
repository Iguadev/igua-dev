'use client';

import { useActionState, useEffect, useRef, useState, type ComponentProps } from 'react';
import { usePathname, useSearchParams, useSelectedLayoutSegment } from 'next/navigation';
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronsUpDown,
  Coins,
  FolderGit2,
  Globe,
  GraduationCap,
  LayoutGrid,
  LogOut,
  PanelLeft,
  Settings,
  ShieldCheck,
  UserRound,
  Wallet,
} from 'lucide-react';
import { signOut } from '@/features/auth/actions';
import { markCampusNotificationsRead, type CampusNotification } from '@/lib/campus-notifications';
import { formatInitialWalletBalances } from '@/lib/campus-wallet';
import { languagePath, languages, languageTags } from '@/lib/i18n/routing';
import { Wordmark } from './brand';
import { CampusLinkStatus } from './campus-link-status';
import { CampusNotificationsPopover } from './campus-notifications-popover';
import { useI18n } from './i18n/provider';
import Link from './localized-link';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogIconClose,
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
import styles from './campus.module.css';

const sections = [
  { segment: null, href: '/dashboard', label: 'Mi espacio', Icon: LayoutGrid },
  { segment: 'courses', href: '/dashboard/courses', label: 'Mis cursos', Icon: GraduationCap },
  { segment: 'events', href: '/dashboard/events', label: 'Mis eventos', Icon: CalendarDays },
  { segment: 'projects', href: '/dashboard/projects', label: 'Mis proyectos', Icon: FolderGit2 },
  { segment: 'profile', href: '/dashboard/profile', label: 'Mi perfil', Icon: UserRound },
] as const;
const languageNames = { es: 'Español', pt: 'Português', en: 'English' };

type NavigationProps = {
  memberName?: string | null;
  canAdminister: boolean;
  courseEnrollmentCount: number;
  initialNotifications: readonly CampusNotification[];
};

type NotificationControls = ComponentProps<typeof CampusNotificationsPopover>;

function CampusBrand({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useI18n();
  return (
    <Link
      className={styles.brand}
      href="/dashboard"
      aria-label={`${t('Campus')} IGUA.DEV`}
      onNavigate={onNavigate}
    >
      <Wordmark />
    </Link>
  );
}

function SidebarSections({
  canAdminister,
  courseEnrollmentCount,
  onNavigate,
}: Pick<NavigationProps, 'canAdminister' | 'courseEnrollmentCount'> & { onNavigate?: () => void }) {
  const active = useSelectedLayoutSegment();
  const { language, t } = useI18n();
  const courseCount = new Intl.NumberFormat(languageTags[language]).format(courseEnrollmentCount);

  return (
    <div className={styles.sidebarScroll}>
      <nav aria-label={t('Navegación del campus')} className={styles.navigation}>
        <ul>
          {sections.map(({ segment, href, label, Icon }) => (
            <li key={href}>
              <Link
                href={href}
                prefetch={active !== segment}
                aria-current={active === segment ? 'page' : undefined}
                onNavigate={onNavigate}
                className={styles.navLink}
              >
                <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>{t(label)}</span>
                {segment === 'courses' && (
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
            </li>
          ))}
        </ul>
      </nav>
      <div className={styles.utilities}>
        {canAdminister && (
          <Link className={styles.utilityLink} href="/admin" onNavigate={onNavigate}>
            <ShieldCheck size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('Administración')}</span>
          </Link>
        )}
        <Link className={styles.utilityLink} href="/" onNavigate={onNavigate}>
          <Globe size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>{t('Volver al sitio')}</span>
          <ArrowUpRight className={styles.siteArrow} size={14} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

function CampusAccount({
  memberName,
  notificationControls,
  onNavigate,
}: Pick<NavigationProps, 'memberName'> & {
  notificationControls: NotificationControls;
  onNavigate?: () => void;
}) {
  const { language, t } = useI18n();
  const segment = useSelectedLayoutSegment();
  const pathname = usePathname();
  const search = useSearchParams();
  const query = search.size ? `?${search}` : '';
  const formRef = useRef<HTMLFormElement>(null);
  const [, signOutAction, signingOut] = useActionState(signOut, {});
  const { usd, iguacoins } = formatInitialWalletBalances(language);
  const name = memberName?.trim();
  const initials = name
    ?.split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join('')
    .toLocaleUpperCase();

  return (
    <div className={styles.account}>
      <div className={styles.accountActions}>
        <Tooltip
          label={t('Billetera')}
          aria-label={`${t('Billetera')}. ${usd}. ${iguacoins} Iguacoins`}
          render={
            <Link
              className={styles.walletLink}
              href="/dashboard/wallet"
              aria-current={segment === 'wallet' ? 'page' : undefined}
              onNavigate={onNavigate}
            />
          }
        >
          <span className={styles.walletAmount} aria-hidden="true">
            <Wallet size={18} strokeWidth={1.75} className={styles.walletCurrencyIcon} />
            {usd}
          </span>
          <span className={styles.walletAmount} aria-hidden="true">
            <Coins size={18} strokeWidth={1.75} className={styles.walletCoinIcon} />
            {iguacoins}
          </span>
        </Tooltip>
        <CampusNotificationsPopover {...notificationControls} />
      </div>
      <form ref={formRef} action={signOutAction} />
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          className={styles.accountTrigger}
          aria-label={name ? `${t('Menú de la cuenta')}, ${name}` : t('Menú de la cuenta')}
          aria-busy={signingOut}
          disabled={signingOut}
        >
          <span className={styles.initials} aria-hidden="true">
            {initials || <UserRound size={16} />}
          </span>
          <span className={styles.memberName} title={name}>
            {signingOut ? t('Un momento…') : name || t('Tu cuenta')}
          </span>
          <ChevronsUpDown size={16} className={styles.accountChevron} aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="start" sideOffset={8} className={styles.accountMenu}>
          <DropdownMenuItem
            render={<Link href="/dashboard/settings" onNavigate={onNavigate} />}
            aria-current={segment === 'settings' ? 'page' : undefined}
          >
            <Settings aria-hidden="true" />
            {t('Ajustes')}
          </DropdownMenuItem>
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
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState(props.initialNotifications);
  const notificationControls: NotificationControls = {
    notifications,
    onRead: (id) => setNotifications((current) => markCampusNotificationsRead(current, id)),
    onReadAll: () => setNotifications((current) => markCampusNotificationsRead(current)),
  };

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
      <aside className={styles.sidebar}>
        <div className={styles.sidebarBrand}>
          <CampusBrand />
        </div>
        <SidebarSections
          canAdminister={props.canAdminister}
          courseEnrollmentCount={props.courseEnrollmentCount}
        />
        <CampusAccount memberName={props.memberName} notificationControls={notificationControls} />
      </aside>
      <div className={styles.mobileBar}>
        <CampusBrand />
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Tooltip
              label={t('Menú del campus')}
              side="bottom"
              render={<Button type="button" variant="outline" size="icon" />}
            >
              <PanelLeft size={21} aria-hidden="true" />
            </Tooltip>
          </DialogTrigger>
          <DialogContent className={styles.drawer} aria-describedby={undefined}>
            <DialogTitle className="sr-only">{t('Menú del campus')}</DialogTitle>
            <div className={styles.drawerHeader}>
              <CampusBrand onNavigate={() => setOpen(false)} />
              <DialogIconClose label={t('Cerrar menú del campus')} />
            </div>
            <SidebarSections
              canAdminister={props.canAdminister}
              courseEnrollmentCount={props.courseEnrollmentCount}
              onNavigate={() => setOpen(false)}
            />
            <CampusAccount
              memberName={props.memberName}
              notificationControls={notificationControls}
              onNavigate={() => setOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}

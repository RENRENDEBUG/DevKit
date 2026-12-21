import { useCallback, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Logo } from '@/components/common/Logo';
import { SearchDialog } from '@/components/common/SearchDialog';
import { useI18n } from '@/i18n';
import { Footer } from './Footer';
import { Header } from './Header';
import { MobileSidebar } from './MobileSidebar';
import { SidebarContent } from './Sidebar';

/** Application frame: fixed brand sidebar on desktop, top bar, content and footer. */
export function AppShell() {
  const { t } = useI18n();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const openMobileNav = useCallback(() => setMobileNavOpen(true), []);
  const closeMobileNav = useCallback(() => setMobileNavOpen(false), []);

  return (
    <div className="min-h-screen bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        {t('nav.skipToContent')}
      </a>

      <aside
        data-testid="desktop-sidebar"
        className="fixed inset-y-0 left-0 z-40 hidden w-[236px] flex-col border-r border-border/80 bg-sidebar lg:flex"
      >
        <div className="flex h-[72px] shrink-0 items-center px-6">
          <Logo />
        </div>
        <div className="min-h-0 flex-1">
          <SidebarContent />
        </div>
      </aside>

      <div className="flex min-h-screen flex-col lg:pl-[236px]">
        <Header onOpenMenu={openMobileNav} />
        <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
          <Outlet />
        </main>
        <Footer />
      </div>

      <MobileSidebar open={mobileNavOpen} onClose={closeMobileNav} />
      <SearchDialog />
    </div>
  );
}

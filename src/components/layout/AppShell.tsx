import { useCallback, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { SearchDialog } from '@/components/common/SearchDialog';
import { useI18n } from '@/i18n';
import { Footer } from './Footer';
import { Header } from './Header';
import { MobileSidebar } from './MobileSidebar';
import { SidebarContent } from './Sidebar';

/** Application frame: header, responsive category sidebar, content and footer. */
export function AppShell() {
  const { t } = useI18n();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const openMobileNav = useCallback(() => setMobileNavOpen(true), []);
  const closeMobileNav = useCallback(() => setMobileNavOpen(false), []);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        {t('nav.skipToContent')}
      </a>

      <Header onOpenMenu={openMobileNav} />

      <div className="mx-auto flex w-full max-w-[1600px] flex-1">
        <aside
          data-testid="desktop-sidebar"
          className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-64 shrink-0 border-r border-border lg:block"
        >
          <SidebarContent />
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
            <Outlet />
          </main>
          <Footer />
        </div>
      </div>

      <MobileSidebar open={mobileNavOpen} onClose={closeMobileNav} />
      <SearchDialog />
    </div>
  );
}

import { Github, Menu } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { SearchTrigger } from '@/components/common/SearchTrigger';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { LanguageToggle } from '@/components/common/LanguageToggle';
import { Button, buttonVariants } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { GITHUB_URL } from '@/lib/site';

interface HeaderProps {
  onOpenMenu: () => void;
}

export function Header({ onOpenMenu }: HeaderProps) {
  const { t } = useI18n();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <div className="flex h-14 items-center gap-2 px-3 sm:gap-3 sm:px-4 lg:px-6">
        <Button
          variant="ghost"
          size="icon"
          className="-ml-1.5 lg:hidden"
          onClick={onOpenMenu}
          aria-label={t('nav.openMenu')}
          data-testid="menu-button"
        >
          <Menu aria-hidden="true" className="h-5 w-5" />
        </Button>

        <Logo />

        <div className="hidden min-w-0 flex-1 justify-center px-4 sm:flex lg:px-10">
          <SearchTrigger />
        </div>

        <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
          <SearchTrigger mode="icon" />
          <ThemeToggle />
          <LanguageToggle />
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('nav.githubAria')}
            title={t('nav.githubAria')}
            className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }))}
            data-testid="github-link"
          >
            <Github aria-hidden="true" className="h-4 w-4" />
          </a>
        </div>
      </div>
    </header>
  );
}

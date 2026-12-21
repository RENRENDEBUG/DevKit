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
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background/85 backdrop-blur-xl">
      <div className="flex h-[72px] items-center gap-2 px-3 sm:gap-3 sm:px-6 lg:gap-5 lg:px-8">
        <div className="flex items-center gap-1 lg:hidden">
          <Button
            variant="ghost"
            size="icon"
            className="-ml-1"
            onClick={onOpenMenu}
            aria-label={t('nav.openMenu')}
            data-testid="menu-button"
          >
            <Menu aria-hidden="true" className="h-5 w-5" />
          </Button>
          <Logo />
        </div>

        <div className="hidden min-w-0 flex-1 sm:flex">
          <SearchTrigger />
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
          <SearchTrigger mode="icon" />
          <ThemeToggle />
          <LanguageToggle />
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('nav.githubAria')}
            title={t('nav.githubAria')}
            className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'text-muted-foreground hover:text-foreground')}
            data-testid="github-link"
          >
            <Github aria-hidden="true" className="h-5 w-5" />
          </a>
        </div>
      </div>
    </header>
  );
}

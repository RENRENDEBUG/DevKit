import { Link, NavLink } from 'react-router-dom';
import { History, Home, Info, Settings, Star } from 'lucide-react';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { getCategoryName } from '@/lib/toolText';
import { categories } from '@/tools/categories';

const itemBase =
  'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

const homeClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    itemBase,
    isActive
      ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary'
      : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
  );

const softClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    itemBase,
    isActive
      ? 'bg-accent text-accent-foreground'
      : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
  );

const iconClass = 'h-[18px] w-[18px] shrink-0';

/** Shared navigation content rendered in the desktop sidebar and mobile drawer. */
export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useI18n();

  return (
    <nav
      aria-label={t('nav.primary')}
      className="flex h-full flex-col overflow-y-auto px-4 pb-6 pt-3"
    >
      <ul className="space-y-1">
        <li>
          <NavLink to="/" end onClick={onNavigate} className={homeClass} data-testid="nav-all-tools">
            <Home aria-hidden="true" className={iconClass} />
            <span className="truncate">{t('common.home')}</span>
          </NavLink>
        </li>
        {categories.map((category) => {
          const Icon = category.icon;
          return (
            <li key={category.id}>
              <NavLink
                to={category.path}
                onClick={onNavigate}
                className={softClass}
                data-testid={`nav-category-${category.id}`}
              >
                <Icon aria-hidden="true" className={iconClass} />
                <span className="truncate">{getCategoryName(category, t)}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>

      <div className="my-4 border-t border-border/70" />

      <ul className="space-y-1">
        <li>
          <Link
            to="/#favorites"
            onClick={onNavigate}
            className={cn(itemBase, 'text-muted-foreground hover:bg-muted/60 hover:text-foreground')}
            data-testid="nav-favorites"
          >
            <Star aria-hidden="true" className={iconClass} />
            <span className="truncate">{t('nav.favorites')}</span>
          </Link>
        </li>
        <li>
          <Link
            to="/#recent"
            onClick={onNavigate}
            className={cn(itemBase, 'text-muted-foreground hover:bg-muted/60 hover:text-foreground')}
            data-testid="nav-recent"
          >
            <History aria-hidden="true" className={iconClass} />
            <span className="truncate">{t('nav.recent')}</span>
          </Link>
        </li>
      </ul>

      <div className="my-4 border-t border-border/70" />

      <ul className="space-y-1">
        <li>
          <NavLink
            to="/settings"
            onClick={onNavigate}
            className={softClass}
            data-testid="nav-settings"
          >
            <Settings aria-hidden="true" className={iconClass} />
            <span className="truncate">{t('nav.settings')}</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/about" onClick={onNavigate} className={softClass} data-testid="nav-about">
            <Info aria-hidden="true" className={iconClass} />
            <span className="truncate">{t('nav.about')}</span>
          </NavLink>
        </li>
      </ul>
    </nav>
  );
}

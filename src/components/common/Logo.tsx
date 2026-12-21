import { Link } from 'react-router-dom';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';

interface LogoProps {
  className?: string;
  onNavigate?: () => void;
}

/** Brand mark rendered as inline SVG so it has no network cost and themes cleanly. */
export function Logo({ className, onNavigate }: LogoProps) {
  const { t } = useI18n();

  return (
    <Link
      to="/"
      onClick={onNavigate}
      aria-label={t('nav.homeAria')}
      className={cn(
        'inline-flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        className,
      )}
    >
      <span className="grid h-8 w-8 place-items-center rounded-lg border border-slate-700/80 bg-[#10151e] shadow-sm">
        <svg
          viewBox="0 0 24 24"
          className="h-[18px] w-[18px]"
          fill="none"
          stroke="#58a6ff"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M8 7 3.5 12 8 17" />
          <path d="m16 7 4.5 5L16 17" />
          <path d="m13.5 5-3 14" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[17px] font-semibold tracking-tight text-foreground">DevKit</span>
        <span className="mt-1 hidden text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground sm:block">
          Developer Toolbox
        </span>
      </span>
    </Link>
  );
}

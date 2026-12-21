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
        'inline-flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        className,
      )}
    >
      <svg
        viewBox="0 0 32 32"
        className="h-7 w-7 shrink-0 drop-shadow-[0_0_10px_rgba(59,130,246,0.45)]"
        aria-hidden="true"
      >
        <path
          d="M19.6 2.4 5.8 18.1c-.5.6 0 1.5.8 1.5h7.2l-1.7 9.9c-.2.8.9 1.3 1.4.6l13.4-16.5c.4-.5 0-1.3-.7-1.3h-7.4l1.8-8.8c.2-.8-.8-1.4-1.4-.8l.4-.3Z"
          fill="#3b82f6"
        />
        <path
          d="M16.7 15h-5.3L20.7 4.3 19.2 13h5.2l-8.7 11.6 1.4-9.6h-.4Z"
          fill="#93c5fd"
          fillOpacity="0.55"
        />
      </svg>
      <span className="text-[24px] font-bold leading-none tracking-[-0.04em] text-foreground">
        DevKit
      </span>
    </Link>
  );
}

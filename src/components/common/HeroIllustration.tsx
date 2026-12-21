import { cn } from '@/lib/cn';

interface CubeProps {
  x: number;
  y: number;
  size: number;
  rotate?: number;
  opacity?: number;
}

function Cube({ x, y, size, rotate = 0, opacity = 1 }: CubeProps) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`} opacity={opacity}>
      <rect
        width={size}
        height={size}
        rx={size * 0.2}
        fill="url(#devkit-hero-cube)"
        stroke="#93c5fd"
        strokeOpacity="0.35"
      />
      <path
        d={`M ${size * 0.76} 0 L ${size} ${size * 0.24} L ${size} ${size * 0.88} L ${size * 0.76} ${size} Z`}
        fill="#1e40af"
        fillOpacity="0.4"
      />
      <rect
        x={size * 0.16}
        y={size * 0.16}
        width={size * 0.66}
        height={size * 0.66}
        rx={size * 0.12}
        fill="#ffffff"
        fillOpacity="0.07"
      />
    </g>
  );
}

/**
 * Original SVG illustration for the DevKit hero: a glowing laptop displaying
 * code brackets, floating cubes and an orbital ring. It is decorative and
 * contains no external assets.
 */
export function HeroIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 620 400"
      role="img"
      aria-label="A glowing laptop with code brackets, floating cubes and an orbital ring"
      className={cn('h-auto w-full select-none', className)}
    >
      <defs>
        <radialGradient id="devkit-hero-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.55" />
          <stop offset="65%" stopColor="#1d4ed8" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="devkit-hero-ring" x1="60" y1="210" x2="570" y2="235" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#22d3ee" />
          <stop offset="0.5" stopColor="#3b82f6" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
        <linearGradient id="devkit-hero-screen" x1="280" y1="76" x2="470" y2="230" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#0b1e45" />
          <stop offset="0.55" stopColor="#123a8c" />
          <stop offset="1" stopColor="#1d4ed8" />
        </linearGradient>
        <linearGradient id="devkit-hero-bezel" x1="240" y1="55" x2="500" y2="250" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#111c36" />
          <stop offset="1" stopColor="#0a1428" />
        </linearGradient>
        <linearGradient id="devkit-hero-base" x1="160" y1="250" x2="540" y2="300" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1e3a8a" />
          <stop offset="0.55" stopColor="#172554" />
          <stop offset="1" stopColor="#0b1428" />
        </linearGradient>
        <linearGradient id="devkit-hero-cube" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#60a5fa" />
          <stop offset="1" stopColor="#1d4ed8" />
        </linearGradient>
        <linearGradient id="devkit-hero-code" x1="350" y1="105" x2="380" y2="195" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#bfdbfe" />
          <stop offset="0.55" stopColor="#60a5fa" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
        <filter id="devkit-hero-blur" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
        <filter id="devkit-hero-soft" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      <ellipse cx="333" cy="205" rx="285" ry="180" fill="url(#devkit-hero-glow)" />

      <g transform="rotate(-17 330 205)">
        <ellipse
          cx="330"
          cy="205"
          rx="280"
          ry="76"
          fill="none"
          stroke="url(#devkit-hero-ring)"
          strokeWidth="14"
          opacity="0.28"
          filter="url(#devkit-hero-blur)"
        />
        <ellipse
          cx="330"
          cy="205"
          rx="280"
          ry="76"
          fill="none"
          stroke="url(#devkit-hero-ring)"
          strokeWidth="2.5"
          opacity="0.95"
        />
        <ellipse
          cx="330"
          cy="205"
          rx="266"
          ry="64"
          fill="none"
          stroke="url(#devkit-hero-ring)"
          strokeWidth="1"
          opacity="0.35"
        />
      </g>

      <Cube x={48} y={70} size={40} rotate={-18} opacity={0.95} />
      <Cube x={516} y={42} size={32} rotate={16} opacity={0.9} />
      <Cube x={92} y={250} size={28} rotate={18} opacity={0.85} />
      <Cube x={552} y={224} size={44} rotate={-14} opacity={0.92} />
      <Cube x={476} y={322} size={24} rotate={15} opacity={0.8} />

      <circle cx="118" cy="132" r="3" fill="#93c5fd" opacity="0.75" />
      <circle cx="560" cy="150" r="2.5" fill="#93c5fd" opacity="0.7" />
      <circle cx="492" cy="96" r="2" fill="#bfdbfe" opacity="0.8" />
      <circle cx="86" cy="314" r="2" fill="#60a5fa" opacity="0.65" />
      <path d="M152 48v10M147 53h10" stroke="#93c5fd" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />

      <g transform="rotate(-7 345 190)">
        <ellipse cx="345" cy="292" rx="210" ry="25" fill="#020617" opacity="0.55" filter="url(#devkit-hero-blur)" />

        <rect
          x="220"
          y="44"
          width="270"
          height="214"
          rx="18"
          fill="#3b82f6"
          opacity="0.35"
          filter="url(#devkit-hero-blur)"
        />
        <rect
          x="222"
          y="46"
          width="264"
          height="208"
          rx="18"
          fill="url(#devkit-hero-bezel)"
          stroke="url(#devkit-hero-ring)"
          strokeWidth="2.4"
        />
        <rect x="238" y="64" width="232" height="172" rx="9" fill="url(#devkit-hero-screen)" />
        <path d="M238 88 470 64v28L238 116Z" fill="#ffffff" fillOpacity="0.04" />

        <circle cx="266" cy="55" r="2.6" fill="#93c5fd" opacity="0.85" />
        <circle cx="276" cy="55" r="2.6" fill="#60a5fa" opacity="0.7" />
        <circle cx="286" cy="55" r="2.6" fill="#3b82f6" opacity="0.55" />

        <g
          fill="none"
          stroke="url(#devkit-hero-code)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#devkit-hero-soft)"
          opacity="0.45"
        >
          <path d="M326 118 290 150 326 182" />
          <path d="M408 118 444 150 408 182" />
          <path d="M380 108 354 192" />
        </g>
        <g
          fill="none"
          stroke="url(#devkit-hero-code)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M326 118 290 150 326 182" />
          <path d="M408 118 444 150 408 182" />
          <path d="M380 108 354 192" />
        </g>

        <path
          d="M180 250 H520 L560 282 Q566 288 558 288 H142 Q134 288 140 282 Z"
          fill="url(#devkit-hero-base)"
          stroke="#60a5fa"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        <rect x="228" y="272" width="176" height="5" rx="2.5" fill="#93c5fd" opacity="0.22" />
        <ellipse cx="350" cy="238" rx="92" ry="8" fill="#60a5fa" opacity="0.32" filter="url(#devkit-hero-soft)" />
      </g>
    </svg>
  );
}

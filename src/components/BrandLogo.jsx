import { useId } from 'react';

/**
 * PinkDo signature geometric petal-check logo & wordmark.
 */
export function BrandLogo({ size = 'md', inverted = false, showWordmark = true }) {
  const gradientId = useId();
  const dimensions = {
    sm: { box: 32, text: 'text-xl' },
    md: { box: 38, text: 'text-2xl' },
    lg: { box: 44, text: 'text-[1.75rem]' },
  }[size] || { box: 38, text: 'text-2xl' };

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={dimensions.box}
        height={dimensions.box}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0 drop-shadow-sm"
      >
        <defs>
          <linearGradient id={gradientId} x1="8" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
            {inverted ? (
              <>
                <stop offset="0%" stopColor="#FFF1F5" />
                <stop offset="100%" stopColor="#FCE7F3" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#F472B6" />
                <stop offset="55%" stopColor="#EC4899" />
                <stop offset="100%" stopColor="#9D174D" />
              </>
            )}
          </linearGradient>
        </defs>
        <path
          d="M32 4C48.5 4 60 15.5 60 32C60 48.5 48.5 60 32 60C15.5 60 4 48.5 4 32C4 18.8 11.2 8.2 22.8 5.1C25.8 4.4 28.9 4 32 4Z"
          fill={`url(#${gradientId})`}
        />
        <path
          d="M17 16.5C21 12.2 26.5 10 32.5 10C44 10 53 18.6 53.8 29.8"
          stroke={inverted ? '#EC4899' : '#FFF1F5'}
          strokeOpacity={inverted ? '0.28' : '0.35'}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M20.5 33.2L28.4 41.2L44.5 23.5"
          stroke={inverted ? '#9D174D' : '#FFF1F5'}
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {showWordmark && (
        <span
          className={`font-display font-semibold tracking-tight leading-none ${dimensions.text}`}
          style={{ color: inverted ? '#FFF1F5' : 'var(--text-dark)' }}
        >
          Pink<span style={{ color: inverted ? '#FBCFE8' : 'var(--pink-primary)' }}>Do</span>
        </span>
      )}
    </div>
  );
}

import { Heart } from 'lucide-react';

/**
 * Dedicated personal signature: "Created by Khiro with love for Ines"
 * Styled cleanly with a Lucide Heart icon in soft rose tones.
 */
export function LoveSignature({ variant = 'pill', inverted = false, className = '' }) {
  if (variant === 'subtle') {
    return (
      <p
        className={`inline-flex items-center justify-center gap-1.5 text-xs font-medium leading-relaxed ${className}`}
        style={{ color: inverted ? 'rgba(255, 241, 245, 0.92)' : 'var(--text-muted)' }}
      >
        <span>Created by Khiro with love</span>
        <Heart
          className="w-3.5 h-3.5 shrink-0"
          style={{ color: inverted ? '#FBCFE8' : 'var(--pink-primary)' }}
          fill="currentColor"
          aria-hidden="true"
        />
        <span>for Ines</span>
      </p>
    );
  }

  return (
    <div className={`flex justify-center ${className}`}>
      <p
        className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium shadow-2xs"
        style={{
          backgroundColor: 'var(--surface-card)',
          color: 'var(--rose-deep)',
          border: '1px solid var(--border-soft)',
        }}
      >
        <span>Created by</span>
        <strong className="font-semibold">Khiro</strong>
        <span>with love</span>
        <Heart
          className="w-3.5 h-3.5 shrink-0"
          style={{ color: 'var(--pink-primary)' }}
          fill="currentColor"
          aria-hidden="true"
        />
        <span>for</span>
        <strong className="font-semibold">Ines</strong>
      </p>
    </div>
  );
}

import React from 'react';

type BadgeVariant = 'neutral' | 'blue' | 'purple' | 'emerald' | 'amber' | 'red';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  pulse?: boolean;
  className?: string;
}

const VARIANT_STYLES: Record<BadgeVariant, React.CSSProperties> = {
  neutral: {
    background: 'rgba(255, 255, 255, 0.06)',
    borderColor: 'rgba(255, 255, 255, 0.12)',
    color: 'var(--text-secondary)',
  },
  blue: {
    background: 'var(--accent-blue-soft)',
    borderColor: 'rgba(10, 132, 255, 0.35)',
    color: '#66b3ff',
  },
  purple: {
    background: 'var(--accent-purple-soft)',
    borderColor: 'rgba(191, 90, 242, 0.35)',
    color: '#d88aff',
  },
  emerald: {
    background: 'var(--accent-emerald-soft)',
    borderColor: 'rgba(48, 209, 88, 0.35)',
    color: '#5ce37d',
  },
  amber: {
    background: 'var(--accent-amber-soft)',
    borderColor: 'rgba(255, 159, 10, 0.35)',
    color: '#ffba49',
  },
  red: {
    background: 'var(--accent-red-soft)',
    borderColor: 'rgba(255, 69, 58, 0.35)',
    color: '#ff7870',
  },
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  pulse = false,
  className = '',
}) => {
  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '3px 9px',
        borderRadius: 'var(--radius-pill)',
        border: '1px solid',
        fontSize: '11.5px',
        fontWeight: 500,
        letterSpacing: '0.01em',
        lineHeight: 1.35,
        whiteSpace: 'nowrap',
        ...VARIANT_STYLES[variant],
      }}
    >
      {pulse && (
        <span
          className="pulse-dot"
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            backgroundColor: 'currentColor',
          }}
        />
      )}
      {children}
    </span>
  );
};

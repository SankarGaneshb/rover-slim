import React from 'react';
import { HelpCircle, Info } from 'lucide-react';

interface HelpCalloutTriggerProps {
  featureId: string;
  onOpenHelp: (featureId: string) => void;
  variant?: 'icon' | 'badge' | 'button';
  label?: string;
  title?: string;
  size?: 'sm' | 'md';
  className?: string;
  style?: React.CSSProperties;
}

export const HelpCalloutTrigger: React.FC<HelpCalloutTriggerProps> = ({
  featureId,
  onOpenHelp,
  variant = 'icon',
  label = "What's this?",
  title = "What's this? Click for feature guide",
  size = 'sm',
  className = '',
  style = {},
}) => {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onOpenHelp(featureId);
  };

  if (variant === 'badge') {
    return (
      <button
        type="button"
        onClick={handleClick}
        title={title}
        aria-label={title}
        className={`help-trigger-badge ${className}`}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.25rem',
          padding: '0.15rem 0.45rem',
          borderRadius: '9999px',
          fontSize: '0.7rem',
          fontWeight: 600,
          background: 'rgba(14, 165, 233, 0.12)',
          color: '#38bdf8',
          border: '1px solid rgba(14, 165, 233, 0.3)',
          cursor: 'pointer',
          transition: 'all 0.15s ease',
          verticalAlign: 'middle',
          ...style,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(14, 165, 233, 0.25)';
          e.currentTarget.style.transform = 'scale(1.04)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'rgba(14, 165, 233, 0.12)';
          e.currentTarget.style.transform = 'scale(1)';
        }}
      >
        <HelpCircle size={12} color="#38bdf8" />
        <span>{label}</span>
      </button>
    );
  }

  if (variant === 'button') {
    return (
      <button
        type="button"
        onClick={handleClick}
        title={title}
        aria-label={title}
        className={`btn btn-secondary ${className}`}
        style={{
          padding: size === 'sm' ? '0.35rem 0.65rem' : '0.5rem 0.85rem',
          fontSize: size === 'sm' ? '0.75rem' : '0.85rem',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.35rem',
          borderColor: 'rgba(14, 165, 233, 0.3)',
          color: 'var(--text-muted)',
          ...style,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = '#38bdf8';
          e.currentTarget.style.borderColor = '#0ea5e9';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = 'var(--text-muted)';
          e.currentTarget.style.borderColor = 'rgba(14, 165, 233, 0.3)';
        }}
      >
        <HelpCircle size={size === 'sm' ? 14 : 16} />
        <span>{label}</span>
      </button>
    );
  }

  // Default: subtle icon button
  return (
    <button
      type="button"
      onClick={handleClick}
      title={title}
      aria-label={title}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size === 'sm' ? '20px' : '24px',
        height: size === 'sm' ? '20px' : '24px',
        borderRadius: '50%',
        background: 'rgba(14, 165, 233, 0.12)',
        border: '1px solid rgba(14, 165, 233, 0.35)',
        color: '#38bdf8',
        cursor: 'pointer',
        padding: 0,
        transition: 'all 0.15s ease',
        flexShrink: 0,
        verticalAlign: 'middle',
        ...style,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = '#0ea5e9';
        e.currentTarget.style.color = '#ffffff';
        e.currentTarget.style.transform = 'scale(1.1)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'rgba(14, 165, 233, 0.12)';
        e.currentTarget.style.color = '#38bdf8';
        e.currentTarget.style.transform = 'scale(1)';
      }}
    >
      <HelpCircle size={size === 'sm' ? 12 : 14} />
    </button>
  );
};

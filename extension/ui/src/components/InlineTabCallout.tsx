import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, Sparkles, ExternalLink, Info } from 'lucide-react';
import { FEATURE_HELP_DATA } from '../utils/featureHelpData';

interface InlineTabCalloutProps {
  featureId: string;
  onOpenModal: (featureId: string) => void;
  className?: string;
}

export const InlineTabCallout: React.FC<InlineTabCalloutProps> = ({
  featureId,
  onOpenModal,
  className = '',
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const data = FEATURE_HELP_DATA[featureId];

  if (!data) return null;

  const IconComponent = data.icon || Info;

  return (
    <div
      className={`inline-callout-card ${className}`}
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        borderLeft: '4px solid #0ea5e9',
        borderRadius: '10px',
        padding: '0.85rem 1.15rem',
        marginBottom: '1.25rem',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        transition: 'all 0.2s ease',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, minWidth: '260px' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'rgba(14, 165, 233, 0.15)',
              color: '#38bdf8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <IconComponent size={18} />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)' }}>
                {data.title}
              </span>
              <span
                className="badge badge-blue"
                style={{ fontSize: '0.65rem', padding: '0.1rem 0.45rem' }}
              >
                {data.category}
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0.15rem 0 0 0' }}>
              {data.tagline}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            type="button"
            className="btn btn-secondary"
            style={{
              padding: '0.3rem 0.65rem',
              fontSize: '0.75rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
            }}
            onClick={() => setIsExpanded(!isExpanded)}
            aria-expanded={isExpanded}
          >
            {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            <span>{isExpanded ? 'Less Info' : 'Quick Summary'}</span>
          </button>

          <button
            type="button"
            className="btn btn-primary"
            style={{
              padding: '0.3rem 0.75rem',
              fontSize: '0.75rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
            }}
            onClick={() => onOpenModal(featureId)}
          >
            <HelpCircle size={14} />
            <span>What's this?</span>
          </button>
        </div>
      </div>

      {isExpanded && (
        <div
          style={{
            marginTop: '0.85rem',
            paddingTop: '0.85rem',
            borderTop: '1px solid var(--border-color)',
            animation: 'fadeIn 0.2s ease',
          }}
        >
          <p style={{ fontSize: '0.825rem', color: 'var(--text-main)', lineHeight: 1.5, marginBottom: '0.65rem' }}>
            {data.overview}
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: '#fbbf24' }}>
            <Sparkles size={14} />
            <span><strong>Pro-Tip:</strong> {data.proTips[0]}</span>
          </div>
        </div>
      )}
    </div>
  );
};

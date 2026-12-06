import React, { useState, useEffect } from 'react';
import {
  X,
  Sparkles,
  HelpCircle,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  Info
} from 'lucide-react';
import { FEATURE_HELP_DATA, FeatureHelpItem } from '../utils/featureHelpData';

interface FeatureHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialFeatureId?: string;
  onNavigateTab?: (tabKey: any) => void;
}

export const FeatureHelpModal: React.FC<FeatureHelpModalProps> = ({
  isOpen,
  onClose,
  initialFeatureId = 'audit-and-slim',
  onNavigateTab,
}) => {
  const [currentId, setCurrentId] = useState<string>(initialFeatureId);

  useEffect(() => {
    if (initialFeatureId && FEATURE_HELP_DATA[initialFeatureId]) {
      setCurrentId(initialFeatureId);
    }
  }, [initialFeatureId]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const item: FeatureHelpItem = FEATURE_HELP_DATA[currentId] || FEATURE_HELP_DATA['audit-and-slim'];
  const IconComponent = item.icon || HelpCircle;

  const allFeatureKeys = Object.keys(FEATURE_HELP_DATA);
  const currentIndex = allFeatureKeys.indexOf(currentId);
  const prevId = currentIndex > 0 ? allFeatureKeys[currentIndex - 1] : null;
  const nextId = currentIndex < allFeatureKeys.length - 1 ? allFeatureKeys[currentIndex + 1] : null;

  const coreFeatures = ['audit-and-slim', 're-scan', 'run-goa-optimization'];
  const tabFeatures = [
    'tab-metrics',
    'tab-deps',
    'tab-diff',
    'tab-sandbox',
    'tab-roi',
    'tab-trophies',
    'tab-export',
  ];

  const getBadgeClass = (color: string) => {
    switch (color) {
      case 'green':
        return 'badge-green';
      case 'orange':
        return 'badge-orange';
      case 'purple':
        return 'badge-blue'; // or custom purple style
      case 'blue':
      default:
        return 'badge-blue';
    }
  };

  const handleTabJump = (tabKey: string) => {
    if (onNavigateTab) {
      onNavigateTab(tabKey);
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-dialog-title"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0, 0, 0, 0.72)',
        backdropFilter: 'blur(5px)',
        padding: '1rem',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="card"
        style={{
          maxWidth: '760px',
          width: '100%',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          padding: 0,
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 25px var(--accent-blue-glow)',
          border: '1px solid var(--border-color)',
          background: 'var(--bg-card)',
          color: 'var(--text-main)',
          animation: 'fadeIn 0.2s ease-out',
        }}
      >
        {/* Modal Top Header */}
        <div
          style={{
            padding: '1.15rem 1.5rem',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--bg-card-secondary)',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #0284c7, #0ea5e9)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 12px var(--accent-blue-glow)',
                flexShrink: 0,
              }}
            >
              <IconComponent size={22} />
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <h3
                  id="help-dialog-title"
                  style={{
                    fontSize: '1.2rem',
                    fontWeight: 700,
                    color: 'var(--text-main)',
                    margin: 0,
                    letterSpacing: '-0.3px',
                  }}
                >
                  {item.title}
                </h3>
                <span className={`badge ${getBadgeClass(item.badgeColor)}`}>
                  {item.category}
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0.2rem 0 0 0' }}>
                {item.tagline}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="btn btn-secondary"
            style={{
              padding: '0.35rem',
              borderRadius: '8px',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              background: 'transparent',
              border: 'none',
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Feature / Tab Quick Selector Bar */}
        <div
          className="no-scrollbar"
          style={{
            background: 'var(--bg-card)',
            borderBottom: '1px solid var(--border-color)',
            padding: '0.5rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem',
            flexWrap: 'wrap',
            overflowX: 'hidden',
          }}
        >
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: 'var(--text-dim)',
              textTransform: 'uppercase',
              marginRight: '0.35rem',
              letterSpacing: '0.5px',
            }}
          >
            Features:
          </span>
          {coreFeatures.map((fid) => {
            const feat = FEATURE_HELP_DATA[fid];
            const isSelected = currentId === fid;
            return (
              <button
                key={fid}
                onClick={() => setCurrentId(fid)}
                style={{
                  fontSize: '0.75rem',
                  padding: '0.25rem 0.65rem',
                  borderRadius: '6px',
                  border: isSelected ? '1px solid #0ea5e9' : '1px solid var(--border-color)',
                  background: isSelected ? 'rgba(14, 165, 233, 0.15)' : 'var(--bg-card-secondary)',
                  color: isSelected ? '#38bdf8' : 'var(--text-muted)',
                  fontWeight: isSelected ? 700 : 500,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  transition: 'all 0.15s ease',
                }}
              >
                {feat.title}
              </button>
            );
          })}

          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: 'var(--text-dim)',
              textTransform: 'uppercase',
              marginLeft: '0.65rem',
              marginRight: '0.35rem',
              letterSpacing: '0.5px',
            }}
          >
            Tabs:
          </span>
          {tabFeatures.map((fid, idx) => {
            const feat = FEATURE_HELP_DATA[fid];
            const isSelected = currentId === fid;
            return (
              <button
                key={fid}
                onClick={() => setCurrentId(fid)}
                style={{
                  fontSize: '0.75rem',
                  padding: '0.25rem 0.65rem',
                  borderRadius: '6px',
                  border: isSelected ? '1px solid #0ea5e9' : '1px solid var(--border-color)',
                  background: isSelected ? 'rgba(14, 165, 233, 0.15)' : 'var(--bg-card-secondary)',
                  color: isSelected ? '#38bdf8' : 'var(--text-muted)',
                  fontWeight: isSelected ? 700 : 500,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  transition: 'all 0.15s ease',
                }}
              >
                {idx + 1}. {feat.title.replace(/^Tab \d+:\s*/, '')}
              </button>
            );
          })}
        </div>

        {/* Modal Scrollable Body */}
        <div
          className="no-scrollbar"
          style={{
            padding: '1.25rem 1.5rem',
            overflowY: 'auto',
            overflowX: 'hidden',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.15rem',
          }}
        >
          {/* Section 1: Overview */}
          <div
            style={{
              background: 'rgba(14, 165, 233, 0.08)',
              border: '1px solid rgba(14, 165, 233, 0.25)',
              borderRadius: '10px',
              padding: '1.15rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <Info size={16} color="#38bdf8" />
              <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#38bdf8', margin: 0, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                What is this?
              </h4>
            </div>
            <p style={{ fontSize: '0.925rem', color: 'var(--text-main)', lineHeight: 1.6, margin: 0 }}>
              {item.overview}
            </p>
          </div>

          {/* Section 2: Under the Hood / How it Works */}
          <div>
            <h4
              style={{
                fontSize: '0.85rem',
                fontWeight: 700,
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              <span>Under the Hood: How it Works</span>
            </h4>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {item.howItWorks.map((step, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.75rem',
                    background: 'var(--bg-card-secondary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    padding: '0.85rem 1rem',
                  }}
                >
                  <div
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      background: 'rgba(14, 165, 233, 0.15)',
                      color: '#38bdf8',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      flexShrink: 0,
                      marginTop: '0.1rem',
                    }}
                  >
                    {idx + 1}
                  </div>
                  <div style={{ flex: 1 }}>
                    <h5 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-main)', margin: '0 0 0.25rem 0' }}>
                      {step.title}
                    </h5>
                    <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Developer Pro-Tips */}
          <div
            style={{
              background: 'rgba(245, 158, 11, 0.08)',
              border: '1px solid rgba(245, 158, 11, 0.3)',
              borderRadius: '10px',
              padding: '1.1rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.65rem' }}>
              <Sparkles size={16} color="#fbbf24" />
              <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fbbf24', margin: 0, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Developer Pro-Tips & Best Practices
              </h4>
            </div>

            <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {item.proTips.map((tip, idx) => (
                <li key={idx} style={{ fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: 1.5 }}>
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          {/* Section 4: Related Features Quick Jump */}
          {item.relatedIds && item.relatedIds.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', paddingTop: '0.25rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontWeight: 600 }}>
                Related Guides:
              </span>
              {item.relatedIds.map((rid) => {
                const rel = FEATURE_HELP_DATA[rid];
                if (!rel) return null;
                return (
                  <button
                    key={rid}
                    onClick={() => setCurrentId(rid)}
                    style={{
                      fontSize: '0.75rem',
                      color: '#38bdf8',
                      background: 'transparent',
                      border: '1px dashed rgba(14, 165, 233, 0.4)',
                      borderRadius: '6px',
                      padding: '0.2rem 0.5rem',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                    }}
                  >
                    <span>{rel.title}</span>
                    <ArrowRight size={12} />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div
          style={{
            padding: '1rem 1.5rem',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--bg-card-secondary)',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {prevId && (
              <button
                className="btn btn-secondary"
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                onClick={() => setCurrentId(prevId)}
              >
                <ArrowLeft size={14} /> Previous
              </button>
            )}
            {nextId && (
              <button
                className="btn btn-secondary"
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                onClick={() => setCurrentId(nextId)}
              >
                Next <ArrowRight size={14} />
              </button>
            )}
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            {item.tabIndex && (
              <button
                className="btn btn-secondary"
                style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem', borderColor: '#0ea5e9', color: '#38bdf8' }}
                onClick={() => {
                  const tabKeys = ['metrics', 'deps', 'diff', 'sandbox', 'roi', 'security', 'trophies', 'export'];
                  handleTabJump(tabKeys[item.tabIndex! - 1]);
                }}
              >
                Open Tab {item.tabIndex}
              </button>
            )}

            <button
              className="btn btn-primary"
              style={{ padding: '0.45rem 1.25rem', fontSize: '0.85rem' }}
              onClick={onClose}
            >
              <CheckCircle2 size={16} /> Got it!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

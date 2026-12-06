import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { FeatureHelpModal } from '../components/FeatureHelpModal';
import { FEATURE_HELP_DATA } from '../utils/featureHelpData';

describe('FeatureHelpModal Component', () => {
  it('does not render when isOpen is false', () => {
    const onClose = vi.fn();
    render(<FeatureHelpModal isOpen={false} onClose={onClose} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders initial feature details and handles tab switching', () => {
    const onClose = vi.fn();
    const onNavigateTab = vi.fn();

    render(
      <FeatureHelpModal
        isOpen={true}
        onClose={onClose}
        initialFeatureId="audit-and-slim"
        onNavigateTab={onNavigateTab}
      />
    );

    // Verify Audit & Slim title and overview
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Audit & Slim' })).toBeInTheDocument();
    expect(screen.getByText(/Deep AST Static Analysis & Layer Footprint Diagnostic/i)).toBeInTheDocument();
    expect(screen.getByText(/Under the Hood: How it Works/i)).toBeInTheDocument();

    // Click "Re-Scan" in selector bar
    const rescanBtns = screen.getAllByRole('button', { name: /Re-Scan Target/i });
    fireEvent.click(rescanBtns[0]);
    expect(screen.getByRole('heading', { name: 'Re-Scan Target' })).toBeInTheDocument();
    expect(screen.getByText(/Live Workspace Re-Audit & Diagnostic Refresh/i)).toBeInTheDocument();

    // Click "Run GoA Optimization"
    const goaBtns = screen.getAllByRole('button', { name: /Run GoA Optimization/i });
    fireEvent.click(goaBtns[0]);
    expect(screen.getByRole('heading', { name: 'Run GoA Optimization' })).toBeInTheDocument();

    // Click "1. Metrics & Fat Diagnoser" tab button in quick selector
    const tab1Btn = screen.getByRole('button', { name: /1\. Metrics & Fat Diagnoser/i });
    fireEvent.click(tab1Btn);
    expect(screen.getByRole('heading', { name: 'Tab 1: Metrics & Fat Diagnoser' })).toBeInTheDocument();

    // Test Tab Jump button
    const openTabBtn = screen.getByRole('button', { name: /Open Tab 1/i });
    fireEvent.click(openTabBtn);
    expect(onNavigateTab).toHaveBeenCalledWith('metrics');
    expect(onClose).toHaveBeenCalled();
  });

  it('supports ESC key to close dialog', () => {
    const onClose = vi.fn();
    render(<FeatureHelpModal isOpen={true} onClose={onClose} initialFeatureId="tab-export" />);

    expect(screen.getByRole('heading', { name: 'Tab 7: Export Hub' })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });

  it('contains help content for all 7 tabs and features', () => {
    const expectedKeys = [
      'audit-and-slim',
      're-scan',
      'run-goa-optimization',
      'tab-metrics',
      'tab-deps',
      'tab-diff',
      'tab-sandbox',
      'tab-roi',
      'tab-trophies',
      'tab-export',
    ];

    expectedKeys.forEach((key) => {
      expect(FEATURE_HELP_DATA[key]).toBeDefined();
      expect(FEATURE_HELP_DATA[key].title).toBeTruthy();
      expect(FEATURE_HELP_DATA[key].overview).toBeTruthy();
      expect(FEATURE_HELP_DATA[key].howItWorks.length).toBeGreaterThan(0);
      expect(FEATURE_HELP_DATA[key].proTips.length).toBeGreaterThan(0);
    });
  });
});

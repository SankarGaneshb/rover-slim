import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { InlineTabCallout } from '../components/InlineTabCallout';

describe('InlineTabCallout Component', () => {
  it('renders tab title, category badge, and toggles quick summary', () => {
    const onOpenModal = vi.fn();

    render(
      <InlineTabCallout featureId="tab-metrics" onOpenModal={onOpenModal} />
    );

    expect(screen.getByText('Tab 1: Metrics & Fat Diagnoser')).toBeInTheDocument();
    expect(screen.getByText('Workbench Tab 1')).toBeInTheDocument();

    // Click "Quick Summary" to expand
    const toggleBtn = screen.getByRole('button', { name: /Quick Summary/i });
    fireEvent.click(toggleBtn);

    expect(screen.getByText(/Displays an executive side-by-side comparison/i)).toBeInTheDocument();
    expect(screen.getByText(/Pro-Tip:/i)).toBeInTheDocument();

    // Click "What's this?" to open modal
    const modalBtn = screen.getByRole('button', { name: /What's this\?/i });
    fireEvent.click(modalBtn);
    expect(onOpenModal).toHaveBeenCalledWith('tab-metrics');
  });

  it('renders nothing for invalid feature id', () => {
    const onOpenModal = vi.fn();
    const { container } = render(
      <InlineTabCallout featureId="non-existent-id" onOpenModal={onOpenModal} />
    );
    expect(container.firstChild).toBeNull();
  });
});

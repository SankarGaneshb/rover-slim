import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { HelpCalloutTrigger } from '../components/HelpCalloutTrigger';

describe('HelpCalloutTrigger Component', () => {
  it('renders icon variant and calls onOpenHelp on click', () => {
    const onOpenHelp = vi.fn();

    render(
      <HelpCalloutTrigger featureId="re-scan" onOpenHelp={onOpenHelp} />
    );

    const button = screen.getByRole('button', { name: /What's this\? Click for feature guide/i });
    expect(button).toBeInTheDocument();

    fireEvent.click(button);
    expect(onOpenHelp).toHaveBeenCalledWith('re-scan');
  });

  it('renders badge variant with custom label', () => {
    const onOpenHelp = vi.fn();

    render(
      <HelpCalloutTrigger
        featureId="audit-and-slim"
        onOpenHelp={onOpenHelp}
        variant="badge"
        label="Learn more"
      />
    );

    const badgeBtn = screen.getByText('Learn more');
    expect(badgeBtn).toBeInTheDocument();

    fireEvent.click(badgeBtn);
    expect(onOpenHelp).toHaveBeenCalledWith('audit-and-slim');
  });

  it('renders button variant', () => {
    const onOpenHelp = vi.fn();

    render(
      <HelpCalloutTrigger
        featureId="run-goa-optimization"
        onOpenHelp={onOpenHelp}
        variant="button"
        label="What's this?"
      />
    );

    const button = screen.getByRole('button', { name: /What's this\?/i });
    expect(button).toBeInTheDocument();

    fireEvent.click(button);
    expect(onOpenHelp).toHaveBeenCalledWith('run-goa-optimization');
  });
});

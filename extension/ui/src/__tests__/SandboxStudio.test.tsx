import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { SandboxStudio } from '../components/SandboxStudio';

describe('SandboxStudio Component', () => {
  it('renders ephemeral sandbox terminal logs and probe runner', () => {
    const handleRollback = vi.fn();
    const handleFeedback = vi.fn();

    render(
      <SandboxStudio
        projectPath="/test/app"
        onRollback={handleRollback}
        onOpenFeedback={handleFeedback}
      />
    );

    expect(screen.getByText(/Ephemeral Sandbox Lab/i)).toBeInTheDocument();
    expect(screen.getByText(/Live Micro-Container Boot Stream/i)).toBeInTheDocument();
    expect(screen.getByText(/Live Probe Terminal/i)).toBeInTheDocument();
    expect(screen.getByText(/Rollback Snapshot/i)).toBeInTheDocument();

    const rollbackBtn = screen.getByText(/Rollback Snapshot/i);
    fireEvent.click(rollbackBtn);
    expect(handleRollback).toHaveBeenCalledTimes(1);
  });

  it('renders consolidated runtime verification pillars and re-verify action', () => {
    const handleRollback = vi.fn();
    const handleFeedback = vi.fn();
    const handleReVerify = vi.fn().mockResolvedValue(undefined);

    render(
      <SandboxStudio
        projectPath="/test/app"
        onRollback={handleRollback}
        onOpenFeedback={handleFeedback}
        verificationData={{
          overall_status: 'GREEN (PASSED)',
          startup_integrity: { command: 'python -c "import server"', status: 'PASSED' },
          probes: [{ probe: 'Health', type: 'HTTP GET', status: 'PASSED', latency_ms: 4.2 }],
          static_assets: { status: 'SKIPPED', details: 'No frontend dist path configured' },
        }}
        onReVerify={handleReVerify}
      />
    );

    expect(screen.getByText(/Startup Integrity/i)).toBeInTheDocument();
    expect(screen.getByText(/1 Probes/i)).toBeInTheDocument();
    const reVerifyBtn = screen.getByText(/Re-run Runtime Verification/i);
    fireEvent.click(reVerifyBtn);
    expect(handleReVerify).toHaveBeenCalledTimes(1);
  });
});

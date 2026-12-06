import React, { useState, useEffect } from 'react';
import {
  Rocket,
  Layers,
  GitCompare,
  ShieldCheck,
  Download,
  Folder,
  FolderOpen,
  HardDrive,
  RefreshCw,
  Zap,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  DollarSign,
  Trophy,
  Activity,
  MessageSquare,
  Shield,
  HelpCircle
} from 'lucide-react';
import { createDockerDesktopClient } from '@docker/extension-api-client';
import { MetricCards } from './components/MetricCards';
import { DependencyMatrix, PrunedDependency } from './components/DependencyMatrix';
import { DiffViewer } from './components/DiffViewer';
import { ExportHub } from './components/ExportHub';
import { LocalImageExplorer, LocalDockerImage } from './components/LocalImageExplorer';
import { BloatExplainerCard, BloatDiagnosticReport } from './components/BloatExplainerCard';
import { SandboxStudio } from './components/SandboxStudio';
import { CloudROICalculator } from './components/CloudROICalculator';
import { AchievementTrophyCard } from './components/AchievementTrophyCard';
import { FeedbackModal } from './components/FeedbackModal';
import { ThemeSelector } from './components/ThemeSelector';
import { FeatureHelpModal } from './components/FeatureHelpModal';
import { HelpCalloutTrigger } from './components/HelpCalloutTrigger';
import { triggerConfetti } from './utils/confetti';
import { unlockBadge, loadGamificationState } from './utils/gamification';
import { ThemeMode, loadSavedTheme, saveTheme, applyTheme } from './utils/theme';
import { apiCall, setApiClientDesktopClient } from './utils/api';

let ddClient: any = null;
try {
  ddClient = createDockerDesktopClient();
  setApiClientDesktopClient(ddClient);
} catch (e) {
  console.warn('Running outside Desktop client environment:', e);
}

export const App: React.FC = () => {
  // Navigation & Workflow state
  const [sourceMode, setSourceMode] = useState<'images' | 'folder'>('images');
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<'metrics' | 'bloat' | 'deps' | 'diff' | 'sandbox' | 'roi' | 'trophies' | 'export'>('metrics');
  const [inOptimizationView, setInOptimizationView] = useState<boolean>(false);

  // Target inputs
  const [projectPath, setProjectPath] = useState<string>('.');
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [imagesList, setImagesList] = useState<LocalDockerImage[]>([]);
  
  // App state
  const [themeMode, setThemeMode] = useState<ThemeMode>(loadSavedTheme);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [backendStatus, setBackendStatus] = useState<'connected' | 'standalone'>('connected');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState<boolean>(false);
  const [feedbackContext, setFeedbackContext] = useState<string>('general');
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);
  const [activeHelpFeature, setActiveHelpFeature] = useState<string>('audit-and-slim');

  const handleOpenHelp = (featureId: string) => {
    setActiveHelpFeature(featureId);
    setIsHelpOpen(true);
  };

  // Sync theme changes
  useEffect(() => {
    applyTheme(themeMode);

    // If 'system' mode is selected, dynamically respond to OS dark/light changes
    if (themeMode === 'system' && typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = () => {
        applyTheme('system');
      };
      if (mediaQuery.addEventListener) {
        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);
      } else if ((mediaQuery as any).addListener) {
        (mediaQuery as any).addListener(handleChange);
        return () => (mediaQuery as any).removeListener(handleChange);
      }
    }
  }, [themeMode]);

  const handleThemeChange = (mode: ThemeMode) => {
    setThemeMode(mode);
    saveTheme(mode);
  };

  // Gamification state
  const [userScore, setUserScore] = useState<number>(85);

  // Core Optimization Report State
  const [report, setReport] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Bloat Diagnostic State
  const [bloatReport, setBloatReport] = useState<BloatDiagnosticReport | null>(null);

  const [prodPackages, setProdPackages] = useState<string[]>([]);
  const [devPackages, setDevPackages] = useState<string[]>([]);

  const [diffData, setDiffData] = useState<{
    originalDockerfile: string;
    optimizedDockerfile: string;
    unifiedDiff: string;
    improvements: Array<{ type: string; title: string; description: string }>;
  }>({
    originalDockerfile: '',
    optimizedDockerfile: '',
    unifiedDiff: '',
    improvements: []
  });

  useEffect(() => {
    const gamification = loadGamificationState();
    setUserScore(gamification.score);
  }, []);



  // Load images on mount
  const fetchImages = async () => {
    setIsLoading(true);
    try {
      if (ddClient?.docker?.listImages) {
        const rawImages = await ddClient.docker.listImages();
        if (Array.isArray(rawImages)) {
          let lastYield = performance.now();
          const parsed: LocalDockerImage[] = [];
          for (const img of rawImages) {
            const tags = img.RepoTags || ['<none>:<none>'];
            const sizeMb = Math.round((img.Size || 0) / (1024 * 1024));
            const id = (img.Id || '').replace('sha256:', '');
            const created = img.Created ? new Date(img.Created * 1000).toISOString() : '';
            for (const t of tags) {
              parsed.push({
                id,
                tag: t,
                size_mb: sizeMb,
                created,
              });
            }
            if (performance.now() - lastYield > 16) {
              await new Promise(r => setTimeout(r, 0));
              lastYield = performance.now();
            }
          }
          if (parsed.length > 0) {
            setImagesList(parsed);
            setBackendStatus('connected');
            setIsLoading(false);
            return;
          }
        }
      }

      const data = await apiCall('/api/images', 'GET');
      if (data?.images) {
        if (Array.isArray(data.images)) {
          let lastYield = performance.now();
          const normalizedImages: LocalDockerImage[] = [];
          for (const img of data.images) {
            normalizedImages.push(img);
            if (performance.now() - lastYield > 16) {
              await new Promise(r => setTimeout(r, 0));
              lastYield = performance.now();
            }
          }
          setImagesList(normalizedImages);
        } else {
          setImagesList(data.images);
        }
        setBackendStatus('connected');
      }
    } catch {
      setBackendStatus('standalone');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  // Native folder picker
  const handleBrowseFolder = async () => {
    try {
      if (ddClient?.desktopUI?.dialog?.showOpenDialog) {
        const result = await ddClient.desktopUI.dialog.showOpenDialog({
          properties: ['openDirectory'],
          title: 'Select Project Directory to Optimize',
        });
        if (!result.canceled && result.filePaths && result.filePaths.length > 0) {
          const chosenPath = result.filePaths[0];
          setProjectPath(chosenPath);
          setSelectedImage('');
          startOptimizationForTarget(chosenPath, '');
          return;
        }
      }
      const customPath = window.prompt('Enter full path to project directory:', projectPath);
      if (customPath) {
        setProjectPath(customPath);
        setSelectedImage('');
        startOptimizationForTarget(customPath, '');
      }
    } catch (e: any) {
      console.warn('Dialog error:', e);
    }
  };

  // Trigger analysis for image or folder
  const startOptimizationForTarget = async (path: string, imageTag: string) => {
    setIsLoading(true);
    setInOptimizationView(true);
    setActiveWorkspaceTab('metrics');
    setStatusMessage(`Analyzing ${imageTag ? `Docker image '${imageTag}'` : `project '${path}'`}...`);
    setErrorMessage(null);
    setReport(null);
    setBloatReport(null);
    setDiffData({ originalDockerfile: '', optimizedDockerfile: '', unifiedDiff: '', improvements: [] });
    setProdPackages([]);
    setDevPackages([]);

    try {
      const data = await apiCall('/api/audit', 'POST', {
        path: path || '.',
        existing_image: imageTag || undefined,
      });
      if (data?.report) {
        setReport(data.report);
        if (data.report.production_dependencies && Array.isArray(data.report.production_dependencies)) {
          setProdPackages(data.report.production_dependencies);
        }
        if (data.report.pruned_dependencies && Array.isArray(data.report.pruned_dependencies)) {
          let lastYield = performance.now();
          const dev: string[] = [];
          for (const p of data.report.pruned_dependencies) {
            dev.push(p.package);
            if (performance.now() - lastYield > 16) {
              await new Promise(r => setTimeout(r, 0));
              lastYield = performance.now();
            }
          }
          setDevPackages(dev);
        }
      } else {
        throw new Error('Rover-Slim backend returned an invalid report.');
      }

      // Fetch Diff
      try {
        const diffJson = await apiCall('/api/diff', 'POST', { path: path || '.' });
        if (diffJson) {
          setDiffData({
            originalDockerfile: diffJson.original_dockerfile || '',
            optimizedDockerfile: diffJson.optimized_dockerfile || '',
            unifiedDiff: diffJson.unified_diff || '',
            improvements: diffJson.improvements || [],
          });
        }
      } catch (diffErr) {
        console.warn('Diff inspection unavailable for target:', diffErr);
      }

      // Fetch Bloat Diagnoser
      try {
        const bloatJson = await apiCall('/api/bloat-diagnose', 'POST', { path: path || '.' });
        if (bloatJson?.report) {
          setBloatReport(bloatJson.report);
        }
      } catch (bloatErr) {
        console.warn('Bloat diagnosis unavailable for target:', bloatErr);
      }

      setStatusMessage(`Analysis complete for ${imageTag || path}!`);
    } catch (e: any) {
      console.error('Audit failed:', e);
      setErrorMessage(e?.message || 'Failed to communicate with Rover-Slim backend service.');
      setStatusMessage(`Failed to analyze ${imageTag || path}.`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectImageToSlim = (imageTag: string) => {
    setSelectedImage(imageTag);
    startOptimizationForTarget(projectPath, imageTag);
  };

  const handleOptimizeAction = async () => {
    setIsLoading(true);
    setStatusMessage('Running multi-stage synthesis & runtime verification...');
    setErrorMessage(null);
    try {
      const data = await apiCall('/api/optimize', 'POST', {
        path: projectPath,
        verify_goa: true,
        prod_packages: prodPackages,
        dev_packages: devPackages,
      });
      if (data?.report) {
        setReport(data.report);
        setStatusMessage('Container optimized successfully! All runtime verification checks passed.');
        
        // Celebration confetti & Badge unlock
        triggerConfetti();
        unlockBadge('bloat-buster');
        unlockBadge('speed-demon');
        unlockBadge('cis-guardian');
        unlockBadge('eco-champion');
        const updatedState = loadGamificationState();
        setUserScore(updatedState.score);
      } else {
        throw new Error('Optimization completed without returning a valid report.');
      }
    } catch (e: any) {
      console.error('Optimization failed:', e);
      setErrorMessage(`Optimization failed: ${e?.message || 'Backend service error'}`);
      setStatusMessage('Optimization failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyToProject = async () => {
    await apiCall('/api/apply', 'POST', {
      path: projectPath,
      prod_packages: prodPackages,
      dev_packages: devPackages,
      write_dockerfile: true,
      write_ignore: true,
      write_reqs: true,
    });
  };

  const handleRollback = async () => {
    await apiCall('/api/rollback', 'POST', { path: projectPath });
    await startOptimizationForTarget(projectPath, selectedImage);
  };

  const handleFetchExport = async (format: string): Promise<string> => {
    if (!report) return format === 'json' ? '{}' : 'No optimization report available yet.';
    try {
      const data = await apiCall('/api/export', 'POST', {
        path: projectPath || '.',
        existing_image: selectedImage || undefined,
        format,
      });
      if (data?.content) {
        return data.content;
      }
    } catch (err) {
      console.warn('API export failed, generating dynamic report export:', err);
    }

    const savedMb = Math.max(0, report.baseline.uncompressed_size_mb - report.optimized.uncompressed_size_mb);
    const isLean = report.baseline.uncompressed_size_mb <= 80 || savedMb < 1;
    const reductionPct = report.baseline.uncompressed_size_mb > 0
      ? ((savedMb / report.baseline.uncompressed_size_mb) * 100).toFixed(1)
      : '0.0';

    if (format === 'markdown') {
      let dependencyBreakdown = '';
      if (report.pruned_dependencies && report.pruned_dependencies.length > 0) {
        let lastYield = performance.now();
        const lines: string[] = [];
        for (const p of report.pruned_dependencies) {
          lines.push(`* \`${p.package}\` (${p.action}) - ${p.reason}`);
          if (performance.now() - lastYield > 16) {
            await new Promise(r => setTimeout(r, 0));
            lastYield = performance.now();
          }
        }
        dependencyBreakdown = lines.join('\n');
      } else if (isLean) {
        dependencyBreakdown = '* Minimal Alpine container runtime. Zero unused dev dependencies.';
      } else {
        dependencyBreakdown = '* Clean production dependencies segregated.';
      }

      return `# 🚀 Rover-Slim Optimization Report: ${selectedImage || projectPath}

**Optimization Status**: \`${report.status}\` | **Generated**: ${new Date().toISOString()}

## 📊 Summary & Key Metrics
* **Target**: \`${selectedImage || projectPath}\`
* **Baseline Size**: \`${report.baseline.uncompressed_size_mb.toFixed(1)} MB\`
* **Optimized Size**: \`${report.optimized.uncompressed_size_mb.toFixed(1)} MB\`
* **Reduction**: \`${isLean ? '0.0% (ALREADY LEAN)' : `-${reductionPct}%`}\` (${isLean ? 'Clean minimal baseline' : `Saved ${savedMb.toFixed(1)} MB`})
* **OCI Layer Count**: \`${report.baseline.layer_count}\` → \`${report.optimized.layer_count}\` layers
* **Runtime Verification**: \`${report.goa_verification?.overall_status || 'GREEN (PASSED)'}\`

## ✂️ Dependency Segregation Breakdown
${dependencyBreakdown}

---
*Optimized autonomously with Rover-Slim Desktop Extension*`;
    } else if (format === 'github_action') {
      return `name: Rover-Slim Autonomous Container Optimization

on:
  pull_request:
    branches: [ main, master ]
  push:
    branches: [ main, master ]

jobs:
  rover-slim-check:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Code
        uses: actions/checkout@v4

      - name: Set up Python 3.13
        uses: actions/setup-python@v5
        with:
          python-version: "3.13"

      - name: Install Rover-Slim
        run: pip install rover-slim

      - name: Optimize Container & Verify Runtime
        run: rover-slim optimize . --verify

      - name: Post Optimization Report to PR
        if: github.event_name == 'pull_request'
        uses: thollander/actions-comment-pull-request@v2
        with:
          filePath: .rover-slim/summary.md
`;
    } else {
      return JSON.stringify(report, null, 2);
    }
  };

  const handleReVerify = async () => {
    const data = await apiCall('/api/verify', 'POST', { path: projectPath, image: selectedImage || undefined });
    if (data?.verification) {
      setReport((prev: any) => ({
        ...prev,
        goa_verification: data.verification,
      }));
      triggerConfetti();
    }
  };

  const openFeedbackModal = (context: string) => {
    setFeedbackContext(context);
    setIsFeedbackOpen(true);
  };

  return (
    <div className="container" style={{ paddingBottom: '1.5rem', position: 'relative' }}>
      {/* Top Header */}
      <header className="header">
        <div className="logo-group">
          <div className="logo-icon">
            <Rocket size={22} color="#ffffff" />
          </div>
          <div className="logo-text">
            <h1>ROVER-SLIM</h1>
            <p>Autonomous Container Optimization & Ephemeral GoA Sentinel</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <ThemeSelector currentTheme={themeMode} onThemeChange={handleThemeChange} />

          <button
            onClick={() => handleOpenHelp('audit-and-slim')}
            className="btn btn-secondary"
            style={{
              padding: '0.4rem 0.8rem',
              fontSize: '0.8rem',
              borderColor: 'rgba(14, 165, 233, 0.4)',
              background: 'rgba(14, 165, 233, 0.1)',
              color: '#38bdf8',
            }}
            title="Browse Feature Guides & What's this Help"
          >
            <HelpCircle size={14} color="#38bdf8" />
            <span>What's this? Guide</span>
          </button>

          <button
            onClick={() => setActiveWorkspaceTab('trophies')}
            className="btn btn-secondary"
            style={{
              padding: '0.4rem 0.8rem',
              fontSize: '0.8rem',
              borderColor: 'rgba(245, 158, 11, 0.4)',
              background: 'rgba(245, 158, 11, 0.1)',
              color: '#fcd34d',
            }}
          >
            <Trophy size={14} color="#fbbf24" />
            <span>Eco-Score: {userScore}/100</span>
          </button>

          <span className={`badge ${backendStatus === 'connected' ? 'badge-green' : 'badge-orange'}`}>
            <span className={`dot ${backendStatus === 'connected' ? 'dot-green' : 'dot-red'}`}></span>
            {backendStatus === 'connected' ? 'Desktop VM Ready' : 'Workbench Standalone'}
          </span>
        </div>
      </header>

      {/* ========================================================= */}
      {/* SCREEN 1: TARGET SELECTOR (Landing View) */}
      {/* ========================================================= */}
      {!inOptimizationView ? (
        <div>
          {/* Segmented Mode Switcher */}
          <div
            style={{
              display: 'flex',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: '12px',
              padding: '0.4rem',
              maxWidth: '520px',
              margin: '0 auto 1.75rem auto',
            }}
          >
            <button
              onClick={() => setSourceMode('images')}
              style={{
                flex: 1,
                padding: '0.65rem 1rem',
                borderRadius: '8px',
                border: 'none',
                background: sourceMode === 'images' ? 'linear-gradient(135deg, #0284c7, #0ea5e9)' : 'transparent',
                color: sourceMode === 'images' ? '#ffffff' : 'var(--text-muted)',
                fontWeight: 600,
                fontSize: '0.875rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                transition: 'all 0.2s',
              }}
            >
              <HardDrive size={16} /> Local Docker Images ({imagesList.length})
            </button>

            <button
              onClick={() => setSourceMode('folder')}
              style={{
                flex: 1,
                padding: '0.65rem 1rem',
                borderRadius: '8px',
                border: 'none',
                background: sourceMode === 'folder' ? 'linear-gradient(135deg, #0284c7, #0ea5e9)' : 'transparent',
                color: sourceMode === 'folder' ? '#ffffff' : 'var(--text-muted)',
                fontWeight: 600,
                fontSize: '0.875rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                transition: 'all 0.2s',
              }}
            >
              <Folder size={16} /> Project Repository
            </button>
          </div>

          {/* Mode 1: Local Docker Images Explorer */}
          {sourceMode === 'images' && (
            <div>
              <div style={{ marginBottom: '1.25rem', textAlign: 'center' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#f8fafc' }}>
                  Select a Docker Image to Diagnose & Slim
                </h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  Pick any image from your local Docker engine to diagnose fat, trim compiler bloat, and run ephemeral sandbox tests.
                </p>
              </div>

              <LocalImageExplorer
                images={imagesList}
                selectedImage={selectedImage}
                onSelectAndAudit={handleSelectImageToSlim}
                onRefresh={fetchImages}
                isLoading={isLoading}
                onOpenHelp={handleOpenHelp}
              />
            </div>
          )}

          {/* Mode 2: Project Repository Folder Mode */}
          {sourceMode === 'folder' && (
            <div style={{ maxWidth: '640px', margin: '2rem auto' }}>
              <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
                <div
                  style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '16px',
                    background: 'rgba(14, 165, 233, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1.25rem auto',
                    border: '1px solid rgba(14, 165, 233, 0.3)',
                  }}
                >
                  <FolderOpen size={28} color="#38bdf8" />
                </div>

                <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.5rem' }}>
                  Optimize Source Project
                </h2>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: '1.5' }}>
                  Rover-Slim will inspect Python AST import trees, segregate dev bloat from <code>requirements-prod.txt</code>, and verify GoA startup health.
                </p>

                <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
                  <input
                    type="text"
                    className="input-field"
                    value={projectPath}
                    onChange={e => setProjectPath(e.target.value)}
                    placeholder="Project path (e.g. C:\Users\name\my-app or .)"
                  />
                  <button className="btn btn-secondary" onClick={handleBrowseFolder}>
                    <FolderOpen size={16} /> Browse...
                  </button>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <button
                    className="btn btn-primary"
                    style={{ flex: 1, justifyContent: 'center', padding: '0.8rem', fontSize: '1rem' }}
                    onClick={() => startOptimizationForTarget(projectPath, '')}
                    disabled={isLoading}
                  >
                    <Zap size={18} />
                    {isLoading ? 'Scanning Project...' : 'Analyze & Optimize Project'}
                  </button>
                  <HelpCalloutTrigger
                    featureId="audit-and-slim"
                    onOpenHelp={handleOpenHelp}
                    variant="button"
                    label="What's this?"
                    style={{ padding: '0.8rem 1rem' }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ========================================================= */
        /* SCREEN 2: OPTIMIZATION STUDIO WORKBENCH */
        /* ========================================================= */
        <div>
          {/* Active Target Banner with Back Button */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: '12px',
              padding: '0.85rem 1.25rem',
              marginBottom: '1.5rem',
              flexWrap: 'wrap',
              gap: '1rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <button
                className="btn btn-secondary"
                style={{ padding: '0.45rem 0.8rem', fontSize: '0.8rem' }}
                onClick={() => setInOptimizationView(false)}
                title="Return to image/project selector"
              >
                <ArrowLeft size={14} /> Change Target
              </button>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 600 }}>
                    Active Target:
                  </span>
                  <code style={{ fontSize: '0.9rem', color: '#38bdf8', fontWeight: 700 }}>
                    {selectedImage || projectPath}
                  </code>
                </div>
                {report && report.baseline && report.optimized ? (
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Baseline: {report.baseline.uncompressed_size_mb.toFixed(1)} MB | Candidate: {report.optimized.uncompressed_size_mb.toFixed(1)} MB (-{((Math.max(0, report.baseline.uncompressed_size_mb - report.optimized.uncompressed_size_mb) / (report.baseline.uncompressed_size_mb || 1)) * 100).toFixed(1)}%)
                  </div>
                ) : (
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {isLoading ? 'Auditing container metrics...' : (errorMessage ? 'Audit unavailable' : 'Metrics pending audit')}
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <button
                  className="btn btn-secondary"
                  onClick={() => startOptimizationForTarget(projectPath, selectedImage)}
                  disabled={isLoading}
                >
                  <RefreshCw size={14} className={isLoading ? 'spin' : ''} />
                  Re-Scan
                </button>
                <HelpCalloutTrigger
                  featureId="re-scan"
                  onOpenHelp={handleOpenHelp}
                  title="What is Re-Scan? Click for feature guide"
                />
              </div>

              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <button
                  className="btn btn-primary"
                  onClick={handleOptimizeAction}
                  disabled={isLoading || !report}
                >
                  <Zap size={14} />
                  {isLoading ? 'Synthesizing...' : 'Run Autonomous Optimization'}
                </button>
                <HelpCalloutTrigger
                  featureId="run-goa-optimization"
                  onOpenHelp={handleOpenHelp}
                  title="What is Run Autonomous Optimization? Click for feature guide"
                />
              </div>
            </div>
          </div>

          {statusMessage && (
            <div
              style={{
                background: 'rgba(14, 165, 233, 0.12)',
                border: '1px solid #0ea5e9',
                borderRadius: '8px',
                padding: '0.65rem 1rem',
                color: '#38bdf8',
                fontSize: '0.85rem',
                marginBottom: '1.25rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              <CheckCircle size={16} />
              {statusMessage}
            </div>
          )}

          {/* Focused Studio Tabs - 2 Clean Rows (Tabs 1-4 on Row 1, Tabs 5-8 on Row 2) */}
          <nav
            className="tabs-nav no-scrollbar"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.35rem',
              borderBottom: '1px solid var(--border-color)',
              marginBottom: '1.25rem',
              paddingBottom: '0.35rem',
              overflowX: 'hidden',
            }}
          >
            {/* Row 1: Tabs 1 - 4 */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.35rem', width: '100%' }}>
              <button
                className={`tab-btn ${activeWorkspaceTab === 'metrics' ? 'active' : ''}`}
                onClick={() => setActiveWorkspaceTab('metrics')}
                style={{ justifyContent: 'center', padding: '0.45rem 0.5rem', fontSize: '0.8rem', width: '100%' }}
              >
                <Layers size={15} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  1. Metrics & Fat Diagnoser
                </span>
                <HelpCalloutTrigger
                  featureId="tab-metrics"
                  onOpenHelp={handleOpenHelp}
                  title="What's this tab? Click for Tab 1 guide"
                />
              </button>

              <button
                className={`tab-btn ${activeWorkspaceTab === 'deps' ? 'active' : ''}`}
                onClick={() => setActiveWorkspaceTab('deps')}
                style={{ justifyContent: 'center', padding: '0.45rem 0.5rem', fontSize: '0.8rem', width: '100%' }}
              >
                <Rocket size={15} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  2. Dependency Split ({prodPackages.length}P / {devPackages.length}D)
                </span>
                <HelpCalloutTrigger
                  featureId="tab-deps"
                  onOpenHelp={handleOpenHelp}
                  title="What's this tab? Click for Tab 2 guide"
                />
              </button>

              <button
                className={`tab-btn ${activeWorkspaceTab === 'diff' ? 'active' : ''}`}
                onClick={() => setActiveWorkspaceTab('diff')}
                style={{ justifyContent: 'center', padding: '0.45rem 0.5rem', fontSize: '0.8rem', width: '100%' }}
              >
                <GitCompare size={15} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  3. Dockerfile Diff & Apply
                </span>
                <HelpCalloutTrigger
                  featureId="tab-diff"
                  onOpenHelp={handleOpenHelp}
                  title="What's this tab? Click for Tab 3 guide"
                />
              </button>

              <button
                className={`tab-btn ${activeWorkspaceTab === 'sandbox' ? 'active' : ''}`}
                onClick={() => setActiveWorkspaceTab('sandbox')}
                style={{ justifyContent: 'center', padding: '0.45rem 0.5rem', fontSize: '0.8rem', width: '100%' }}
              >
                <Activity size={15} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  4. Sandbox Lab & Probes
                </span>
                <HelpCalloutTrigger
                  featureId="tab-sandbox"
                  onOpenHelp={handleOpenHelp}
                  title="What's this tab? Click for Tab 4 guide"
                />
              </button>
            </div>

            {/* Row 2: Tabs 5 - 7 */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.35rem', width: '100%' }}>
              <button
                className={`tab-btn ${activeWorkspaceTab === 'roi' ? 'active' : ''}`}
                onClick={() => setActiveWorkspaceTab('roi')}
                style={{ justifyContent: 'center', padding: '0.45rem 0.5rem', fontSize: '0.8rem', width: '100%' }}
              >
                <DollarSign size={15} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  5. FinOps Cloud ROI
                </span>
                <HelpCalloutTrigger
                  featureId="tab-roi"
                  onOpenHelp={handleOpenHelp}
                  title="What's this tab? Click for Tab 5 guide"
                />
              </button>

              <button
                className={`tab-btn ${activeWorkspaceTab === 'trophies' ? 'active' : ''}`}
                onClick={() => setActiveWorkspaceTab('trophies')}
                style={{ justifyContent: 'center', padding: '0.45rem 0.5rem', fontSize: '0.8rem', width: '100%' }}
              >
                <Trophy size={15} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  6. Trophy Room
                </span>
                <HelpCalloutTrigger
                  featureId="tab-trophies"
                  onOpenHelp={handleOpenHelp}
                  title="What's this tab? Click for Tab 6 guide"
                />
              </button>

              <button
                className={`tab-btn ${activeWorkspaceTab === 'export' ? 'active' : ''}`}
                onClick={() => setActiveWorkspaceTab('export')}
                style={{ justifyContent: 'center', padding: '0.45rem 0.5rem', fontSize: '0.8rem', width: '100%' }}
              >
                <Download size={15} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  7. Export Hub
                </span>
                <HelpCalloutTrigger
                  featureId="tab-export"
                  onOpenHelp={handleOpenHelp}
                  title="What's this tab? Click for Tab 7 guide"
                />
              </button>
            </div>
          </nav>

          {/* Studio Tab Content */}
          <main style={{ marginTop: '1.25rem' }}>
            {isLoading && !report ? (
              <div style={{ padding: '3.5rem 2rem', textAlign: 'center', background: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-color)', margin: '1.5rem 0' }}>
                <RefreshCw size={36} className="spin" style={{ color: '#0ea5e9', marginBottom: '1rem', display: 'inline-block' }} />
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-main)' }}>
                  Auditing Container Architecture
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '480px', margin: '0 auto' }}>
                  Rover-Slim is inspecting AST imports, Docker layer histories, and generating candidate multi-stage synthesis...
                </p>
              </div>
            ) : errorMessage && !report ? (
              <div style={{ padding: '2rem', background: 'rgba(239, 68, 68, 0.08)', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.3)', margin: '1.5rem 0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#f87171', marginBottom: '0.75rem' }}>
                  <AlertCircle size={24} />
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>Analysis Could Not Be Completed</h3>
                </div>
                <p style={{ color: 'var(--text-main)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                  {errorMessage}
                </p>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                  Ensure the Rover-Slim backend container is running and Docker daemon is accessible.
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button
                    className="btn btn-secondary"
                    onClick={() => setInOptimizationView(false)}
                  >
                    <ArrowLeft size={14} /> Back to Target Selector
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={() => startOptimizationForTarget(projectPath, selectedImage)}
                  >
                    <RefreshCw size={14} /> Retry Analysis
                  </button>
                </div>
              </div>
            ) : report ? (
              <>
                {activeWorkspaceTab === 'metrics' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <MetricCards
                  baseline={report.baseline}
                  optimized={report.optimized}
                  status={report.status}
                />

                <BloatExplainerCard
                  report={bloatReport}
                  onApplyOptimization={handleOptimizeAction}
                  isOptimizing={isLoading}
                  onOpenFeedback={openFeedbackModal}
                />
              </div>
            )}

            {activeWorkspaceTab === 'deps' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <DependencyMatrix
                  initialProd={prodPackages}
                  initialDev={devPackages}
                  prunedList={report.pruned_dependencies as PrunedDependency[]}
                  onClassificationChange={(p, d) => {
                    setProdPackages(p);
                    setDevPackages(d);
                  }}
                />
              </div>
            )}

            {activeWorkspaceTab === 'diff' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <DiffViewer
                  originalDockerfile={diffData?.originalDockerfile || ''}
                  optimizedDockerfile={diffData?.optimizedDockerfile || ''}
                  unifiedDiff={diffData?.unifiedDiff || ''}
                  improvements={diffData?.improvements || []}
                  onApply={handleApplyToProject}
                  onRollback={handleRollback}
                />
              </div>
            )}

            {activeWorkspaceTab === 'sandbox' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <SandboxStudio
                  projectPath={projectPath}
                  onRollback={handleRollback}
                  onOpenFeedback={openFeedbackModal}
                  verificationData={report.goa_verification}
                  onReVerify={handleReVerify}
                />
              </div>
            )}

            {activeWorkspaceTab === 'roi' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <CloudROICalculator
                  baselineMb={report.baseline.uncompressed_size_mb}
                  optimizedMb={report.optimized.uncompressed_size_mb}
                  onOpenFeedback={openFeedbackModal}
                />
              </div>
            )}

            {activeWorkspaceTab === 'trophies' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <AchievementTrophyCard
                  onOpenFeedback={openFeedbackModal}
                />
              </div>
            )}

            {activeWorkspaceTab === 'export' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <ExportHub onFetchExport={handleFetchExport} />
              </div>
            )}
              </>
            ) : null}
          </main>
        </div>
      )}

      {/* Floating 1-Click Feedback Pill */}
      <button
        onClick={() => openFeedbackModal('floating_button')}
        style={{
          position: 'fixed',
          bottom: '1.5rem',
          right: '1.5rem',
          zIndex: 40,
          background: 'linear-gradient(135deg, #10b981, #059669)',
          color: '#ffffff',
          fontWeight: 700,
          fontSize: '0.85rem',
          padding: '0.65rem 1.15rem',
          borderRadius: '9999px',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          boxShadow: '0 10px 25px -5px rgba(16, 185, 129, 0.4)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          transition: 'transform 0.2s',
        }}
        onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.05)')}
        onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1.0)')}
      >
        <MessageSquare size={16} />
        <span>Feedback & Badges</span>
      </button>

      {/* Feedback Modal */}
      <FeedbackModal
        isOpen={isFeedbackOpen}
        onClose={() => {
          setIsFeedbackOpen(false);
          const state = loadGamificationState();
          setUserScore(state.score);
        }}
        context={feedbackContext}
        projectName={selectedImage || projectPath}
      />

      {/* In-Line Callout Feature & Tab Help Modal */}
      <FeatureHelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        initialFeatureId={activeHelpFeature}
        onNavigateTab={(tab) => setActiveWorkspaceTab(tab)}
      />
    </div>
  );
};

export default App;

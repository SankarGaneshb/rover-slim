import React from 'react';
import {
  Zap,
  RefreshCw,
  Layers,
  Rocket,
  GitCompare,
  Activity,
  DollarSign,
  ShieldCheck,
  Trophy,
  Download,
  FolderOpen,
  CheckCircle2,
  Cpu,
  Sparkles,
  Shield
} from 'lucide-react';

export interface FeatureHelpItem {
  id: string;
  title: string;
  category: string;
  badgeColor: 'blue' | 'green' | 'orange' | 'purple';
  icon: React.ElementType;
  tagline: string;
  overview: string;
  howItWorks: Array<{
    title: string;
    description: string;
  }>;
  proTips: string[];
  tabIndex?: number;
  relatedIds?: string[];
}

export const FEATURE_HELP_DATA: Record<string, FeatureHelpItem> = {
  'audit-and-slim': {
    id: 'audit-and-slim',
    title: 'Audit & Slim',
    category: 'Core Action',
    badgeColor: 'blue',
    icon: Zap,
    tagline: 'Deep AST Static Analysis & Layer Footprint Diagnostic',
    overview:
      'Audit & Slim inspects your target Docker image or local project repository to measure baseline layer sizes, diagnose build context bloat, detect compiler cache leftovers, and analyze Python AST import graphs.',
    howItWorks: [
      {
        title: 'Layer Footprint & Cache Inspection',
        description:
          'Queries the Docker daemon or image tarball to map out every OCI layer, uncompressed file size, and identify duplicate files or lingering package caches (such as /var/cache/apt, pip caches, or node_modules).',
      },
      {
        title: 'Python AST Codebase Parsing',
        description:
          'Recursively walks your project source code to build an Abstract Syntax Tree (AST), identifying all third-party modules genuinely imported by runtime code.',
      },
      {
        title: 'Development Bloat Segregation',
        description:
          'Cross-references imports against requirements manifests to segregate non-production tools (pytest, mypy, black, ipython) into a dev classification.',
      },
      {
        title: 'Candidate Multi-Stage Synthesis',
        description:
          'Pre-computes an optimized multi-stage build candidate and projects storage and network savings before altering any local files.',
      },
    ],
    proTips: [
      'Click "Audit & Slim" on any high-bloat local image (red/orange badges) to preview instant 60–80% size reduction.',
      'Works seamlessly with both local Docker image tags and uncontainerized source repository folders.',
      'Audit results feed directly into Tab 1 (Metrics) and Tab 2 (Dependency Split) for interactive tuning.',
    ],
    relatedIds: ['re-scan', 'run-goa-optimization', 'tab-metrics', 'tab-deps'],
  },

  're-scan': {
    id: 're-scan',
    title: 'Re-Scan Target',
    category: 'Core Action',
    badgeColor: 'orange',
    icon: RefreshCw,
    tagline: 'Live Workspace Re-Audit & Diagnostic Refresh',
    overview:
      'Re-Scan invalidates cached diagnostics and executes a live re-audit of the active project repository or Docker image against the Rover-Slim backend.',
    howItWorks: [
      {
        title: 'Live Workspace Invalidation',
        description:
          'Forces Rover-Slim to re-inspect disk for newly added files, modified imports, or updated requirements manifests.',
      },
      {
        title: 'Docker Daemon Synchronization',
        description:
          'Queries the local Docker engine to ensure latest layer metadata and image IDs match current daemon state.',
      },
      {
        title: 'Diagnostic Recalibration',
        description:
          'Recalculates baseline footprint, wasted space percentages, and CIS benchmark scores to reflect recent changes.',
      },
    ],
    proTips: [
      'Click Re-Scan after editing your Dockerfile or source files in an external editor.',
      'Use Re-Scan after performing a Rollback to verify your workspace returned to its baseline state.',
    ],
    relatedIds: ['audit-and-slim', 'run-goa-optimization', 'tab-diff'],
  },

  'run-goa-optimization': {
    id: 'run-goa-optimization',
    title: 'Run GoA Optimization',
    category: 'Core Action',
    badgeColor: 'green',
    icon: Zap,
    tagline: 'Multi-Stage Synthesis & Ephemeral GoA Sentinel Verification',
    overview:
      'Executes Rover-Slim’s autonomous optimization engine to synthesize a hardened multi-stage Dockerfile, eliminate compiler bloat, and verify startup integrity using ephemeral GoA Sentinel probes.',
    howItWorks: [
      {
        title: 'Multi-Stage Build Pipeline',
        description:
          'Constructs a temporary build stage containing compilers, gcc, git, and dev headers, while preserving only production wheel artifacts in a minimal runtime image.',
      },
      {
        title: 'Non-Root & CIS Hardening',
        description:
          'Enforces least-privilege security by creating an unprivileged user (appuser:10001), setting strict permissions, and purging shells where possible.',
      },
      {
        title: 'Ephemeral GoA Sentinel Sandbox',
        description:
          'Spins up a disposable test container in an isolated sandbox, executing HTTP 200 health checks, TCP port validations, and CLI exit code checks to guarantee zero regressions.',
      },
      {
        title: 'Gamified Eco-Score XP',
        description:
          'Calculates final efficiency deltas, awards Eco-Score XP (+15 to +25), and unlocks achievement trophies in your Trophy Room.',
      },
    ],
    proTips: [
      'Fine-tune your package split in Tab 2 (Dependency Split) before clicking Run GoA Optimization.',
      'Check the live probe logs in Tab 4 (Sandbox Lab) to inspect startup latencies and response payloads.',
    ],
    relatedIds: ['tab-metrics', 'tab-deps', 'tab-diff', 'tab-sandbox', 'tab-trophies'],
  },

  'tab-metrics': {
    id: 'tab-metrics',
    title: 'Tab 1: Metrics & Fat Diagnoser',
    category: 'Workbench Tab 1',
    badgeColor: 'blue',
    icon: Layers,
    tagline: 'Baseline vs. Candidate Footprint & Bloat Hotspots',
    overview:
      'Displays an executive side-by-side comparison of baseline vs. candidate container sizes, layer counts, and compression metrics, alongside the Bloat Diagnoser for pinpointing fat hotspots.',
    howItWorks: [
      {
        title: 'Size Posture & Transfer Calculations',
        description:
          'Computes exact uncompressed storage savings, registry push/pull transfer efficiency, and build context transfer reductions.',
      },
      {
        title: 'Duplicate Layer Waste Detection',
        description:
          'Analyzes OCI layer stacks to detect files modified or deleted in subsequent layers without reclaiming image bytes.',
      },
      {
        title: 'Bloat Explainer & 1-Click Fixes',
        description:
          'Highlights compiler artifacts, package manager caches, and unpruned libraries, offering automated remediation with one click.',
      },
    ],
    proTips: [
      'Notice the Layer Count delta: fewer layers speed up Docker layer hashing and Kubernetes container scheduling.',
      'If an image is already minimal (e.g. Alpine base under 80MB), the card displays "LEAN" status and focuses on security.',
    ],
    tabIndex: 1,
    relatedIds: ['tab-deps', 'tab-diff', 'run-goa-optimization'],
  },

  'tab-deps': {
    id: 'tab-deps',
    title: 'Tab 2: Dependency Split (Prod / Dev)',
    category: 'Workbench Tab 2',
    badgeColor: 'purple',
    icon: Rocket,
    tagline: 'AST-Driven Production vs. Development Segregation',
    overview:
      'Visual interactive matrix that segregates packages strictly required at production runtime from non-production development, test, and linting tools.',
    howItWorks: [
      {
        title: 'AST Static Import Analysis',
        description:
          'Inspects all python/javascript import statements to confirm which libraries are actively invoked by application logic.',
      },
      {
        title: 'Automatic Pruning Recommendations',
        description:
          'Flags test runners (pytest), linters (flake8, mypy), and debuggers (pdb, ipython) for exclusion from the final container runtime.',
      },
      {
        title: 'Interactive Reclassification',
        description:
          'Allows developers to click any package badge or toggle to switch its category between Prod and Dev with real-time size impact calculations.',
      },
    ],
    proTips: [
      'Pruning heavy test frameworks often removes over 150MB of transitive dependencies and C-extensions.',
      'If your application dynamically imports plugins at runtime, ensure those packages remain classified under Production.',
    ],
    tabIndex: 2,
    relatedIds: ['tab-metrics', 'tab-diff', 'run-goa-optimization'],
  },

  'tab-diff': {
    id: 'tab-diff',
    title: 'Tab 3: Dockerfile Diff & Apply',
    category: 'Workbench Tab 3',
    badgeColor: 'blue',
    icon: GitCompare,
    tagline: 'Unified Multi-Stage Dockerfile Diff & Safe Application',
    overview:
      'Provides a side-by-side unified code diff comparing your original Dockerfile against Rover-Slim’s candidate multi-stage Dockerfile, with atomic apply and rollback protections.',
    howItWorks: [
      {
        title: 'Side-by-Side Unified Diff',
        description:
          'Highlights new multi-stage builder stages, cached layer ordering, non-root user creation, and removed package cache commands.',
      },
      {
        title: 'Structural Improvement Badges',
        description:
          'Annotates specific optimizations such as "Non-Root User 10001", "Multi-Stage Caching", and "Layer Chaining (&&)".',
      },
      {
        title: 'Atomic Apply & Backup Snapshot',
        description:
          'Automatically creates a backup timestamp of existing files before writing the new Dockerfile, requirements-prod.txt, and .dockerignore.',
      },
      {
        title: 'Instant 1-Click Rollback',
        description:
          'Restores previous files cleanly with zero state corruption if you ever want to revert.',
      },
    ],
    proTips: [
      'Click "Apply to Project" only after verifying the candidate passes tests in Tab 4 (Sandbox Lab).',
      'The generated .dockerignore prevents accidental upload of .git, tests, and temporary caches into build context.',
    ],
    tabIndex: 3,
    relatedIds: ['tab-sandbox', 'tab-deps', 'run-goa-optimization'],
  },

  'tab-sandbox': {
    id: 'tab-sandbox',
    title: 'Tab 4: Sandbox Lab & Probes',
    category: 'Workbench Tab 4',
    badgeColor: 'green',
    icon: Activity,
    tagline: 'Ephemeral Health Probes & Runtime Verification',
    overview:
      'An isolated container testing ground that builds and boots your candidate container in an ephemeral sandbox to verify functionality without risking production.',
    howItWorks: [
      {
        title: 'Ephemeral Container Lifecycle',
        description:
          'Builds a candidate image and boots an isolated sandbox container with dedicated port bindings and constrained resource limits.',
      },
      {
        title: 'GoA Sentinel Health Probes',
        description:
          'Dispatches automated HTTP GET probes, TCP socket connectivity tests, and CLI entrypoint checks to ensure application responsiveness.',
      },
      {
        title: 'Live Container Output Stream',
        description:
          'Captures and displays stdout/stderr logs directly from the test container to diagnose missing dynamic libraries or startup panics.',
      },
      {
        title: 'Automated Teardown',
        description:
          'Gracefully stops and purges temporary test containers and dangling builder stages after probe completion.',
      },
    ],
    proTips: [
      'Click "Re-run Runtime Verification" to re-test the sandbox after tweaking network or runtime parameters.',
      'If an endpoint fails, check the Startup Integrity and Probe results to see if a critical runtime package was accidentally pruned.',
    ],
    tabIndex: 4,
    relatedIds: ['tab-diff', 'run-goa-optimization'],
  },

  'tab-roi': {
    id: 'tab-roi',
    title: 'Tab 5: FinOps Cloud ROI',
    category: 'Workbench Tab 5',
    badgeColor: 'orange',
    icon: DollarSign,
    tagline: 'FinOps Infrastructure Savings & ESG Carbon Calculator',
    overview:
      'Translates container megabytes saved into annual egress bandwidth savings, storage cost reductions across AWS ECR, GCP Artifact Registry, and Azure ACR, and avoided ESG carbon emissions.',
    howItWorks: [
      {
        title: 'Cloud Registry & Egress Math',
        description:
          'Calculates monthly and annual cost savings across major hyperscalers based on image pull volume, cluster size, and deployment frequency.',
      },
      {
        title: 'CI/CD Pipeline Speedup',
        description:
          'Estimates developer hours saved from faster docker build, push, and pull times in GitHub Actions or GitLab CI runners.',
      },
      {
        title: 'ESG Green Computing Impact',
        description:
          'Translates avoided gigabytes into server electricity (kWh) saved and metric kilograms of avoided CO2 emissions.',
      },
    ],
    proTips: [
      'Adjust deployment scale sliders (nodes, pulls/day) to see customized annual financial savings for your organization.',
      'Export ROI calculations to share tangible cost-saving metrics with engineering leadership and FinOps teams.',
    ],
    tabIndex: 5,
    relatedIds: ['tab-metrics', 'tab-export'],
  },

  'tab-trophies': {
    id: 'tab-trophies',
    title: 'Tab 6: Trophy Room',
    category: 'Workbench Tab 6',
    badgeColor: 'orange',
    icon: Trophy,
    tagline: 'Developer Gamification, Eco-Score & Achievement Badges',
    overview:
      'Gamified developer achievement center tracking your Rover Eco-Score (0–100), unlocked badges, and optimization streaks.',
    howItWorks: [
      {
        title: 'Rover Eco-Score Calculation',
        description:
          'Dynamic score reflecting your image slimming ratio, layer efficiency, and runtime verification pass rate.',
      },
      {
        title: 'Achievement Badges',
        description:
          'Unlock trophies like "Bloat Buster" (saved >500MB), "Speed Demon" (cut layers in half), "CIS Guardian" (non-root hardening), and "Eco Champion" (carbon savings milestone).',
      },
      {
        title: 'Persistent Desktop Progress',
        description:
          'Stores your badges and scores across sessions so your engineering team can track container stewardship over time.',
      },
    ],
    proTips: [
      'Achieving an Eco-Score over 85 unlocks the prestigious Green Belt badge in your workspace.',
      'Submit quick feedback via the floating button or modal to unlock the special "Voice of Rover" badge!',
    ],
    tabIndex: 6,
    relatedIds: ['tab-metrics', 'tab-roi'],
  },

  'tab-export': {
    id: 'tab-export',
    title: 'Tab 7: Export Hub',
    category: 'Workbench Tab 7',
    badgeColor: 'blue',
    icon: Download,
    tagline: 'Automated Deliverables, PR Manifests & CI/CD Pipelines',
    overview:
      'Generates and downloads multi-format optimization deliverables: JSON machine-readable reports, GitHub Actions CI/CD workflows, and Markdown summary manifests for PRs and stakeholder sign-offs.',
    howItWorks: [
      {
        title: 'GitHub PR Markdown Summary',
        description:
          'Produces a clean markdown summary table with before-and-after sizes, savings percentages, and dependency notes ready to paste into GitHub or GitLab PRs.',
      },
      {
        title: 'GitHub Actions CI/CD Pipeline',
        description:
          'Generates a turnkey .github/workflows/rover-slim.yml file that automates container slimming and runtime verification on every commit.',
      },
      {
        title: 'Machine-Readable JSON',
        description:
          'Provides complete structured report JSON for integration with custom monitoring dashboards, compliance audits, or internal developer portals.',
      },
      {
        title: '1-Click Clipboard & Download',
        description:
          'Instant copy-to-clipboard and file download buttons with visual feedback confirmation.',
      },
    ],
    proTips: [
      'Paste the PR Markdown into your pull request description for immediate stakeholder buy-in and sign-off.',
      'Add the generated GitHub Action to your repository to prevent container bloat from creeping back into main branch.',
    ],
    tabIndex: 8,
    relatedIds: ['tab-metrics', 'tab-diff', 'tab-roi'],
  },
};

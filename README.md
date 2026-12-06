# 🚀 Rover-Slim: Autonomous Container Optimization Engine & Desktop Extension

[![GitHub Marketplace](https://img.shields.io/badge/GitHub%20Marketplace-Rover--Slim%20Action-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)](https://github.com/marketplace/actions/rover-slim-container-optimization-governance)
[![M8ven Trust](https://m8ven.ai/badge/mcp/sankarganeshb/rover-slim?variant=verified)](https://m8ven.ai/mcp/sankarganeshb/rover-slim?s=readme)
[![Docker Desktop Extension](https://img.shields.io/badge/Docker%20Desktop-Extension%20(CLI)-2496ED?style=flat&logo=docker&logoColor=white)](#1-install-in-docker-desktop)
[![Rancher Desktop Extension](https://img.shields.io/badge/Rancher%20Desktop-Extension%20(CLI)-0075A8?style=flat&logo=suse&logoColor=white)](#2-install-in-rancher-desktop)
[![Docker Hub](https://img.shields.io/badge/Docker%20Hub-bsankarganesh%2Frover--slim--extension-blue?style=flat&logo=docker&logoColor=white)](https://hub.docker.com/r/bsankarganesh/rover-slim-extension)
[![CI Test Suite](https://github.com/SankarGaneshb/rover-slim/actions/workflows/ci.yml/badge.svg)](https://github.com/SankarGaneshb/rover-slim/actions)
[![Coverage](https://img.shields.io/badge/coverage-90%25-brightgreen.svg)](https://github.com/SankarGaneshb/rover-slim)
[![Extension Release](https://img.shields.io/badge/Extension-v1.2.0-blue.svg)](https://github.com/SankarGaneshb/rover-slim/releases/tag/v1.2.0)
[![Python Version](https://img.shields.io/badge/python-3.10%20%7C%203.11%20%7C%203.12%20%7C%203.13-blue.svg)](https://python.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**Rover-Slim** is an intelligent, source-first container optimization engine, official **[GitHub Marketplace Action](https://github.com/marketplace/actions/rover-slim-container-optimization-governance)**, and community **Container Desktop Extension** (compatible with Docker Desktop & Rancher Desktop) that analyzes application Abstract Syntax Trees (AST), automatically segregates development bloat from minimal production dependencies, synthesizes hardened multi-stage Dockerfiles, and guarantees zero runtime breakage via **Green-on-Arrival (GoA)** Sentinel health checks.

---

## 📸 Container Desktop Extension Dashboard

![Rover-Slim Dashboard](docs/dashboard.png)

---

## 🎯 Key Capabilities

- **🚀 Official GitHub Action**: Published on [GitHub Marketplace](https://github.com/marketplace/actions/rover-slim-container-optimization-governance) to automate container optimization and layer bloat governance directly in CI/CD with automated PR diff comments.
- **☕ Polyglot Enterprise Ecosystems**: Auto-detects and optimizes **Java** (Spring Boot Layertools splitting, Maven/Gradle test exclusion), **.NET Core** (ASP.NET 8/9, MSBuild `PackageReference` pruning), **Node.js** (`devDependencies` stripping), and **Python** (AST-driven import mapping).
- **📦 Cloud-Native Asset Decoupling (`rover-slim decouple`)**: Synthesizes Kubernetes Init Container (`emptyDir`) manifests and ORAS scripts to hydrate static web templates, ML models, and heavy localization assets dynamically via OCI registries without baking bloat into application images.
- **🧬 AST-Driven Dependency Segregation**: Parses source syntax trees to detect genuine runtime dependencies, generating lean production images while quarantining test frameworks (`spring-boot-starter-test`, `xunit`, `jest`, `pytest`).
- **🏗️ Deterministic Multi-Stage Synthesis**: Synthesizes 2-stage and 3-stage minimal multi-arch Dockerfiles running under unprivileged non-root users (`appuser`, UID `10001`).
- **🛡️ Context Shielding (`.dockerignore`)**: Automatically detects and shields build contexts from heavy test caches, `.git`, `node_modules`, and local state.
- **⚡ Autonomous Runtime Verification**: Boots resource-limited ephemeral container sandboxes to verify startup integrity, active HTTP/TCP/script health probes (`/health`, `/actuator/health`, `/healthz`), non-root execution, and static asset graphs before final deployment.
- **🐳 Container Desktop Extension Workbench (60 FPS)**: Interactive visual studio compatible with both **Docker Desktop** and **Rancher Desktop** featuring cooperative task chunking, live KPI gauges, 2-column dependency matrix, side-by-side Monaco diff inspector, 1-click **Apply** with safety checkpoint rollback, and export hub.
- **🤖 Model Context Protocol (MCP) Server**: Built-in stdio MCP server for agentic IDEs (Antigravity, Cursor, Claude Desktop), officially listed on [M8ven MCP Registry & Trust Index](https://m8ven.ai/mcp/sankarganeshb/rover-slim) as a **Verified Publisher** with full safety tool annotations.

---

## 📊 Performance Benchmarks (Real-World Service)

| Metric | Fat / Baseline Container | Rover-Slim Optimized | Total Savings / Delta |
|---|---|---|---|
| **Uncompressed Image Size** | 1,232.7 MB | **214.6 MB** | **-1,018.1 MB (-82.6%)** |
| **Registry Transfer (Compressed)** | 443.8 MB | **68.7 MB** | **-375.1 MB (-84.5%)** |
| **Build Context Size** | 10.2 MB | **2.4 MB** | **-7.8 MB (-76.5%)** |
| **OCI Image Layers** | 18 layers | **8 layers** | **-10 layers** |
| **Installed Packages** | 40 packages | **12 packages** | **-28 packages** |
| **Runtime Verification** | Untested / Breakage Risk | **100% Verified Green** | **Zero Breaking Changes** |

---

## 🐳 Container Desktop Extension (Docker Desktop & Rancher Desktop)

Rover-Slim provides an interactive visual GUI extension compatible with both **Docker Desktop** and **Rancher Desktop**.

> [!NOTE]
> **Community Extension**: Rover-Slim is an independent, community-developed extension. It is **not** an official extension, and is not affiliated with, sponsored by, or endorsed by SUSE / Rancher Desktop or Docker, Inc., nor is it listed in the official Docker Desktop Extensions Marketplace or Rancher Desktop Extension Catalog. You can install and use it directly via the standard CLI commands below using the published OCI image on Docker Hub (`bsankarganesh/rover-slim-extension:latest`).

### 1. Install in Docker Desktop
Install directly via the Docker CLI:
```bash
docker extension install bsankarganesh/rover-slim-extension:latest
```

To update or remove:
```bash
# Update to latest version
docker extension update bsankarganesh/rover-slim-extension:latest

# Uninstall extension
docker extension uninstall bsankarganesh/rover-slim-extension:latest
```

### 2. Install in Rancher Desktop
Install directly via the Rancher Desktop CLI (`rdctl`):
```bash
rdctl extension install bsankarganesh/rover-slim-extension:latest
```
*(Ensure Rancher Desktop is running with the **dockerd (Moby)** container runtime selected under Preferences > Container Engine).*

To update or remove:
```bash
# Update to latest version
rdctl extension update bsankarganesh/rover-slim-extension:latest

# Uninstall extension
rdctl extension uninstall bsankarganesh/rover-slim-extension:latest
```

### 3. Launch the Extension
Open **Docker Desktop** or **Rancher Desktop** and click **Rover Slim** in the left navigation sidebar!

### 4. Extension Features
- **Library Discovery**: Select local Docker images or project repositories.
- **Interactive Matrix**: Review and customize package splits (Production vs. Development).
- **Diff Inspector**: Inspect generated multi-stage Dockerfiles side-by-side.
- **Sandbox Lab & Runtime Verification**: Run live HTTP health probes and verify startup integrity in ephemeral sandboxes.
- **FinOps Cloud ROI, Trophy Room & Feedback**: Estimate multi-cloud egress savings, track Eco-Score achievements, and share in-product feedback.
- **Export Hub**: Generate GitHub PR descriptions, CI/CD YAML workflows, and SBOMs.

---

## 🚀 GitHub Action (Official Marketplace)

[![GitHub Marketplace](https://img.shields.io/badge/GitHub%20Marketplace-Rover--Slim%20Action-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)](https://github.com/marketplace/actions/rover-slim-container-optimization-governance)

Rover-Slim is officially published on the [GitHub Marketplace](https://github.com/marketplace/actions/rover-slim-container-optimization-governance). Integrate autonomous container optimization directly into your CI/CD pipeline to shrink containers, eliminate layer waste, and enforce container size governance on every Pull Request.

### Example Workflow (`.github/workflows/rover-slim.yml`)

```yaml
name: "Rover-Slim Optimization & Governance"
on:
  pull_request:
    branches: [ main ]
  push:
    branches: [ main ]

jobs:
  optimize:
    runs-on: ubuntu-latest
    permissions:
      contents: write
      pull-requests: write
    steps:
      - name: Checkout Code
        uses: actions/checkout@v4

      - name: Run Rover-Slim Container Optimization
        uses: SankarGaneshb/rover-slim@v1
        with:
          project_path: "."
          max_image_size_mb: "350"
          max_wasted_percent: "10"
          verify: "true"
          auto_commit: "false"
```

### Action Inputs & Outputs

| Input | Description | Default |
|---|---|---|
| `project_path` | Path to project root | `.` |
| `max_image_size_mb` | Maximum allowable uncompressed image size in MB | `350` |
| `max_wasted_percent` | Maximum allowable layer waste percentage | `10` |
| `verify` | Run runtime verification probes | `true` |
| `auto_commit` | Automatically commit and push segregated requirements and multi-stage Dockerfile | `false` |
| `github_token` | GitHub token for posting PR summary comments | `${{ github.token }}` |

| Output | Description |
|---|---|
| `size_reduction_pct` | Percentage container size reduction achieved |
| `optimized_size_mb` | Final optimized image size in MB |
| `report_json` | Structured JSON metrics summary |

---

## 💻 CLI Usage & Quickstart

### 1. Install Core CLI
```bash
pip install -e .
```

### 2. Audit Container & Bloat
```bash
# Audit current directory or existing Docker image
rover-slim audit .
rover-slim audit . --image my-app:latest
```

### 3. Run End-to-End Optimization
```bash
# Auto-detects runtime (Java/Spring Boot, .NET Core, Node.js, Python)
# Runs dependency segregation, multi-stage synthesis, and runtime verification
rover-slim optimize . --verify

# Interactive wizard mode (customize package classifications)
rover-slim optimize . --interactive

# Multi-Architecture build output (amd64 + arm64)
rover-slim optimize . --multi-arch
```

### 4. Cloud-Native Asset Decoupling (`rover-slim decouple`)
```bash
# Decouple heavy static UI bundles, templates, or ML models from the container
# Generates Kubernetes emptyDir Init Container patches and ORAS OCI artifact scripts
rover-slim decouple ./assets/templates \
  --mount /app/static \
  --ref registry.enterprise.local/assets/auth:v1 \
  --output ./k8s
```

### 5. View Side-by-Side Structural Diff
```bash
rover-slim diff .
```

### 6. Generate Software Bill of Materials (SBOM)
```bash
# Generates SPDX 2.3 and CycloneDX 1.5 SBOMs with polyglot purls (Maven, NuGet, npm, PyPI)
rover-slim sbom . --output .rover-slim
```

### 7. Continuous File Watcher Mode
```bash
# Automatically synchronizes dependency boundaries upon source code edits
rover-slim watch .
```

### 8. Safety Rollback Checkpoints
```bash
# Restores files from previous snapshot backup
rover-slim rollback .
```

---

## 🤖 Model Context Protocol (MCP) Server

[![M8ven Trust Index](https://m8ven.ai/badge/mcp/sankarganeshb/rover-slim?variant=verified)](https://m8ven.ai/mcp/sankarganeshb/rover-slim?s=readme)
[![M8ven Verified Publisher](https://img.shields.io/badge/M8ven-Verified%20Publisher-10B981?style=flat&logo=checkmarx&logoColor=white)](https://m8ven.ai/mcp/sankarganeshb/rover-slim)

Rover-Slim is an officially listed and verified server on the **[M8ven MCP Registry & Trust Index](https://m8ven.ai/mcp/sankarganeshb/rover-slim)** under **Verified Publisher** status (`@SankarGaneshb`), continuously monitored for security, stability, and MCP schema compliance.

It includes a native Model Context Protocol (MCP) server for seamless integration with agentic coding environments (Antigravity, Cursor, Claude Desktop, Windsurf):

```json
{
  "mcpServers": {
    "rover-slim": {
      "command": "rover-slim",
      "args": ["mcp"]
    }
  }
}
```

### 🛡️ Exposed Tools & Safety Annotations
Rover-Slim adheres to the official MCP specification risk vocabulary and OpenAI MCP directory standards. Every exposed tool declares explicit boolean hints (`readOnlyHint`, `destructiveHint`, `idempotentHint`, and `openWorldHint`):

| Tool | Description | `readOnlyHint` | `destructiveHint` | `idempotentHint` | `openWorldHint` |
|---|---|:---:|:---:|:---:|:---:|
| `audit_container` | Audits directory or image for bloat, wasted layers, context leaks, and CVEs | `true` | `false` | `true` | `false` |
| `get_markdown_report` | Generates GitHub PR markdown diff summary report | `true` | `false` | `true` | `false` |
| `verify_container` | Runs runtime boot integrity, probe, non-root, and image size verification | `true` | `false` | `true` | `false` |
| `decouple_project` | Synthesizes K8s emptyDir volume mounts & ORAS test/static asset scripts | `false` | `false` | `true` | `false` |
| `optimize_project` | Runs end-to-end container optimization & writes multi-stage Dockerfile | `false` | `true` | `true` | `false` |

> 🛡️ **Autonomous Safety**: Read-only inspection tools and synthesis tools (`decouple_project`) execute frictionlessly in agentic IDEs without confirmation prompts, while `optimize_project` signals `destructiveHint: true` so hosts warn users before modifying existing build configuration.

---

## ⚙️ Configuration (`.rover-slim.yaml`)

```yaml
version: "1.0"
project_name: "my-service"

thresholds:
  max_image_size_mb: 350.0
  max_wasted_percent: 10.0
  max_cold_start_seconds: 2.5
  fail_on_cve_severity: ["CRITICAL"]

build:
  target_base_image: "python:3.13-slim"
  enable_multistage: true
  strip_node_runtime: true
  frontend_dist_path: "static/"

verification:
  auto_discover: true
  startup_command: "python -c 'import server; print(\"[OK] Startup Integrity verified\")'"
  probes:
    - name: "HTTP Root Health"
      type: "http"
      path: "/health"
      port: 8080
      expected_status: 200
      timeout_seconds: 10
```

---

## 🧪 Testing & Verification

```bash
# Run full polyglot test suite (181 passed across Python, Java, .NET, decoupling, and API suites)
pytest -v

# Run Extension React UI component test suite (6 suites, 100% green)
cd extension/ui && npm test
```

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

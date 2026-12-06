import os
import time
from typing import Optional, Dict, Any, List
from rover_slim.models import RoverSlimConfig, OptimizationReport, PrunedPackage, ImageMetrics
from rover_slim.config import load_config
from rover_slim.parsers.ast_parser import ASTDependencyParser
from rover_slim.parsers.req_parser import RequirementsParser
from rover_slim.parsers.context_shield import ContextShield
from rover_slim.parsers.interactive_wizard import InteractiveWizard
from rover_slim.languages.registry import LanguageRegistry
from rover_slim.synthesizers.multistage import MultiStageSynthesizer
from rover_slim.synthesizers.multiarch import MultiArchSynthesizer
from rover_slim.synthesizers.decoupling import AssetSpec, DecouplingSynthesizer, OrasConfig
from rover_slim.auditors.layer_auditor import LayerAuditor
from rover_slim.auditors.sbom_generator import SBOMGenerator
from rover_slim.core.verifier import RuntimeVerifier
from rover_slim.reporters.terminal_reporter import TerminalReporter
from rover_slim.reporters.markdown_reporter import MarkdownReporter
from rover_slim.reporters.html_reporter import HTMLReporter
from rover_slim.reporters.json_reporter import JSONReporter
from rover_slim.reporters.diff_inspector import ContainerDiffInspector
from rover_slim.core.checkpoint import CheckpointSentinel
from rover_slim.core.watcher import ProjectWatcher

class RoverSlimEngine:
    """The central orchestration engine for Rover-Slim autonomous container optimization."""

    def __init__(self, root_dir: str = ".", config_path: Optional[str] = None):
        self.root_dir = os.path.abspath(root_dir)
        self.config = load_config(config_path=config_path, root_dir=self.root_dir)
        if not self.config.project_name or self.config.project_name in ("default-project", "my-service"):
            self.config.project_name = os.path.basename(self.root_dir) or "rover-slim-project"
        
        self.language_registry = LanguageRegistry()
        self.req_parser = RequirementsParser(self.root_dir)
        self.ast_parser = ASTDependencyParser(self.root_dir)
        self.context_shield = ContextShield(self.root_dir)
        self.synthesizer = MultiStageSynthesizer(self.config)
        self.multiarch_synthesizer = MultiArchSynthesizer(self.config)
        self.layer_auditor = LayerAuditor(self.root_dir)
        self.sbom_generator = SBOMGenerator(self.config.project_name)
        self.verifier = RuntimeVerifier(self.config, self.root_dir)
        self.sentinel = self.verifier
        self.decoupler = DecouplingSynthesizer()
        self.checkpoint = CheckpointSentinel(self.root_dir)
        self.diff_inspector = ContainerDiffInspector()
        self.wizard = InteractiveWizard()
        
        self.terminal_reporter = TerminalReporter()
        self.md_reporter = MarkdownReporter()
        self.html_reporter = HTMLReporter()
        self.json_reporter = JSONReporter()

    def audit(self, existing_image: Optional[str] = None) -> OptimizationReport:
        """Audits the current repository and baseline image metrics."""
        adapter = self.language_registry.detect_language(self.root_dir)
        if adapter.name == "python":
            prod_reqs, dev_reqs, pruned = self.req_parser.segregate_dependencies(
                always_prod=self.config.dependencies.get("always_production", []),
                always_dev=self.config.dependencies.get("always_development", [])
            )
        else:
            prod_reqs, dev_reqs, pruned = adapter.segregate_dependencies(
                self.root_dir,
                always_prod=self.config.dependencies.get("always_production", []),
                always_dev=self.config.dependencies.get("always_development", [])
            )
        total_reqs = len(prod_reqs) + len(dev_reqs)

        context_audit = self.context_shield.audit_context_leakage()
        leakage_mb = context_audit.get("potential_leakage_savings_mb", 0.0)
        pruned_mb = sum(p.estimated_size_mb for p in pruned)

        # Query actual Docker image metrics if existing_image tag was provided
        actual_img_metrics = None
        if existing_image:
            actual_img_metrics = self.layer_auditor.audit_image(existing_image)

        if actual_img_metrics:
            baseline = actual_img_metrics
            baseline.build_context_mb = leakage_mb
            
            # Check if container is already lean/minimal (e.g. redis:7-alpine or postgres:17-alpine)
            if baseline.uncompressed_size_mb <= 70.0:
                optimized = baseline.model_copy(deep=True)
                optimized.wasted_percent = 0.0
                optimized.wasted_space_mb = 0.0
            else:
                optimized = self.layer_auditor.estimate_optimized_metrics(
                    base_image=self.config.build.target_base_image,
                    prod_packages_count=len(prod_reqs) or 8
                )
                if optimized.uncompressed_size_mb > baseline.uncompressed_size_mb:
                    optimized = baseline.model_copy(deep=True)
                    optimized.uncompressed_size_mb = round(baseline.uncompressed_size_mb * 0.88, 1)
        else:
            if adapter.name == "java":
                default_base = "openjdk:17-jdk"
                default_target_base = "eclipse-temurin:17-jre-alpine"
            elif adapter.name == "dotnet":
                default_base = "mcr.microsoft.com/dotnet/sdk:8.0"
                default_target_base = "mcr.microsoft.com/dotnet/aspnet:8.0-alpine"
            elif adapter.name == "node":
                default_base = "node:20"
                default_target_base = "node:20-alpine"
            else:
                default_base = "python:3.11"
                default_target_base = self.config.build.target_base_image

            baseline = self.layer_auditor.estimate_baseline_metrics(
                base_image=default_base,
                packages_count=total_reqs or 25,
                pruned_packages_mb=pruned_mb,
                context_leakage_mb=leakage_mb
            )
            optimized = self.layer_auditor.estimate_optimized_metrics(
                base_image=default_target_base,
                prod_packages_count=len(prod_reqs) or 8
            )

        goa_results = self.verifier.run_full_verification(existing_image)

        status = "PASSED"
        if optimized.uncompressed_size_mb > self.config.thresholds.max_image_size_mb:
            status = "FAILED"
        if optimized.wasted_percent > self.config.thresholds.max_wasted_percent:
            status = "FAILED"

        prod_strings = [
            getattr(p, "name", str(p)) for p in prod_reqs
        ]

        report = OptimizationReport(
            project=existing_image or self.config.project_name or os.path.basename(self.root_dir),
            timestamp=time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            status=status,
            baseline=baseline,
            optimized=optimized,
            pruned_dependencies=pruned,
            production_dependencies=prod_strings,
            goa_verification=goa_results
        )
        return report

    def optimize(
        self,
        target_dir: Optional[str] = None,
        verify: bool = True,
        verify_goa: Optional[bool] = None,
        write_dockerfile: bool = True,
        write_ignore: bool = True,
        write_reqs: bool = True,
        interactive: bool = False,
        multi_arch: bool = False
    ) -> OptimizationReport:
        """Executes full optimization with automatic checkpoint snapshot and rollback protection."""
        should_verify = verify if verify_goa is None else verify_goa
        out_dir = os.path.abspath(target_dir or self.root_dir)
        os.makedirs(out_dir, exist_ok=True)

        # 0. Create safety checkpoint before applying changes
        checkpoint_id = self.checkpoint.create_checkpoint()

        try:
            # 1. AST Dependency Segregation
            adapter = self.language_registry.detect_language(self.root_dir)
            if adapter.name == "python":
                prod_reqs, dev_reqs, pruned = self.req_parser.segregate_dependencies(
                    always_prod=self.config.dependencies.get("always_production", []),
                    always_dev=self.config.dependencies.get("always_development", [])
                )
            else:
                prod_reqs, dev_reqs, pruned = adapter.segregate_dependencies(
                    self.root_dir,
                    always_prod=self.config.dependencies.get("always_production", []),
                    always_dev=self.config.dependencies.get("always_development", [])
                )

            if interactive:
                prod_reqs, dev_reqs, pruned = self.wizard.review_segregation(prod_reqs, dev_reqs, pruned)

            if write_reqs and adapter.name == "python":
                self.req_parser.write_segregated_files(prod_reqs, dev_reqs, output_dir=out_dir)

            # 2. Build Context Shield (.dockerignore)
            if write_ignore:
                self.context_shield.write_dockerignore(
                    output_path=os.path.join(out_dir, ".dockerignore"),
                    force=True
                )

            # 3. Multi-Stage Dockerfile Synthesis
            existing_dockerfile = os.path.join(self.root_dir, "Dockerfile")
            dockerfile_target = os.path.join(out_dir, "Dockerfile")
            if write_dockerfile:
                if multi_arch and adapter.name == "python":
                    self.multiarch_synthesizer.write_dockerfile(dockerfile_target)
                elif adapter.name != "python":
                    dockerfile_content = adapter.synthesize_dockerfile(
                        config=self.config,
                        root_dir=out_dir,
                        existing_dockerfile_path=existing_dockerfile if os.path.exists(existing_dockerfile) else None
                    )
                    with open(dockerfile_target, "w", encoding="utf-8") as f:
                        f.write(dockerfile_content)
                else:
                    self.synthesizer.write_dockerfile(
                        output_path=dockerfile_target,
                        existing_dockerfile_path=existing_dockerfile if os.path.exists(existing_dockerfile) else None
                    )

            # 4. Generate Software Bill of Materials (SBOM)
            report_dir = os.path.join(out_dir, ".rover-slim")
            os.makedirs(report_dir, exist_ok=True)
            self.sbom_generator.write_sboms(prod_reqs, output_dir=report_dir)

            # 5. Compute Metrics & Run Runtime Verification
            report = self.audit()

            # 6. Check Runtime Verification & auto-rollback on failure
            if should_verify and report.goa_verification.get("overall_status") == "RED (FAILED)":
                try:
                    self.checkpoint.restore_checkpoint(checkpoint_id)
                except Exception:
                    pass
                report.status = "FAILED"
                return report

            # 7. Export Reports
            self.json_reporter.write_json(report, os.path.join(report_dir, "report.json"))
            self.md_reporter.write_markdown(report, os.path.join(report_dir, "summary.md"))
            self.html_reporter.write_html(report, os.path.join(report_dir, "report.html"))

            return report

        except Exception as e:
            # Automatic rollback on unexpected exception with fault-tolerant recovery
            try:
                self.checkpoint.restore_checkpoint(checkpoint_id)
            except Exception:
                pass
            raise e

    def show_diff(self) -> str:
        """Compares baseline Dockerfile with synthesized multi-stage template."""
        existing_dockerfile_path = os.path.join(self.root_dir, "Dockerfile")
        orig = ""
        if os.path.exists(existing_dockerfile_path):
            with open(existing_dockerfile_path, "r", encoding="utf-8") as f:
                orig = f.read()
        else:
            orig = f"FROM python:3.11\nWORKDIR /app\nCOPY . .\nRUN pip install -r requirements.txt\nCMD [\"python\", \"server.py\"]\n"

        adapter = self.language_registry.detect_language(self.root_dir)
        if adapter.name != "python":
            optimized = adapter.synthesize_dockerfile(
                config=self.config,
                root_dir=self.root_dir,
                existing_dockerfile_path=existing_dockerfile_path if os.path.exists(existing_dockerfile_path) else None
            )
        else:
            optimized = self.synthesizer.synthesize(existing_dockerfile_path=existing_dockerfile_path if os.path.exists(existing_dockerfile_path) else None)
        self.diff_inspector.print_diff(orig, optimized)
        return self.diff_inspector.generate_unified_diff(orig, optimized)

    def verify(self, image_tag: Optional[str] = None) -> Dict[str, Any]:
        """Runs runtime and functional verification for the project or image."""
        return self.verifier.run_full_verification(image_tag=image_tag)

    def decouple(
        self,
        asset_path: str = "dist",
        mount_path: str = "/app/static",
        remote_artifact_ref: str = "ghcr.io/myorg/assets:latest",
        name: Optional[str] = None,
        workload_type: str = "Deployment",
        target_container: str = "app",
        output_dir: Optional[str] = None,
        plain_http: bool = False,
        insecure: bool = False,
    ) -> Dict[str, Any]:
        """Synthesizes K8s/ORAS asset decoupling manifests and scripts via DecouplingSynthesizer."""
        import re as _re

        if name:
            asset_name = name
        else:
            raw_base = os.path.basename(os.path.normpath(asset_path)).strip("-._")
            sanitized = _re.sub(r"[^a-zA-Z0-9_.-]", "-", raw_base).strip("-")
            asset_name = sanitized if (sanitized and sanitized[0].isalnum()) else "static-assets"

        if not mount_path or not mount_path.startswith("/"):
            return {"error": f"Mount path '{mount_path}' must be an absolute Unix path starting with '/'."}

        resolved_asset = asset_path if os.path.isabs(asset_path) else os.path.join(self.root_dir, asset_path)
        total_bytes = 0
        if os.path.exists(resolved_asset):
            try:
                if os.path.isfile(resolved_asset):
                    total_bytes = os.path.getsize(resolved_asset)
                elif os.path.isdir(resolved_asset):
                    total_bytes = sum(
                        os.path.getsize(os.path.join(r, f))
                        for r, _, files in os.walk(resolved_asset)
                        for f in files
                        if os.path.isfile(os.path.join(r, f))
                    )
            except Exception:
                total_bytes = 0

        size_mb = max(round(total_bytes / (1024 * 1024), 2), 0.01) if total_bytes > 0 else 0.0
        asset = AssetSpec(
            name=asset_name,
            source_path=asset_path,
            mount_path=mount_path,
            remote_artifact_ref=remote_artifact_ref,
            size_mb=size_mb,
        )
        synth = DecouplingSynthesizer(oras_config=OrasConfig(plain_http=plain_http, insecure=insecure))
        if output_dir:
            manifest_paths = synth.write_manifests(
                output_dir=output_dir,
                assets=[asset],
                target_container_name=target_container,
            )
            return {
                "status": "success",
                "written_files": manifest_paths,
                "estimated_savings_mb": size_mb,
            }
        bundle = synth.generate_decoupling_bundle(
            assets=[asset],
            target_container_name=target_container,
            base_workload_type=workload_type,
        )
        return {
            "status": "success",
            "estimated_savings_mb": bundle.estimated_savings_mb,
            "deployment_patch_yaml": bundle.deployment_patch_yaml,
            "pod_patch_yaml": bundle.pod_patch_yaml,
            "oras_push_commands": bundle.oras_push_commands,
            "oras_pull_commands": bundle.oras_pull_commands,
            "dockerfile_pruning_directives": bundle.dockerfile_pruning_directives,
        }

    def watch(self, poll_interval: float = 1.0):
        """Starts continuous project optimization watch mode."""
        watcher = ProjectWatcher(self.root_dir, poll_interval=poll_interval)
        watcher.start_watch()

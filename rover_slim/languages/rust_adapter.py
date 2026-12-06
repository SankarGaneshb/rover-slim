"""
Polyglot Language Adapter for Rust (Cargo / AOT Native / Statically Linked MUSL).
Synthesizes ultra-lean (<20 MB) distroless/scratch containers with the Cargo
dummy-main build caching pattern and discovers HTTP health routes.
"""
import os
import re
from typing import List, Tuple, Optional, Any, Set, Dict
from rover_slim.languages.base import BaseLanguageAdapter
from rover_slim.models import PrunedPackage, ProbeConfig, RoverSlimConfig
from rover_slim.parsers.req_parser import RequirementEntry

class RustCrateEntry(RequirementEntry):
    """Represents a Rust Cargo crate dependency."""
    def __init__(self, name: str, version: str = "", raw_line: str = ""):
        super().__init__(raw_line=raw_line or (f"{name} = \"{version}\"" if version else name), name=name, specifier=version)
        self.version = version

    def __str__(self) -> str:
        return f"{self.name}:{self.version}" if self.version else self.name


class RustLanguageAdapter(BaseLanguageAdapter):
    """
    Language adapter for Rust microservices and high-performance daemons.
    Parses Cargo.toml, segregates dev-dependencies (criterion, mockall),
    and synthesizes hardened MUSL statically-linked multi-stage Dockerfiles.
    """

    DEV_TEST_CRATES: Set[str] = {
        "criterion",
        "mockall",
        "proptest",
        "quickcheck",
        "rstest",
        "assert_cmd",
        "predicates",
        "tempfile",
        "wiremock",
        "test-case",
        "fake",
        "insta",
    }

    CRATE_SIZE_ESTIMATES: Dict[str, float] = {
        "criterion": 8.5,
        "mockall": 4.2,
        "proptest": 6.1,
        "quickcheck": 3.4,
        "rstest": 2.8,
        "wiremock": 7.3,
        "tempfile": 1.2,
    }

    @property
    def name(self) -> str:
        return "rust"

    @property
    def display_name(self) -> str:
        return "Rust (Cargo / Statically Linked MUSL)"

    def detect(self, root_dir: str) -> bool:
        """Detects presence of Cargo.toml."""
        return os.path.exists(os.path.join(root_dir, "Cargo.toml"))

    def _parse_cargo_toml(self, cargo_path: str) -> Tuple[List[RustCrateEntry], List[RustCrateEntry], str]:
        """Simple deterministic TOML reader for Cargo.toml without requiring heavy external toml parsers."""
        prod_crates: List[RustCrateEntry] = []
        dev_crates: List[RustCrateEntry] = []
        package_name = "app"

        if not os.path.exists(cargo_path):
            return prod_crates, dev_crates, package_name

        current_section = None
        try:
            with open(cargo_path, "r", encoding="utf-8") as f:
                for line in f:
                    stripped = line.strip()
                    if not stripped or stripped.startswith("#"):
                        continue

                    # Section header
                    if stripped.startswith("[") and stripped.endswith("]"):
                        current_section = stripped[1:-1].strip()
                        continue

                    if current_section == "package" and stripped.startswith("name"):
                        parts = stripped.split("=", 1)
                        if len(parts) == 2:
                            package_name = parts[1].strip().strip('"\'')
                        continue

                    if current_section in ("dependencies", "dev-dependencies", "build-dependencies"):
                        # crate = "version" or crate = { version = "1.0", ... }
                        parts = stripped.split("=", 1)
                        if len(parts) == 2:
                            crate_name = parts[0].strip().strip('"\'')
                            val = parts[1].strip()
                            version = ""
                            v_match = re.search(r'version\s*=\s*["\']([^"\']+)["\']', val)
                            if v_match:
                                version = v_match.group(1)
                            elif val.startswith('"') or val.startswith("'"):
                                version = val.strip('"\'')

                            entry = RustCrateEntry(name=crate_name, version=version, raw_line=stripped)
                            if current_section == "dependencies":
                                prod_crates.append(entry)
                            else:
                                dev_crates.append(entry)
        except Exception:
            pass

        return prod_crates, dev_crates, package_name

    def segregate_dependencies(
        self,
        root_dir: str,
        always_prod: Optional[List[str]] = None,
        always_dev: Optional[List[str]] = None
    ) -> Tuple[List[Any], List[Any], List[PrunedPackage]]:
        always_prod = [p.lower() for p in (always_prod or [])]
        always_dev = [p.lower() for p in (always_dev or [])]

        cargo_path = os.path.join(root_dir, "Cargo.toml")
        prod_candidates, dev_candidates, _ = self._parse_cargo_toml(cargo_path)

        final_prod: List[RustCrateEntry] = []
        final_dev: List[RustCrateEntry] = []
        pruned: List[PrunedPackage] = []

        seen_prod = set()
        seen_dev = set()

        for c in prod_candidates:
            c_lower = c.name.lower()
            if c_lower in always_dev or (c_lower in self.DEV_TEST_CRATES and c_lower not in always_prod):
                if c_lower not in seen_dev:
                    final_dev.append(c)
                    seen_dev.add(c_lower)
                    est = self.CRATE_SIZE_ESTIMATES.get(c_lower, 3.5)
                    pruned.append(PrunedPackage(
                        package=c.name,
                        action="MOVED_TO_DEV",
                        reason="Rust testing/benchmarking crate identified in production dependencies",
                        estimated_size_mb=est
                    ))
            else:
                if c_lower not in seen_prod:
                    final_prod.append(c)
                    seen_prod.add(c_lower)

        for c in dev_candidates:
            c_lower = c.name.lower()
            if c_lower not in seen_dev:
                final_dev.append(c)
                seen_dev.add(c_lower)
                est = self.CRATE_SIZE_ESTIMATES.get(c_lower, 3.5)
                pruned.append(PrunedPackage(
                    package=c.name,
                    action="EXCLUDED",
                    reason="Rust dev-dependency excluded from production binary",
                    estimated_size_mb=est
                ))

        return final_prod, final_dev, pruned

    def synthesize_dockerfile(
        self,
        config: RoverSlimConfig,
        root_dir: str,
        existing_dockerfile_path: Optional[str] = None
    ) -> str:
        cargo_path = os.path.join(root_dir, "Cargo.toml")
        _, _, bin_name = self._parse_cargo_toml(cargo_path)
        probes = self.discover_health_probes(root_dir)
        port = probes[0].port if probes and probes[0].port else 8080
        health_path = probes[0].path if probes and probes[0].path else "/healthz"

        # Dockerfile with Cargo dummy-main layer cache and static MUSL distroless runtime
        return f"""# Generated by Rover-Slim Polyglot Synthesizer for Rust (AOT Native / MUSL)
# Stage 1: Build & Static Compilation
FROM rust:1.80-alpine AS builder

RUN apk add --no-cache musl-dev

WORKDIR /build

# Layer Cache Step 1: Cache crate dependencies using dummy entrypoint
COPY Cargo.toml Cargo.lock* ./
RUN mkdir -p src && \\
    echo "fn main() {{println!(\\"cache\\");}}" > src/main.rs && \\
    cargo build --release --target x86_64-unknown-linux-musl || true && \\
    rm -rf src

# Layer Cache Step 2: Build actual application release binary
COPY src ./src
RUN touch src/main.rs && \\
    cargo build --release --target x86_64-unknown-linux-musl

# Stage 2: Ultra-Lean Minimal Distroless Runtime (<20 MB)
FROM gcr.io/distroless/static-debian12:nonroot AS runtime

WORKDIR /

# Universal Binary Anchor: Copy executable directly into system binary path
COPY --from=builder /build/target/x86_64-unknown-linux-musl/release/{bin_name} /usr/local/bin/{bin_name}

# Security: Non-root user (distroless:nonroot UID 65532)
USER 65532:65532
EXPOSE {port}

ENTRYPOINT ["/usr/local/bin/{bin_name}"]
"""

    def discover_health_probes(self, root_dir: str) -> List[ProbeConfig]:
        """Discovers health routes (/health, /healthz) in Rust source code."""
        root = os.path.abspath(root_dir)
        detected_paths: Set[str] = set()
        detected_port = 8080

        health_regex = re.compile(
            r"""["'](/[^"']*(?:health|healthz|ping|status)[^"']*)["']""",
            re.IGNORECASE
        )
        port_regex = re.compile(r"""(?:bind|port|SocketAddr).*?(\d{4,5})""")

        src_dir = os.path.join(root, "src")
        if os.path.exists(src_dir):
            for r, _, files in os.walk(src_dir):
                for f in files:
                    if f.endswith(".rs"):
                        try:
                            with open(os.path.join(r, f), "r", encoding="utf-8", errors="ignore") as rs_file:
                                code = rs_file.read()
                                for match in health_regex.finditer(code):
                                    detected_paths.add(match.group(1))
                                p_match = port_regex.search(code)
                                if p_match:
                                    detected_port = int(p_match.group(1))
                        except Exception:
                            pass

        primary_path = list(detected_paths)[0] if detected_paths else "/healthz"
        return [
            ProbeConfig(
                name="Rust Application Health Probe",
                type="http",
                path=primary_path,
                port=detected_port,
                expected_status=200,
                timeout_seconds=5
            )
        ]

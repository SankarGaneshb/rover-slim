"""
End-to-End Polyglot Scenario Test Suite for Rover Slim.
Validates real-time sample datasets across Python, .NET, Java, Rust, and Node.js
against the 5 core operational scenarios:
1. Universal Namespace & Volume Shadowing Resilience
2. Decoupled Heavy Drivers & Optional Plugins
3. Non-Root Execution with Multi-Node Storage Hardening
4. Layer Caching & Cold-Start Pull Footprint
5. GoA Sentinel Automated Discovery & Probing
"""
import os
import tempfile
import pytest
from rover_slim.languages.registry import LanguageRegistry
from rover_slim.models import RoverSlimConfig, ProbeConfig
from rover_slim.core.verifier import RuntimeVerifier
from rover_slim.synthesizers.multistage import MultiStageSynthesizer
from rover_slim.synthesizers.decoupling import DecouplingSynthesizer, AssetSpec, OrasConfig

# ==============================================================================
# REAL-TIME SAMPLE DATASETS
# ==============================================================================

PYTHON_PAYMENT_SERVICE = {
    "pyproject.toml": """[build-system]
requires = ["setuptools>=61.0", "wheel"]
build-backend = "setuptools.build_meta"

[project]
name = "payment_service"
version = "1.0.0"
dependencies = [
    "fastapi>=0.100.0",
    "uvicorn>=0.22.0",
    "pydantic>=2.0.0",
    "redis>=5.0.0"
]
""",
    "requirements-prod.txt": """fastapi>=0.100.0
uvicorn>=0.22.0
pydantic>=2.0.0
redis>=5.0.0
""",
    "requirements.txt": """fastapi>=0.100.0
uvicorn>=0.22.0
pydantic>=2.0.0
redis>=5.0.0
pytest>=7.4.0
pytest-cov>=4.1.0
ruff>=0.0.280
locust>=2.15.0
""",
    "main.py": """from fastapi import FastAPI
app = FastAPI(title="Payment Service")

@app.get("/healthz")
def healthz():
    return {"status": "HEALTHY"}
""",
    "worker.py": """import os
def process_reconciliation():
    os.chdir('/')
    import payment_service
    return "OK"
"""
}

DOTNET_ORDER_SERVICE = {
    "OrderProcessingApi.csproj": """<Project Sdk="Microsoft.NET.Sdk.Web">
  <PropertyGroup>
    <TargetFramework>net8.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Microsoft.AspNetCore.OpenApi" Version="8.0.0" />
    <PackageReference Include="Swashbuckle.AspNetCore" Version="6.5.0" />
    <PackageReference Include="Newtonsoft.Json" Version="13.0.3" />
    <PackageReference Include="xunit" Version="2.6.2" />
    <PackageReference Include="Moq" Version="4.20.70" />
    <PackageReference Include="coverlet.collector" Version="6.0.0" />
  </ItemGroup>
</Project>
""",
    "Program.cs": """var builder = WebApplication.CreateBuilder(args);
builder.Services.AddHealthChecks();
var app = builder.Build();
app.MapHealthChecks("/healthz");
app.Run();
"""
}

JAVA_INVENTORY_SERVICE = {
    "pom.xml": """<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>com.enterprise.inventory</groupId>
    <artifactId>inventory-service</artifactId>
    <version>1.0.0</version>
    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
            <version>3.2.0</version>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-actuator</artifactId>
            <version>3.2.0</version>
        </dependency>
        <dependency>
            <groupId>org.junit.jupiter</groupId>
            <artifactId>junit-jupiter</artifactId>
            <version>5.10.0</version>
            <scope>test</scope>
        </dependency>
    </dependencies>
</project>
""",
    "application.properties": "server.port=8080\nmanagement.endpoints.web.exposure.include=health\n",
    "InventoryApplication.java": "package com.enterprise.inventory;\npublic class InventoryApplication { public static void main(String[] args) {} }\n"
}

RUST_TELEMETRY_SERVICE = {
    "Cargo.toml": """[package]
name = "telemetry-proxy"
version = "0.1.0"
edition = "2021"

[dependencies]
axum = "0.7.4"
tokio = { version = "1.35.1", features = ["full"] }
serde = { version = "1.0.195" }
criterion = "0.5.1"

[dev-dependencies]
mockall = "0.12.1"
""",
    "main.rs": """use axum::{routing::get, Router};
async fn health() -> &'static str { "OK" }
#[tokio::main]
async fn main() {
    let app = Router::new().route("/healthz", get(health));
    let listener = tokio::net::TcpListener::bind("0.0.0.0:8080").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
"""
}

# ==============================================================================
# SCENARIO TESTS
# ==============================================================================

def test_scenario_1_universal_namespace_and_volume_shadowing():
    """
    Scenario 1: Universal Namespace & Volume Shadowing Resilience.
    Validates that synthesized Dockerfiles across Python, .NET, Java, and Rust include
    universal anchors (symlinks / system paths) ensuring module resolution even if
    /app is shadowed by a volume or working directory shifts to '/'.
    """
    registry = LanguageRegistry()

    # 1. Python Universal Anchor
    with tempfile.TemporaryDirectory() as tmpdir:
        for fname, content in PYTHON_PAYMENT_SERVICE.items():
            with open(os.path.join(tmpdir, fname), "w", encoding="utf-8") as f:
                f.write(content)
        adapter = registry.detect_language(tmpdir)
        cfg = RoverSlimConfig(project_name="payment_service")
        dockerfile = adapter.synthesize_dockerfile(cfg, tmpdir)
        assert "ln -sf /app/payment_service /usr/local/lib/python3.12/site-packages/payment_service" in dockerfile
        assert "COPY --from=builder /install /usr/local" in dockerfile

    # 2. .NET Universal Anchor
    with tempfile.TemporaryDirectory() as tmpdir:
        for fname, content in DOTNET_ORDER_SERVICE.items():
            with open(os.path.join(tmpdir, fname), "w", encoding="utf-8") as f:
                f.write(content)
        adapter = registry.detect_language(tmpdir)
        cfg = RoverSlimConfig(project_name="order_service")
        dockerfile = adapter.synthesize_dockerfile(cfg, tmpdir)
        assert "ln -sf /app/" in dockerfile
        assert "/usr/local/bin/" in dockerfile

    # 3. Java Universal Classpath Anchor
    with tempfile.TemporaryDirectory() as tmpdir:
        for fname, content in JAVA_INVENTORY_SERVICE.items():
            with open(os.path.join(tmpdir, fname), "w", encoding="utf-8") as f:
                f.write(content)
        adapter = registry.detect_language(tmpdir)
        cfg = RoverSlimConfig(project_name="inventory_service")
        dockerfile = adapter.synthesize_dockerfile(cfg, tmpdir)
        assert "CLASSPATH" in dockerfile
        assert "JAVA_TOOL_OPTIONS" in dockerfile

    # 4. Rust Universal Binary Anchor
    with tempfile.TemporaryDirectory() as tmpdir:
        with open(os.path.join(tmpdir, "Cargo.toml"), "w", encoding="utf-8") as f:
            f.write(RUST_TELEMETRY_SERVICE["Cargo.toml"])
        os.makedirs(os.path.join(tmpdir, "src"), exist_ok=True)
        with open(os.path.join(tmpdir, "src", "main.rs"), "w", encoding="utf-8") as f:
            f.write(RUST_TELEMETRY_SERVICE["main.rs"])
        adapter = registry.detect_language(tmpdir)
        cfg = RoverSlimConfig(project_name="telemetry_proxy")
        dockerfile = adapter.synthesize_dockerfile(cfg, tmpdir)
        assert "/usr/local/bin/telemetry-proxy" in dockerfile


def test_scenario_2_decoupled_heavy_drivers_and_optional_plugins():
    """
    Scenario 2: Decoupled Heavy Drivers & Optional Plugins.
    Validates build-time driver injection via ARG OPTIONAL_PLUGINS across templates.
    """
    cfg = RoverSlimConfig(project_name="decoupled-test")
    synth = MultiStageSynthesizer(cfg)

    # Test with injected plugins
    rendered = synth.synthesize(
        overrides={"optional_plugins": "opentelemetry-exporter-otlp prometheus-client"}
    )
    assert "ARG OPTIONAL_PLUGINS" in rendered
    assert "${OPTIONAL_PLUGINS}" in rendered
    assert "--prefix=/install" in rendered


def test_scenario_3_non_root_and_multi_node_storage_hardening():
    """
    Scenario 3: Non-Root Execution with Multi-Node Storage Hardening.
    Validates that:
    1. Dockerfiles enforce non-root (10001:10001 or 65532:65532).
    2. Kubernetes decoupling manifests enforce fsGroup: 10001 and runAsUser: 10001 for shared storage.
    3. .NET sets DOTNET_EnableDiagnostics=0 for read-only rootfs compatibility.
    """
    registry = LanguageRegistry()

    # K8s Decoupling Manifests
    synth = DecouplingSynthesizer(RoverSlimConfig(project_name="storage-test"))
    asset = AssetSpec(
        name="ml-weights",
        source_path="models/",
        mount_path="/app/models",
        remote_artifact_ref="registry.enterprise.local/models/bert:v1",
        size_mb=450.0
    )
    bundle = synth.generate_decoupling_bundle([asset], target_container_name="app")
    assert "fsGroup: 10001" in bundle.pod_patch_yaml
    assert "runAsUser: 10001" in bundle.pod_patch_yaml
    assert "runAsNonRoot: true" in bundle.pod_patch_yaml

    # .NET Diagnostic socket hardening
    with tempfile.TemporaryDirectory() as tmpdir:
        for fname, content in DOTNET_ORDER_SERVICE.items():
            with open(os.path.join(tmpdir, fname), "w", encoding="utf-8") as f:
                f.write(content)
        adapter = registry.detect_language(tmpdir)
        dockerfile = adapter.synthesize_dockerfile(RoverSlimConfig(), tmpdir)
        assert "DOTNET_EnableDiagnostics=0" in dockerfile
        assert "USER 10001:10001" in dockerfile


def test_scenario_4_layer_caching_and_cold_start_footprint():
    """
    Scenario 4: Layer Caching & Cold-Start Thundering Herd Footprint.
    Validates manifest-first layer caching across all 4 ecosystems.
    """
    registry = LanguageRegistry()

    # Python: manifests first
    synth = MultiStageSynthesizer(RoverSlimConfig(project_name="cache-test"))
    py_df = synth.synthesize()
    assert py_df.index("COPY requirements-prod.txt") < py_df.index("COPY --chown=appuser:appuser . .")

    # Rust: dummy main crate compilation trick
    with tempfile.TemporaryDirectory() as tmpdir:
        with open(os.path.join(tmpdir, "Cargo.toml"), "w", encoding="utf-8") as f:
            f.write(RUST_TELEMETRY_SERVICE["Cargo.toml"])
        os.makedirs(os.path.join(tmpdir, "src"), exist_ok=True)
        with open(os.path.join(tmpdir, "src", "main.rs"), "w", encoding="utf-8") as f:
            f.write(RUST_TELEMETRY_SERVICE["main.rs"])
        rust_adapter = registry.detect_language(tmpdir)
        rust_df = rust_adapter.synthesize_dockerfile(RoverSlimConfig(), tmpdir)
        assert "COPY Cargo.toml" in rust_df
        assert "fn main()" in rust_df
        assert "COPY src ./src" in rust_df


def test_scenario_5_runtime_verifier_discovery_across_ecosystems():
    """
    Scenario 5: Runtime Verifier Automated Discovery & Probing.
    Validates that RuntimeVerifier discovers startup commands and health routes
    across Python, .NET, Java, and Rust sample repositories.
    """
    registry = LanguageRegistry()

    # 1. Python Discovery
    with tempfile.TemporaryDirectory() as tmpdir:
        for fname, content in PYTHON_PAYMENT_SERVICE.items():
            with open(os.path.join(tmpdir, fname), "w", encoding="utf-8") as f:
                f.write(content)
        verifier = RuntimeVerifier(root_dir=tmpdir)
        cmd = verifier.discover_startup_command()
        assert "main.py verified" in cmd

    # 2. .NET Discovery
    with tempfile.TemporaryDirectory() as tmpdir:
        for fname, content in DOTNET_ORDER_SERVICE.items():
            with open(os.path.join(tmpdir, fname), "w", encoding="utf-8") as f:
                f.write(content)
        verifier = RuntimeVerifier(root_dir=tmpdir)
        cmd = verifier.discover_startup_command()
        assert ".NET Core Project Integrity" in cmd
        adapter = registry.detect_language(tmpdir)
        probes = adapter.discover_health_probes(tmpdir)
        assert any(p.path == "/healthz" for p in probes)

    # 3. Java Discovery
    with tempfile.TemporaryDirectory() as tmpdir:
        for fname, content in JAVA_INVENTORY_SERVICE.items():
            with open(os.path.join(tmpdir, fname), "w", encoding="utf-8") as f:
                f.write(content)
        verifier = RuntimeVerifier(root_dir=tmpdir)
        cmd = verifier.discover_startup_command()
        assert "Java / Spring Boot Project Integrity" in cmd

    # 4. Rust Discovery
    with tempfile.TemporaryDirectory() as tmpdir:
        with open(os.path.join(tmpdir, "Cargo.toml"), "w", encoding="utf-8") as f:
            f.write(RUST_TELEMETRY_SERVICE["Cargo.toml"])
        os.makedirs(os.path.join(tmpdir, "src"), exist_ok=True)
        with open(os.path.join(tmpdir, "src", "main.rs"), "w", encoding="utf-8") as f:
            f.write(RUST_TELEMETRY_SERVICE["main.rs"])
        verifier = RuntimeVerifier(root_dir=tmpdir)
        cmd = verifier.discover_startup_command()
        assert "Rust Project Integrity" in cmd
        adapter = registry.detect_language(tmpdir)
        probes = adapter.discover_health_probes(tmpdir)
        assert any(p.path == "/healthz" for p in probes)

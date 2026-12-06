import os
import tempfile
import pytest
from rover_slim.languages.rust_adapter import RustLanguageAdapter
from rover_slim.languages.registry import LanguageRegistry
from rover_slim.models import RoverSlimConfig

SAMPLE_CARGO_TOML = """[package]
name = "telemetry-proxy"
version = "0.1.0"
edition = "2021"

[dependencies]
axum = "0.7.4"
tokio = { version = "1.35.1", features = ["full"] }
serde = { version = "1.0.195", features = ["derive"] }
serde_json = "1.0.111"
tower-http = "0.5.0"
criterion = "0.5.1"

[dev-dependencies]
mockall = "0.12.1"
"""

SAMPLE_MAIN_RS = """
use axum::{routing::get, Router};

async fn health_check() -> &'static str {
    "OK"
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/healthz", get(health_check));
    let listener = tokio::net::TcpListener::bind("0.0.0.0:8080").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
"""

def test_rust_adapter_detection():
    adapter = RustLanguageAdapter()
    with tempfile.TemporaryDirectory() as tmpdir:
        assert adapter.detect(tmpdir) is False

        # Write Cargo.toml
        with open(os.path.join(tmpdir, "Cargo.toml"), "w", encoding="utf-8") as f:
            f.write(SAMPLE_CARGO_TOML)

        assert adapter.detect(tmpdir) is True
        assert adapter.name == "rust"
        assert "Rust" in adapter.display_name

def test_rust_adapter_segregation():
    adapter = RustLanguageAdapter()
    with tempfile.TemporaryDirectory() as tmpdir:
        with open(os.path.join(tmpdir, "Cargo.toml"), "w", encoding="utf-8") as f:
            f.write(SAMPLE_CARGO_TOML)

        prod, dev, pruned = adapter.segregate_dependencies(tmpdir)
        prod_names = [p.name for p in prod]
        dev_names = [d.name for d in dev]
        pruned_names = [pr.package for pr in pruned]

        assert "axum" in prod_names
        assert "tokio" in prod_names
        assert "criterion" in dev_names or "criterion" in pruned_names
        assert "mockall" in dev_names or "mockall" in pruned_names

def test_rust_dockerfile_synthesis():
    adapter = RustLanguageAdapter()
    config = RoverSlimConfig(project_name="telemetry-proxy")
    with tempfile.TemporaryDirectory() as tmpdir:
        with open(os.path.join(tmpdir, "Cargo.toml"), "w", encoding="utf-8") as f:
            f.write(SAMPLE_CARGO_TOML)
        os.makedirs(os.path.join(tmpdir, "src"), exist_ok=True)
        with open(os.path.join(tmpdir, "src", "main.rs"), "w", encoding="utf-8") as f:
            f.write(SAMPLE_MAIN_RS)

        dockerfile = adapter.synthesize_dockerfile(config, tmpdir)
        # Check Cargo cache dummy main pattern
        assert "cargo build --release --target x86_64-unknown-linux-musl" in dockerfile
        assert "fn main()" in dockerfile
        # Check Distroless runtime and Universal Binary Anchor
        assert "FROM gcr.io/distroless/static-debian12:nonroot AS runtime" in dockerfile
        assert "COPY --from=builder /build/target/x86_64-unknown-linux-musl/release/telemetry-proxy /usr/local/bin/telemetry-proxy" in dockerfile
        assert "USER 65532:65532" in dockerfile
        assert 'ENTRYPOINT ["/usr/local/bin/telemetry-proxy"]' in dockerfile

def test_rust_health_probe_discovery():
    adapter = RustLanguageAdapter()
    with tempfile.TemporaryDirectory() as tmpdir:
        os.makedirs(os.path.join(tmpdir, "src"), exist_ok=True)
        with open(os.path.join(tmpdir, "src", "main.rs"), "w", encoding="utf-8") as f:
            f.write(SAMPLE_MAIN_RS)

        probes = adapter.discover_health_probes(tmpdir)
        assert len(probes) >= 1
        assert probes[0].path == "/healthz"
        assert probes[0].port == 8080

def test_registry_detects_rust():
    registry = LanguageRegistry()
    with tempfile.TemporaryDirectory() as tmpdir:
        with open(os.path.join(tmpdir, "Cargo.toml"), "w", encoding="utf-8") as f:
            f.write(SAMPLE_CARGO_TOML)

        detected = registry.detect_language(tmpdir)
        assert detected.name == "rust"

import os
from rover_slim.synthesizers.multistage import MultiStageSynthesizer
from rover_slim.models import RoverSlimConfig

def test_multistage_dockerfile_rendering():
    config = RoverSlimConfig(
        project_name="test-service"
    )
    synth = MultiStageSynthesizer(config)
    dockerfile = synth.synthesize()

    # Verify both stages exist with Python 3.12
    assert "FROM python:3.12-slim AS builder" in dockerfile
    assert "FROM python:3.12-slim AS runtime" in dockerfile

    # Verify isolated prefix and zero-virtualenv overlay
    assert "--prefix=/install" in dockerfile
    assert "COPY --from=builder /install /usr/local" in dockerfile

    # Verify Universal Namespace Anchor and Decoupled Plugins
    assert "ARG OPTIONAL_PLUGINS" in dockerfile
    assert "ln -sf /app/test_service /usr/local/lib/python3.12/site-packages/test_service" in dockerfile

    # Verify no-cache pip and rootless user (10001:10001)
    assert "--no-cache-dir" in dockerfile
    assert "useradd -u 10001" in dockerfile
    assert "USER 10001:10001" in dockerfile
    assert "HEALTHCHECK" in dockerfile

from rover_slim.core.verifier import RuntimeVerifier, _DOCKER_RESOURCE_FLAGS
from rover_slim.models import ProbeConfig, RoverSlimConfig


def test_runtime_verifier_simulation_run():
    config = RoverSlimConfig(project_name="unit-test-app")
    verifier = RuntimeVerifier(config)

    res = verifier.run_full_verification()
    assert "overall_status" in res
    assert "startup_integrity" in res
    assert "probes" in res
    assert "static_assets" in res
    assert "root_directory_import" in res
    assert "non_root_security" in res
    assert "clean_binaries" in res
    assert "image_size_budget" in res
    assert "GREEN" in res["overall_status"]


def test_runtime_verifier_real_script_probe():
    config = RoverSlimConfig(project_name="script-probe-app")
    config.verification.probes = [
        ProbeConfig(name="Passing Script", type="script", command='python -c "print(123)"', timeout_seconds=5),
        ProbeConfig(name="Failing Script", type="script", command='python -c "import sys; sys.exit(1)"', timeout_seconds=5),
    ]
    verifier = RuntimeVerifier(config)
    results = verifier.verify_probes()
    assert len(results) == 2
    assert results[0]["status"] == "PASSED"
    assert results[1]["status"] == "FAILED"


def test_runtime_verifier_failing_probes_impact_overall():
    config = RoverSlimConfig(project_name="probe-fail-app")
    config.verification.probes = [
        ProbeConfig(name="Unreachable TCP", type="tcp", port=59123, timeout_seconds=1)
    ]
    verifier = RuntimeVerifier(config)
    res = verifier.run_full_verification()
    assert res["overall_status"] == "RED (FAILED)"
    assert res["probes"][0]["status"] == "FAILED"


def test_runtime_verifier_acceptance_checks():
    config = RoverSlimConfig(project_name="acceptance-app")
    verifier = RuntimeVerifier(config)

    root_import = verifier.verify_root_directory_import(package_name="rover_slim")
    assert root_import["status"] in ["PASSED", "SKIPPED"]

    sec = verifier.verify_non_root_security()
    assert sec["status"] == "PASSED"

    bin_check = verifier.verify_clean_binaries(binary_name="rover-slim")
    assert bin_check["status"] == "PASSED"

    size_check = verifier.verify_image_size(threshold_mb=120.0)
    assert size_check["status"] == "PASSED"


def test_runtime_verifier_safety_controls():
    config = RoverSlimConfig(project_name="safety-app")
    verifier = RuntimeVerifier(config)

    # Rejects unsafe package identifiers to prevent code injection
    bad_pkg = verifier.verify_root_directory_import(package_name="os; import sys")
    assert bad_pkg["status"] == "SKIPPED"
    assert "non-identifier" in bad_pkg["output"]

    # Resource limits enforced on ephemeral Docker runs
    assert "--memory=512m" in _DOCKER_RESOURCE_FLAGS
    assert "--cpus=1" in _DOCKER_RESOURCE_FLAGS

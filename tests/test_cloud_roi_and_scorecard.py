from rover_slim.auditors.cloud_roi_calculator import CloudROICalculator, CloudROISummary


def test_cloud_roi_calculator():
    summary = CloudROICalculator.calculate(
        baseline_mb=1200.0,
        optimized_mb=200.0,
        daily_deployments=20,
        cluster_nodes=10,
    )

    assert isinstance(summary, CloudROISummary)
    assert summary.baseline_image_mb == 1200.0
    assert summary.optimized_image_mb == 200.0
    assert summary.saved_image_mb == 1000.0
    assert summary.reduction_percentage > 80.0
    assert summary.cold_start_speedup_factor > 1.0
    assert summary.monthly_aws_egress_savings_usd > 0.0
    assert summary.monthly_gcp_egress_savings_usd > 0.0
    assert summary.monthly_azure_egress_savings_usd > 0.0
    assert summary.annual_total_savings_usd > 0.0

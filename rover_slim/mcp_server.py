import json
import os
import sys
from typing import Any, Dict, Optional
from rover_slim.core.engine import RoverSlimEngine

TOOL_ANNOTATIONS: Dict[str, Dict[str, bool]] = {
    "audit_container": {
        "readOnlyHint": True,
        "destructiveHint": False,
        "idempotentHint": True,
        "openWorldHint": False,
    },
    "optimize_project": {
        "readOnlyHint": False,
        "destructiveHint": True,
        "idempotentHint": True,
        "openWorldHint": False,
    },
    "verify_container": {
        "readOnlyHint": True,
        "destructiveHint": False,
        "idempotentHint": True,
        "openWorldHint": False,
    },
    "get_markdown_report": {
        "readOnlyHint": True,
        "destructiveHint": False,
        "idempotentHint": True,
        "openWorldHint": False,
    },
    "decouple_project": {
        "readOnlyHint": False,
        "destructiveHint": False,
        "idempotentHint": True,
        "openWorldHint": False,
    },
}

def run_mcp_server():
    """Starts the Rover-Slim Model Context Protocol (MCP) server over stdin/stdout JSON-RPC."""
    try:
        from mcp.server.fastmcp import FastMCP
        from mcp.types import ToolAnnotations
    except ImportError:
        # Fallback lightweight JSON-RPC loop if mcp package is missing
        _run_fallback_jsonrpc()
        return

    mcp = FastMCP("rover-slim")

    @mcp.tool(annotations=ToolAnnotations(**TOOL_ANNOTATIONS["audit_container"]))
    def audit_container(project_path: str = ".", image_tag: Optional[str] = None) -> str:
        """Audits a project directory or Docker image for bloat, wasted layers, context leakage, and CVEs."""
        engine = RoverSlimEngine(root_dir=project_path)
        report = engine.audit(existing_image=image_tag)
        return report.model_dump_json(indent=2)

    @mcp.tool(annotations=ToolAnnotations(**TOOL_ANNOTATIONS["optimize_project"]))
    def optimize_project(project_path: str = ".", verify: bool = True) -> str:
        """Runs end-to-end autonomous container optimization, segregating requirements, writing multi-stage Dockerfile, and verifying runtime."""
        engine = RoverSlimEngine(root_dir=project_path)
        report = engine.optimize(target_dir=project_path, verify=verify)
        return report.model_dump_json(indent=2)

    @mcp.tool(annotations=ToolAnnotations(**TOOL_ANNOTATIONS["verify_container"]))
    def verify_container(project_path: str = ".", image_tag: Optional[str] = None) -> str:
        """Runs runtime boot integrity, probe, non-root, and image size verification."""
        engine = RoverSlimEngine(root_dir=project_path)
        results = engine.verify(image_tag=image_tag)
        return json.dumps(results, indent=2)

    @mcp.tool(annotations=ToolAnnotations(**TOOL_ANNOTATIONS["get_markdown_report"]))
    def get_markdown_report(project_path: str = ".") -> str:
        """Generates GitHub PR markdown diff summary for the current container optimization state."""
        engine = RoverSlimEngine(root_dir=project_path)
        report = engine.audit()
        return engine.md_reporter.generate_markdown(report)

    @mcp.tool(annotations=ToolAnnotations(**TOOL_ANNOTATIONS["decouple_project"]))
    def decouple_project(
        asset_path: str = "dist",
        mount_path: str = "/app/static",
        remote_artifact_ref: str = "ghcr.io/myorg/assets:latest",
        name: Optional[str] = None,
        workload_type: str = "Deployment",
        target_container: str = "app",
        output_dir: Optional[str] = None,
        plain_http: bool = False,
        insecure: bool = False,
        project_path: str = ".",
    ) -> str:
        """Synthesizes Cloud-Native Decoupling manifests: Kubernetes Pod/Deployment patch YAML with shared emptyDir volumes and init containers, plus ORAS push/pull scripts."""
        engine = RoverSlimEngine(root_dir=project_path)
        result = engine.decouple(
            asset_path=asset_path,
            mount_path=mount_path,
            remote_artifact_ref=remote_artifact_ref,
            name=name,
            workload_type=workload_type,
            target_container=target_container,
            output_dir=output_dir,
            plain_http=plain_http,
            insecure=insecure,
        )
        return json.dumps(result, indent=2)

    mcp.run()

def _run_fallback_jsonrpc():
    """Simple stdio loop responding to MCP-like tool execution if FastMCP not present."""
    sys.stderr.write("[Rover-Slim MCP Server running on stdio]\n")
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            req = json.loads(line)
            method = req.get("method")
            req_id = req.get("id")
            params = req.get("params", {})
            
            if method == "tools/list":
                tools = [
                    {
                        "name": "audit_container",
                        "description": "Audits project container metrics and bloat",
                        "annotations": TOOL_ANNOTATIONS["audit_container"],
                    },
                    {
                        "name": "optimize_project",
                        "description": "Performs AST dependency pruning and multi-stage Dockerfile synthesis",
                        "annotations": TOOL_ANNOTATIONS["optimize_project"],
                    },
                    {
                        "name": "verify_container",
                        "description": "Runs runtime boot integrity, probe, non-root, and image size verification",
                        "annotations": TOOL_ANNOTATIONS["verify_container"],
                    },
                    {
                        "name": "get_markdown_report",
                        "description": "Returns PR markdown diff report",
                        "annotations": TOOL_ANNOTATIONS["get_markdown_report"],
                    },
                    {
                        "name": "decouple_project",
                        "description": "Synthesizes Kubernetes emptyDir and ORAS decoupling manifests and scripts",
                        "annotations": TOOL_ANNOTATIONS["decouple_project"],
                    },
                ]
                resp = {"jsonrpc": "2.0", "id": req_id, "result": {"tools": tools}}
                sys.stdout.write(json.dumps(resp) + "\n")
                sys.stdout.flush()
            elif method == "tools/call":
                tool_name = params.get("name")
                args = params.get("arguments", {})
                path = args.get("project_path", ".")
                engine = RoverSlimEngine(root_dir=path)
                
                if tool_name == "audit_container":
                    res = engine.audit().model_dump_json(indent=2)
                elif tool_name == "optimize_project":
                    res = engine.optimize(target_dir=path).model_dump_json(indent=2)
                elif tool_name == "verify_container":
                    res = json.dumps(engine.verify(image_tag=args.get("image_tag")), indent=2)
                elif tool_name == "get_markdown_report":
                    res = engine.md_reporter.generate_markdown(engine.audit())
                elif tool_name == "decouple_project":
                    res = json.dumps(
                        engine.decouple(
                            asset_path=args.get("asset_path", "dist"),
                            mount_path=args.get("mount_path", "/app/static"),
                            remote_artifact_ref=args.get("remote_artifact_ref", "ghcr.io/myorg/assets:latest"),
                            name=args.get("name"),
                            workload_type=args.get("workload_type", "Deployment"),
                            target_container=args.get("target_container", "app"),
                            output_dir=args.get("output_dir"),
                        ),
                        indent=2,
                    )
                else:
                    res = f"Unknown tool: {tool_name}"
                
                resp = {"jsonrpc": "2.0", "id": req_id, "result": {"content": [{"type": "text", "text": res}]}}
                sys.stdout.write(json.dumps(resp) + "\n")
                sys.stdout.flush()
        except Exception as e:
            sys.stderr.write(f"Error handling request: {e}\n")

if __name__ == "__main__":
    run_mcp_server()

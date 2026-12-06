"""
Rover-Slim: Autonomous Container Optimization, AST Dependency Segregation,
and Runtime Verification Engine.
"""

__version__ = "1.2.0"

from rover_slim.models import RoverSlimConfig, OptimizationReport
from rover_slim.core.engine import RoverSlimEngine
from rover_slim.core.verifier import RuntimeVerifier
from rover_slim.parsers.ast_parser import ASTDependencyParser
from rover_slim.parsers.req_parser import RequirementsParser
from rover_slim.synthesizers.multistage import MultiStageSynthesizer

__all__ = [
    "__version__",
    "RoverSlimConfig",
    "OptimizationReport",
    "RoverSlimEngine",
    "RuntimeVerifier",
    "ASTDependencyParser",
    "RequirementsParser",
    "MultiStageSynthesizer",
]

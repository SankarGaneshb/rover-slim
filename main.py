"""
Rover-Slim Container Entrypoint Shim.
Direct entrypoint for container runtimes, sub-processes, and CLI execution.
"""
import sys
from rover_slim.cli import app

if __name__ == "__main__":
    app()

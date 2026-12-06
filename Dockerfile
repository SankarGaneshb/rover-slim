# ==============================================================================
# STAGE 1: Ephemeral Build & Compilation Environment
# ==============================================================================
FROM python:3.12-slim AS builder

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

ARG OPTIONAL_PLUGINS=""
WORKDIR /build

# Install build-time compiler tools and header packages
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    g++ \
    libpq-dev \
    python3-dev \
 && rm -rf /var/lib/apt/lists/*

# Copy lean production requirements and install wheels into isolated prefix
COPY requirements-prod.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements-prod.txt ${OPTIONAL_PLUGINS}

# ==============================================================================
# STAGE 2: Minimal Distroless / Hardened Slim Production Runtime
# ==============================================================================
FROM python:3.12-slim AS runtime

WORKDIR /app

# Install minimal dynamic shared runtime libraries only (zero compiler toolchains)
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 \
    curl \
    ca-certificates \
 && rm -rf /var/lib/apt/lists/* /tmp/* /var/tmp/*

# Security: Create non-root system user and group (10001:10001)
RUN groupadd -g 10001 appuser && \
    useradd -u 10001 -g appuser -d /app -s /bin/sh -M appuser

# Transfer pre-compiled dependencies and executables directly into system Python
COPY --from=builder /install /usr/local

# Set environment paths and disable byte-code writing
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONPATH="/app"

# Copy application source code with non-root ownership
COPY --chown=appuser:appuser . .

# Universal Namespace Anchor: Guarantees module resolution from ANY working directory (/, /tmp, or PVC mounts)
RUN if [ -d "/app/rover_slim" ]; then \
      ln -sf /app/rover_slim /usr/local/lib/python3.12/site-packages/rover_slim; \
    fi



USER 10001:10001

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:8000/api/health || exit 1



ENTRYPOINT ["python", "/app/main.py"]




CMD ["--help"]


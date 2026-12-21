#!/usr/bin/env bash
set -euo pipefail
cd "$BUILD_WORKSPACE_DIRECTORY"
docker build --target monitoring -t pipeline-app:latest -f pipeline/Dockerfile .

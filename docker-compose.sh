#!/usr/bin/env bash
set -euo pipefail
# BUILD_WORKSPACE_DIRECTORY is injected by Bazel for 'bazel run' targets — it is the workspace root.
cd "$BUILD_WORKSPACE_DIRECTORY"

# Usage: bazel run //:docker-compose -- {up|up-build|down|fresh} [monitoring] [monitoring-integration]
#
# The main app stack (docker-compose.yml) is always included.
# Pass additional stack names to layer in extra Compose files:
#   monitoring             → monitoring/docker-compose-monitoring.yml
#   monitoring-integration → monitoring/docker-compose-monitoring-integration.yml
#
# Examples:
#   bazel run //:docker-compose -- up
#   bazel run //:docker-compose -- up-build monitoring
#   bazel run //:docker-compose -- fresh monitoring monitoring-integration

COMMAND="${1:-}"
shift || true

COMPOSE_FILE="docker-compose.yml"
for stack in "$@"; do
  case "$stack" in
    monitoring)
      COMPOSE_FILE="${COMPOSE_FILE}:monitoring/docker-compose-monitoring.yml"
      ;;
    monitoring-integration)
      COMPOSE_FILE="${COMPOSE_FILE}:monitoring/docker-compose-monitoring-integration.yml"
      ;;
    *)
      echo "Unknown stack: $stack. Available: monitoring, monitoring-integration"
      exit 1
      ;;
  esac
done
export COMPOSE_FILE

case "$COMMAND" in
  up)
    docker compose --env-file .env.local up -d
    ;;
  up-build)
    docker compose --env-file .env.local up -d --build --wait
    ;;
  down)
    docker compose down
    ;;
  fresh)
    docker compose down -v
    ;;
  *)
    echo "Usage: bazel run //:docker-compose -- {up|up-build|down|fresh} [monitoring] [monitoring-integration]"
    exit 1
    ;;
esac


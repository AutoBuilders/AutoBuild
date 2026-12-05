#!/usr/bin/env bash
set -euo pipefail
cd "$BUILD_WORKSPACE_DIRECTORY"

case "${1:-}" in
  up)
    docker compose --env-file .env.local up -d
    ;;
  down)
    docker compose down
    ;;
  fresh)
    MONITORING_STACK_DIR="${MONITORING_STACK_DIR:-./monitoring}" \
    docker compose \
      -f docker-compose.yml \
      -f monitoring/docker-compose-monitoring.yml \
      -f monitoring/docker-compose-monitoring-integration.yml \
      down -v
    ;;
  up-monitoring)
    MONITORING_STACK_DIR="${MONITORING_STACK_DIR:-./monitoring}" \
    docker compose --env-file .env.local \
      -f docker-compose.yml \
      -f monitoring/docker-compose-monitoring.yml \
      -f monitoring/docker-compose-monitoring-integration.yml \
      up -d
    ;;
  down-monitoring)
    MONITORING_STACK_DIR="${MONITORING_STACK_DIR:-./monitoring}" \
    docker compose \
      -f docker-compose.yml \
      -f monitoring/docker-compose-monitoring.yml \
      -f monitoring/docker-compose-monitoring-integration.yml \
      down
    ;;
  *)
    echo "Usage: bazel run //:docker-compose -- {up|down|fresh|up-monitoring|down-monitoring}"
    exit 1
    ;;
esac

#!/usr/bin/env bash
set -euo pipefail
cd "$BUILD_WORKSPACE_DIRECTORY"

case "${1:-}" in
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
  up-monitoring)
    MONITORING_STACK_DIR="${MONITORING_STACK_DIR:-./monitoring}" \
    docker compose --env-file .env.local \
      -f docker-compose.yml \
      -f monitoring/docker-compose-monitoring.yml \
      -f monitoring/docker-compose-monitoring-integration.yml \
      up -d
    ;;
  up-monitoring-build)
    MONITORING_STACK_DIR="${MONITORING_STACK_DIR:-./monitoring}" \
    docker compose --env-file .env.local \
      -f docker-compose.yml \
      -f monitoring/docker-compose-monitoring.yml \
      -f monitoring/docker-compose-monitoring-integration.yml \
      up -d --build --wait
    ;;
  down-monitoring)
    MONITORING_STACK_DIR="${MONITORING_STACK_DIR:-./monitoring}" \
    docker compose \
      -f docker-compose.yml \
      -f monitoring/docker-compose-monitoring.yml \
      -f monitoring/docker-compose-monitoring-integration.yml \
      down
    ;;
  fresh-monitoring)
    MONITORING_STACK_DIR="${MONITORING_STACK_DIR:-./monitoring}" \
    docker compose \
      -f docker-compose.yml \
      -f monitoring/docker-compose-monitoring.yml \
      -f monitoring/docker-compose-monitoring-integration.yml \
      down -v
    ;;
  *)
    echo "Usage: bazel run //:docker-compose -- {up|up-build|down|fresh|up-monitoring|up-monitoring-build|down-monitoring|fresh-monitoring}"
    exit 1
    ;;
esac

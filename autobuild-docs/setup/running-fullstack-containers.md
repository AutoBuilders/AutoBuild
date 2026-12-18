# Run containers

## How stacks are combined

Each stack is activated by loading its `.env.local` file, which extends the `COMPOSE_FILE` variable defined in the root `.env.local`. `COMPOSE_FILE` is a colon-separated list of Docker Compose files that are merged together at startup.

The root `.env.local` defines the base app stack:
```
COMPOSE_FILE=docker-compose.yml:docker-compose.build.yml:deploy/compose/stacks/main/docker-compose.yml
```

Each additional stack has its own `.env.local` that appends its compose files to that list. For example, `deploy/compose/stacks/monitoring/.env.local` overrides `COMPOSE_FILE` to include the monitoring services:
```
COMPOSE_FILE=docker-compose.yml:docker-compose.build.yml:deploy/compose/stacks/main/docker-compose.yml:deploy/compose/stacks/monitoring/docker-compose-monitoring.yml:deploy/compose/stacks/monitoring/docker-compose-monitoring-integration.yml
```

To combine stacks, pass each stack's `.env.local` with an additional `--env-file` flag. Each file is applied in order, so the last one wins for any overlapping variables — which is how `COMPOSE_FILE` gets extended with the new services.

## App stack (backend + UI)

From project root, build and start all services — backend, database, Keycloak, feature flags, and the UI:
```bash
docker compose --env-file .env.local up -d --build --wait
```

Services available at:
- Pipeline UI: http://localhost:3000
- Pipeline API: http://localhost:8080
- Keycloak: http://localhost:8180

The pipeline app image includes the OpenTelemetry Java agent. It is enabled by default (`OTEL_SDK_DISABLED=false` in `.env.local`); set it to `true` to disable it. Without a telemetry backend (i.e. without the monitoring stack), you may see connection errors in the app logs.

## App stack + monitoring

Runs all backend services and adds the monitoring stack (Grafana, Loki, Prometheus, Alloy). The pipeline app will export traces and metrics to Alloy. The monitoring stack's `.env.local` overrides `COMPOSE_FILE` to include the monitoring compose files on top of the base stack:
```bash
docker compose --env-file .env.local --env-file deploy/compose/stacks/monitoring/.env.local up -d --build --wait
```

Monitoring UIs available at:
- Grafana: http://localhost:3001
- Alloy: http://localhost:12345
- Prometheus: http://localhost:9090

## Stopping

```bash
docker compose down
```

To include the monitoring stack when tearing down:
```bash
docker compose --env-file .env.local --env-file deploy/compose/stacks/monitoring/.env.local down
```

## Fresh instance

```bash
docker compose down -v
```
> Note: this will delete all persisted volumes including database data, Grafana dashboards, Loki logs, and Prometheus metrics.

## Protobuf

Proto classes are auto-generated during `docker build` — Maven runs the protobuf compiler as part of the build, so no separate step is needed.

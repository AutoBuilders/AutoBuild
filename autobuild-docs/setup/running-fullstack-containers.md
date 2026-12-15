# Run containers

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

Runs all backend services and adds the monitoring stack (Grafana, Loki, Prometheus, Alloy). The pipeline app will export traces and metrics to Alloy:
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

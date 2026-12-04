# Run containers

## App stack (backend + UI)

From project root, build and start all services — backend, database, Keycloak, feature flags, and the UI:
```bash
docker compose --env-file .env.local --profile full up --build -d
```

Services available at:
- Pipeline UI: http://localhost:3000
- Pipeline API: http://localhost:8080
- Keycloak: http://localhost:8180

This build uses the `dev` target — a lighter image without the OpenTelemetry agent.

## App stack + monitoring

Runs all backend services and adds the monitoring stack (Grafana, Loki, Prometheus, Alloy). The pipeline app is rebuilt with the `monitoring` target, which includes the OpenTelemetry Java agent:
```bash
docker compose --env-file .env.local \
  -f docker-compose.yml \
  -f monitoring/docker-compose-monitoring.yml \
  -f monitoring/docker-compose-monitoring-integration.yml \
  up --build -d
```

Monitoring UIs available at:
- Grafana: http://localhost:3000
- Alloy: http://localhost:12345
- Prometheus: http://localhost:9090

## Stopping

```bash
docker compose down
```

To include the monitoring stack when tearing down:
```bash
docker compose \
  -f docker-compose.yml \
  -f monitoring/docker-compose-monitoring.yml \
  -f monitoring/docker-compose-monitoring-integration.yml \
  down
```

An easier command to do the same would be,
```bash
docker compose -p autobuild down
```

## Fresh instance

```bash
docker compose down -v
```
> Note: this will delete all persisted volumes including database data, Grafana dashboards, Loki logs, and Prometheus metrics.

## Protobuf

Proto classes are auto-generated during `docker build` — Maven runs the protobuf compiler as part of the build, so no separate step is needed.

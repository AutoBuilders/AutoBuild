# Run containers

## Full stack (app + UI)

From project root, build and start the full application stack — backend, database, Keycloak, feature flags, and the UI:
```bash
docker compose --env-file .env.local --profile full up --build -d
```

This spins up all services defined in `docker-compose.yml` including `pipeline-ui` (served at http://localhost:3001).

## App stack + monitoring

Runs the full stack (as above) and adds the monitoring stack (Grafana, Loki, Prometheus, Alloy) on top of it:
```bash
docker compose --env-file .env.local --profile full \
  -f docker-compose.yml \
  -f monitoring/docker-compose-monitoring.yml \
  -f monitoring/docker-compose-monitoring-integration.yml \
  up --build -d
```

Monitoring UIs available at:
- Grafana: http://localhost:3002
- Alloy: http://localhost:12345
- Prometheus: http://localhost:9090

## UI with mock API (no backend)

Runs only the UI and a Prism mock server — no database, Keycloak, or backend required:
```bash
docker compose --env-file .env.local --profile mock up --build -d
```

The UI is served at http://localhost:3001. API calls are handled by the Prism mock at http://localhost:4010, driven by the OpenAPI spec. Authentication uses a local mock user instead of Keycloak.

## Stopping

```bash
docker compose --env-file .env.local --profile full down
```

To include the monitoring stack when tearing down:
```bash
docker compose --env-file .env.local --profile full \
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

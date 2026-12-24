# 100 Backend Projects

100 backend projects to make the backend concepts rock-solid.

## Prerequisites

- [Node.js](https://nodejs.org/) (ESM enabled via `"type": "module"`)
- [pnpm](https://pnpm.io/) (`12.30.1`, configured via `packageManager` in `package.json`)
- [Docker](https://www.docker.com/) & Docker Compose

## Quick Start

Start the core infrastructure (`postgres` and `redis`):

```bash
docker compose up -d
```

Enable optional services using Compose profiles:

```bash
# Example: Kafka (Redpanda) + MinIO object storage
docker compose --profile kafka --profile storage up -d

# Multiple profiles at once
docker compose --profile mongo --profile rabbitmq --profile observability up -d
```

Stop running services:

```bash
docker compose down

# Stop and remove named volumes (resets all data)
docker compose down -v
```

## Infrastructure Services

Defined in [`docker-compose.yaml`](./docker-compose.yaml).

### Core (Always On)

| Service    | Image                    | Ports  | Notes / Credentials                                                                  |
| :--------- | :----------------------- | :----- | :----------------------------------------------------------------------------------- |
| `postgres` | `pgvector/pgvector:pg16` | `5432` | User/Password/DB: `lab` / `lab` / `lab` (`wal_level=logical`, `max_connections=300`) |
| `redis`    | `redis:7-alpine`         | `6379` | Append-only persistence enabled (`--appendonly yes`)                                 |

### Optional Profiles

| Profile         | Service            | Image                           | Ports                   | Notes / Credentials                                             |
| :-------------- | :----------------- | :------------------------------ | :---------------------- | :-------------------------------------------------------------- |
| `geo`           | `postgis`          | `postgis/postgis:16-3.4`        | `5433`                  | User/Password/DB: `lab` / `lab` / `geo`                         |
| `mongo`         | `mongo`            | `mongo:7`                       | `27017`                 | Single-node replica set `rs0` (auto-initiated via healthcheck)  |
| `rabbitmq`      | `rabbitmq`         | `rabbitmq:3.13-management`      | `5672`, `15672`         | AMQP `5672`, Management UI `15672` (`lab` / `lab`)              |
| `kafka`         | `redpanda`         | `redpandadata/redpanda:v24.2.7` | `19092`                 | External Kafka broker at `localhost:19092`                      |
| `kafka`         | `redpanda-console` | `redpandadata/console:v2.7.2`   | `8080`                  | Web UI for Redpanda                                             |
| `storage`       | `minio`            | `minio/minio:latest`            | `9000`, `9001`          | S3 API `9000`, Console `9001` (`lab` / `labsecret123`)          |
| `search`        | `meilisearch`      | `getmeili/meilisearch:v1.10`    | `7700`                  | `MEILI_ENV=development`, master key: `lab_master_key_change_me` |
| `mail`          | `mailpit`          | `axllent/mailpit:latest`        | `1025`, `8025`          | SMTP `1025`, Web UI `8025`                                      |
| `observability` | `jaeger`           | `jaegertracing/all-in-one:1.60` | `16686`, `4317`, `4318` | UI `16686`, OTLP gRPC `4317`, OTLP HTTP `4318`                  |
| `observability` | `prometheus`       | `prom/prometheus:v2.54.1`       | `9090`                  | Scrapes project `/metrics` endpoints                            |
| `observability` | `grafana`          | `grafana/grafana:11.2.0`        | `3001`                  | Maps to container port `3000` (`lab` / `lab`)                   |

## Metrics & Observability

[`prometheus.yaml`](./prometheus.yaml) scrapes `/metrics` every `15s` from `host.docker.internal:4001` through `host.docker.internal:4100` (one port per project).

> **Note:** `docker-compose.yaml` currently mounts `./infra/prometheus.yml:/etc/prometheus/prometheus.yml:ro`. Update that mount path to `./prometheus.yaml:/etc/prometheus/prometheus.yml:ro` (or move `prometheus.yaml` to `infra/prometheus.yml`) before running `--profile observability`.

## Repository Files

- [`package.json`](./package.json) — package metadata, ESM configuration, and `pnpm` version
- [`docker-compose.yaml`](./docker-compose.yaml) — local infrastructure stack with optional profiles
- [`prometheus.yaml`](./prometheus.yaml) — Prometheus scrape config for ports `4001`–`4100`
- [`.editorconfig`](./.editorconfig) — shared editor formatting settings
- [`.gitattributes`](./.gitattributes) — line-ending normalization and binary handling
- [`.gitignore`](./.gitignore) — ignores `node_modules/` and `.env*` files

## Author & License

- **Author:** Rajarshi Chakraborty
- **License:** ISC

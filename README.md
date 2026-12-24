<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0f172a,50:1d4ed8,100:38bdf8&height=230&section=header&text=100%20Backend%20Projects&fontSize=52&fontColor=ffffff&fontAlignY=38&desc=Build%20them%20all.%20Make%20backend%20concepts%20rock-solid.&descAlignY=60&descSize=18&animation=fadeIn" width="100%" alt="100 Backend Projects" />

<p>
  <a href="#prerequisites"><b>Prerequisites</b></a> &nbsp;•&nbsp;
  <a href="#quick-start"><b>Quick Start</b></a> &nbsp;•&nbsp;
  <a href="#infrastructure"><b>Infrastructure</b></a> &nbsp;•&nbsp;
  <a href="#observability"><b>Observability</b></a> &nbsp;•&nbsp;
  <a href="#repository-files"><b>Files</b></a>
</p>

</div>

---

## Prerequisites

<div align="center">

<p>
  <a href="https://nodejs.org/en/download"><img src="https://skillicons.dev/icons?i=nodejs" width="80" height="80" alt="Node.js" /></a>
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
  <a href="https://pnpm.io/installation"><img src="https://skillicons.dev/icons?i=pnpm" width="80" height="80" alt="pnpm" /></a>
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
  <a href="https://docs.docker.com/get-started/get-docker/"><img src="https://skillicons.dev/icons?i=docker" width="80" height="80" alt="Docker" /></a>
</p>

<p>
  <a href="https://nodejs.org/en/download"><img src="https://img.shields.io/badge/Node.js-ESM-339933?style=for-the-badge&labelColor=0f172a" alt="Node.js with ESM" /></a>
  &nbsp;
  <a href="https://pnpm.io/installation"><img src="https://img.shields.io/badge/pnpm-12.30.1-F69220?style=for-the-badge&labelColor=0f172a" alt="pnpm 12.30.1" /></a>
  &nbsp;
  <a href="https://docs.docker.com/get-started/get-docker/"><img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&labelColor=0f172a" alt="Docker with Compose" /></a>
</p>

<p>
  <sub>ESM is enabled with <code>"type": "module"</code>, and the pnpm version is pinned by <code>packageManager</code> in <code>package.json</code>.</sub>
</p>

</div>

## Quick Start

**1. Start the core infrastructure** (`postgres` and `redis`)

```bash
docker compose up -d
```

**2. Add optional services** with Compose profiles

```bash
# Kafka (Redpanda) + MinIO object storage
docker compose --profile kafka --profile storage up -d

# Multiple profiles at once
docker compose --profile mongo --profile rabbitmq --profile observability up -d
```

**3. Shut it down**

```bash
# Stop core services
docker compose down

# Stop everything, including optional profiles
docker compose --profile "*" down
```

> [!CAUTION]
> Adding `-v` removes named volumes and **resets all data**:
>
> ```bash
> docker compose --profile "*" down -v
> ```

## Infrastructure

Everything is defined in [`docker-compose.yaml`](./docker-compose.yaml).

```mermaid
flowchart LR
    APP(["Your project<br/>ports 4001 to 4100"])

    subgraph CORE["Core: always on"]
        PG[("PostgreSQL<br/>+ pgvector")]
        RD[("Redis")]
    end

    subgraph DATA["Data and search"]
        GEO[("PostGIS")]
        MG[("MongoDB")]
        S3[("MinIO")]
        MS["Meilisearch"]
    end

    subgraph MSG["Messaging and mail"]
        RMQ["RabbitMQ"]
        KF["Redpanda"]
        MP["Mailpit"]
    end

    subgraph OBS["Observability"]
        PR["Prometheus"] --> GF["Grafana"]
        JG["Jaeger"]
    end

    APP --> CORE
    APP -.-> DATA
    APP -.-> MSG
    APP -. traces .-> JG
    PR -. scrapes /metrics .-> APP

    classDef app fill:#1d4ed8,stroke:#38bdf8,color:#ffffff,stroke-width:2px
    class APP app
```

### Core Services <sub>always on</sub>

| Service      | Image                    |  Port  | Notes and credentials                                                                       |
| :----------- | :----------------------- | :----: | :------------------------------------------------------------------------------------------ |
| **postgres** | `pgvector/pgvector:pg16` | `5432` | User / password / DB: `lab` / `lab` / `lab`<br />`wal_level=logical`, `max_connections=300` |
| **redis**    | `redis:7-alpine`         | `6379` | Append-only persistence (`--appendonly yes`)                                                |

### Optional Profiles

<sub>Click a category to expand it.</sub>

<details open>
<summary><b>Databases</b> &nbsp; <code>geo</code> <code>mongo</code></summary>
<br />

| Profile | Service     | Image                    |  Port   | Notes and credentials                                         |
| :------ | :---------- | :----------------------- | :-----: | :------------------------------------------------------------ |
| `geo`   | **postgis** | `postgis/postgis:16-3.4` | `5433`  | User / password / DB: `lab` / `lab` / `geo`                   |
| `mongo` | **mongo**   | `mongo:7`                | `27017` | Single-node replica set `rs0`, auto-initiated via healthcheck |

</details>

<details>
<summary><b>Messaging</b> &nbsp; <code>rabbitmq</code> <code>kafka</code></summary>
<br />

| Profile    | Service              | Image                           |        Ports        | Notes and credentials                                        |
| :--------- | :------------------- | :------------------------------ | :-----------------: | :----------------------------------------------------------- |
| `rabbitmq` | **rabbitmq**         | `rabbitmq:3.13-management`      | `5672`<br />`15672` | AMQP on `5672`<br />Management UI on `15672` (`lab` / `lab`) |
| `kafka`    | **redpanda**         | `redpandadata/redpanda:v24.2.7` |       `19092`       | External Kafka broker at `localhost:19092`                   |
| `kafka`    | **redpanda-console** | `redpandadata/console:v2.7.2`   |       `8080`        | Web UI for Redpanda                                          |

</details>

<details>
<summary><b>Storage, Search and Mail</b> &nbsp; <code>storage</code> <code>search</code> <code>mail</code></summary>
<br />

| Profile   | Service         | Image                        |       Ports        | Notes and credentials                                               |
| :-------- | :-------------- | :--------------------------- | :----------------: | :------------------------------------------------------------------ |
| `storage` | **minio**       | `minio/minio:latest`         | `9000`<br />`9001` | S3 API on `9000`, console on `9001`<br />`lab` / `labsecret123`     |
| `search`  | **meilisearch** | `getmeili/meilisearch:v1.10` |       `7700`       | `MEILI_ENV=development`<br />Master key: `lab_master_key_change_me` |
| `mail`    | **mailpit**     | `axllent/mailpit:latest`     | `1025`<br />`8025` | SMTP on `1025`, web UI on `8025`                                    |

</details>

<details>
<summary><b>Observability</b> &nbsp; <code>observability</code></summary>
<br />

| Profile         | Service        | Image                           |              Ports              | Notes and credentials                                       |
| :-------------- | :------------- | :------------------------------ | :-----------------------------: | :---------------------------------------------------------- |
| `observability` | **jaeger**     | `jaegertracing/all-in-one:1.60` | `16686`<br />`4317`<br />`4318` | UI on `16686`<br />OTLP gRPC on `4317`, OTLP HTTP on `4318` |
| `observability` | **prometheus** | `prom/prometheus:v2.54.1`       |             `9090`              | Scrapes project `/metrics` endpoints                        |
| `observability` | **grafana**    | `grafana/grafana:11.2.0`        |             `3001`              | Maps to container port `3000`<br />`lab` / `lab`            |

</details>

### Web Dashboards

<div align="center">

| [Redpanda Console](http://localhost:8080) | [RabbitMQ](http://localhost:15672) | [MinIO](http://localhost:9001) | [Mailpit](http://localhost:8025) |
| :---------------------------------------: | :--------------------------------: | :----------------------------: | :------------------------------: |
|                  `:8080`                  |              `:15672`              |            `:9001`             |             `:8025`              |

| [Jaeger](http://localhost:16686) | [Prometheus](http://localhost:9090) | [Grafana](http://localhost:3001) | [Meilisearch](http://localhost:7700) |
| :------------------------------: | :---------------------------------: | :------------------------------: | :----------------------------------: |
|             `:16686`             |               `:9090`               |             `:3001`              |               `:7700`                |

</div>

## Observability

[`prometheus.yaml`](./prometheus.yaml) scrapes `/metrics` every `15s` from `host.docker.internal:4001` through `host.docker.internal:4100`, one port per project.

> [!WARNING]
> `docker-compose.yaml` currently mounts `./infra/prometheus.yml:/etc/prometheus/prometheus.yml:ro`.
> Before running `--profile observability`, either:
>
> - change the mount to `./prometheus.yaml:/etc/prometheus/prometheus.yml:ro`, or
> - move `prometheus.yaml` to `infra/prometheus.yml`

## Repository Files

| File                                           | Purpose                                                |
| :--------------------------------------------- | :----------------------------------------------------- |
| [`package.json`](./package.json)               | Package metadata, ESM configuration and `pnpm` version |
| [`docker-compose.yaml`](./docker-compose.yaml) | Local infrastructure stack with optional profiles      |
| [`prometheus.yaml`](./prometheus.yaml)         | Prometheus scrape config for ports `4001` to `4100`    |
| [`.editorconfig`](./.editorconfig)             | Shared editor formatting settings                      |
| [`.gitattributes`](./.gitattributes)           | Line-ending normalization and binary handling          |
| [`.gitignore`](./.gitignore)                   | Ignores `node_modules/` and `.env*` files              |

---

<div align="center">

**Built by [Rajarshi Chakraborty](https://github.com/therajarshichakraborty)**

<sub>Released under the ISC License</sub>

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0f172a,50:1d4ed8,100:38bdf8&height=110&section=footer" width="100%" alt="" />

</div>

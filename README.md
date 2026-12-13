# Docker Compose Task Manager

[![DevSecOps CI](https://github.com/jorgemusin2005-droid/docker-compose-task-manager/actions/workflows/devsecops.yml/badge.svg?branch=main)](https://github.com/jorgemusin2005-droid/docker-compose-task-manager/actions/workflows/devsecops.yml)

A **five-service Kanban board** for practising container deployment and service checks. Create a task, assign a teammate and move it to Done. Then open **Servicios** to see how each part of the stack is responding.

![Task Manager in Spanish with 12 fictional tasks split across pending, in progress and done](docs/screenshots/board.jpg)

[Service checks](docs/screenshots/services.jpg) · [Mobile layout](docs/screenshots/mobile.jpg) · [Integration tests](tests/board.test.mjs) · [Compose file](docker-compose.yml)

## Try it locally

You need Docker with Compose V2. Start in the repository root. In PowerShell, create a local configuration on your first run.

```powershell
Copy-Item .env.example .env
notepad .env
```

Set a unique `POSTGRES_PASSWORD`, save the file, then start the stack. The default binding is `127.0.0.1:80`. If port 80 is busy, set `HTTP_PORT=8081` in `.env` and open [port 8081](http://127.0.0.1:8081/).

```powershell
docker compose config --quiet
docker compose up --build --wait --wait-timeout 120
docker compose ps
```

1. Open [the board](http://127.0.0.1/). A fresh database starts with 12 tasks and four fictional team members. Existing volumes keep their records.
2. Select **Nueva tarea** and enter a title, assignee, status, category and priority. Try the search box, assignee filter and list view.
3. Drag a card to **Completadas**, or open it and change **Estado**. Refresh to check it persisted. Use **Eliminar** to remove your test task.
4. Open **Servicios** and select **Comprobar ahora** for a fresh reading. The page also checks every 30 seconds.

On Linux or macOS, use `cp .env.example .env` and your preferred editor. Stop the stack with `docker compose down` to keep both named volumes. This local demo has **no sign-in or access control**. Use fictional data and keep the port on loopback.

## Architecture

```mermaid
flowchart LR
    Browser --> Nginx["Nginx reverse proxy"]
    Nginx -->|Web| React["React + Vite build"]
    Nginx -->|/api| API["Node.js + Express"]
    API --> DB["PostgreSQL"]
    API --> Cache["Redis"]
```

Only Nginx publishes a host port in the default configuration. PostgreSQL and Redis share an internal network with the API. The optional Adminer profile is disabled by default.

![Service checks through Nginx, including the React page, API, PostgreSQL and Redis](docs/screenshots/services.jpg)

| Design choice | What it protects |
| --- | --- |
| A UUID for each new task request | Retrying a submission with the same key returns the existing task ID. |
| A version on each edit or deletion | A stale change receives HTTP 409. Refresh before editing the latest version. |
| A database revision in each Redis key | A commit changes the key, so an older cached list is no longer served. Unused keys expire after 60 seconds. |
| Separate service checks | The UI reports an unknown database or cache state when it cannot reach the API. |

The browser checks `GET /healthz` and the frontend HTML through Nginx. `GET /api/health` runs `SELECT 1` and `PING`. The internal `/health` endpoint is a process check. The board reads from PostgreSQL when the cache is unavailable after startup.

## Verify the stack

With the stack running and Node.js 22+ installed on the host, run the same integration tests used by the [GitHub Actions workflow](.github/workflows/devsecops.yml). If you changed the port, first set `$env:HTTP_PORT = '8081'` in PowerShell, or `export HTTP_PORT=8081` in a POSIX shell.

```sh
node --test tests/board.test.mjs
```

The suite checks the proxy, web page and dependencies, rejects malformed input, and exercises create, retry, cached read, update, conflict and delete requests through Nginx. It creates its own temporary record and removes it afterwards.

## API at a glance

| Request | Behaviour |
| --- | --- |
| `GET /api/users` | Lists assignees and allowed categories. |
| `GET /api/tasks` | Returns `source`, `data` and a `version` on each task. |
| `POST /api/tasks` | Accepts `title`, `user_id`, `status`, `priority` and `category`. The UI sends a UUID in `Idempotency-Key`. |
| `PUT /api/tasks/:id` | Requires the editable fields and the original `version`. |
| `DELETE /api/tasks/:id` | Expects a JSON body containing the original `version`. |

See the [request examples](tests/board.test.mjs), [schema update](apps/backend/src/board.sql) and [troubleshooting guide](docs/troubleshooting.md).

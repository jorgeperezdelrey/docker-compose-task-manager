# Troubleshooting the local board

Start in the project directory with a local `.env` as described in the [quickstart](../README.md). These examples use port 80. For a different `HTTP_PORT`, include it after `127.0.0.1`.

```powershell
docker compose config --quiet
docker compose ps -a
docker compose logs --tail=80 reverse-proxy backend-api
curl.exe --fail http://127.0.0.1/healthz
curl.exe --fail http://127.0.0.1/api/health
curl.exe --fail http://127.0.0.1/api/tasks
```

| Symptom | First check |
| --- | --- |
| The proxy cannot bind a port | Use a free `HTTP_PORT` in `.env`. Recreate the service with `docker compose up -d reverse-proxy`. |
| The API returns HTTP 502 | Check `backend-api` logs. If a rebuilt service changed address, use `docker compose restart reverse-proxy` to resolve the upstream again. |
| A request returns HTTP 503 | Check `database` logs and credentials. Existing volumes keep their original password. |
| Redis stops after startup | The board can still use PostgreSQL. Read `docker compose logs --tail=80 cache` and check the Services screen. |
| A change returns HTTP 409 | The record changed or was removed. Close the editor, refresh and check the current state before retrying. |
| Fewer than 12 example tasks | The initial data runs once per new PostgreSQL volume. The board keeps existing records between starts. Clear filters before checking. |

A healthy `/api/health` response contains `api`, `postgres` and `redis` set to `true`. The task list contains `data` and a `source` of `postgres` or `redis`. To stop the local board and keep the data, run `docker compose down`.

Do not share `.env`, raw environment dumps or unredacted logs in issues.

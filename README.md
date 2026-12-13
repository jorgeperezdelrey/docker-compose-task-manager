# Docker Compose Task Manager

[![DevSecOps CI](https://github.com/jorgemusin2005-droid/Despliegue-Automatizado-de-Infraestructura-Web-Multicapa-con-Docker/actions/workflows/devsecops.yml/badge.svg?branch=main)](https://github.com/jorgemusin2005-droid/Despliegue-Automatizado-de-Infraestructura-Web-Multicapa-con-Docker/actions/workflows/devsecops.yml)

A sample task manager for practising how to deploy and verify a multi-service application. It runs five services from one Compose file and validates an API request through the same reverse proxy that serves the browser.

## Architecture

```mermaid
flowchart LR
    Browser --> Nginx["Nginx reverse proxy"]
    Nginx -->|UI| React["React frontend"]
    Nginx -->|/api| API["Node.js and Express API"]
    API --> DB["PostgreSQL"]
    API --> Cache["Redis"]
```

The browser connects through Nginx. The API reaches PostgreSQL and Redis over an internal data network and waits for both to pass their health checks.

**Stack** · Docker Compose, Nginx, React, Vite, Node.js, Express, PostgreSQL, Redis and GitHub Actions.

## Quickstart

Requires Git and a recent Docker Compose V2 installation. This example uses PowerShell and the default HTTP port `80`.

```powershell
git clone https://github.com/jorgemusin2005-droid/Despliegue-Automatizado-de-Infraestructura-Web-Multicapa-con-Docker.git
Set-Location Despliegue-Automatizado-de-Infraestructura-Web-Multicapa-con-Docker
Copy-Item .env.example .env
notepad .env
```

Set a unique local `POSTGRES_PASSWORD` in `.env`, save it, and run:

```powershell
docker compose config --quiet
docker compose up --build --wait --wait-timeout 120
docker compose ps
curl.exe --fail http://localhost/api/tasks
```

Open [the local Task Manager](http://localhost/). The API returns JSON with a `data` array, which may be empty on a fresh setup. If port 80 is in use, set `HTTP_PORT=8081` in `.env` and use `http://localhost:8081/` for both URLs.

On macOS or Linux, use `cd`, `cp .env.example .env`, your text editor and `curl`. Stop the stack with `docker compose down`.

## Demo and verification

- [Watch the workflow logs for the five-service startup and API smoke test](https://github.com/jorgemusin2005-droid/Despliegue-Automatizado-de-Infraestructura-Web-Multicapa-con-Docker/actions/runs/48347260043).
- [Read the Compose topology](docker-compose.yml) and [the smoke test](.github/workflows/devsecops.yml).
- To reproduce the demo in the browser, create a sample task, refresh the page, then check the service state with `docker compose ps`.

# LedgerFlow_AI

## Local development

LedgerFlow currently contains the Phase 0 application scaffold. The local database uses PostgreSQL 16 through Docker Compose; the API and web app run directly on Windows for easier development.

### Prerequisites

- Git for Windows
- Node.js 20.9 or newer, with npm
- Python 3.11 or newer
- Docker Desktop for Windows, started with its Linux container engine
- VS Code or another editor that supports TypeScript and Python

The repository was checked with Git 2.51.0, Node.js 24.15.0, npm 11.12.1, Python 3.13.5, Docker CLI 29.10.1 / Compose 5.8.1, and VS Code CLI 1.150.0. No prerequisite software is missing. Docker Desktop must be running with its Linux container engine before Compose commands. PowerShell blocks the `npm.ps1` shim here, so use `npm.cmd`.

If you set up another Windows machine, install [Git for Windows](https://git-scm.com/download/win), [Node.js LTS](https://nodejs.org/en/download), [Python for Windows](https://www.python.org/downloads/windows/), [Docker Desktop](https://www.docker.com/products/docker-desktop/), and [Visual Studio Code](https://code.visualstudio.com/download). Use the Windows installers, add Python to PATH when prompted, and start Docker Desktop with its WSL 2/Linux container engine before running Compose.

### One-time setup

Run these commands in PowerShell from the repository root:

```powershell
Copy-Item .env.example .env
python -m venv apps\api\.venv
.\apps\api\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -e "apps/api[dev]"
Push-Location apps\web
npm.cmd install
Pop-Location
```

`.env.example` contains local-only development credentials. Edit `.env` if needed. Keep real credentials in `.env`; Git ignores it. `DATABASE_URL` must match the PostgreSQL values in the same file.

### Start the database

```powershell
docker compose up -d postgres
docker compose ps
```

Wait until PostgreSQL reports `healthy` before checking the API database endpoint.

### Start the API

In a new PowerShell window, from the repository root:

```powershell
.\apps\api\.venv\Scripts\Activate.ps1
python -m uvicorn --app-dir apps/api app.main:app --reload
```

The basic health endpoint is `http://127.0.0.1:8000/api/v1/health`. The database check is `http://127.0.0.1:8000/api/v1/health/database`.

### Start the web app

In another PowerShell window, from the repository root:

```powershell
Set-Location apps\web
npm.cmd run dev
```

Open `http://localhost:3000`.

### Checks

Run backend checks from the repository root:

```powershell
.\apps\api\.venv\Scripts\Activate.ps1
Set-Location apps\api
pytest
ruff check .
ruff format --check .
```

Run frontend checks from the repository root:

```powershell
Set-Location apps\web
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
```

To verify the environment file is ignored, run `git check-ignore .env`. To stop PostgreSQL and keep its data, run `docker compose down`. To remove the local database volume as well, run `docker compose down -v`.

The PostgreSQL container listens on host port 5433 by default because port 5432 was already occupied during this setup. Change `POSTGRES_PORT` and the port in `DATABASE_URL` together if needed.

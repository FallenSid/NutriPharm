# NutriPharm API

FastAPI application with a repository boundary for catalog and compatibility data. The default repository is empty and demonstration-only. No clinical records are bundled or seeded.

## Local setup

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-dev.txt
$env:API_V1_PREFIX = "/api/v1"
$env:CORS_ORIGINS = "http://localhost:3000"
python -m uvicorn app.main:app --reload
```

The variables in `.env.example` are reference settings; configure them in the process environment or deployment platform. The API serves `GET /health` and versioned application routes under `/api/v1`. Open `/docs` for the generated OpenAPI contract. PostgreSQL is intentionally not connected in this phase; `SQLAlchemy` is declared for the planned persistence phase, while current services use the repository protocol.

## Checks

```powershell
python -m pytest
```

Tests use synthetic catalog and evidence fixtures only. They are not clinical evidence and are never loaded by the normal application repository.

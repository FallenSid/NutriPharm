# NutriPharm API

FastAPI application with a repository boundary for catalog and compatibility data. In development mode, a small catalogue of medicine and food names is loaded into memory for UI testing. It contains no clinical records or interaction rules. Production and other non-development modes keep an empty repository by default.

## Local setup

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-dev.txt
$env:API_V1_PREFIX = "/api/v1"
$env:APP_ENV = "development"
$env:CORS_ORIGINS = "http://localhost:3000"
python -m uvicorn app.main:app --reload
```

The variables in `.env.example` are reference settings; configure them in the process environment or deployment platform. `APP_ENV=development` loads the in-memory development catalogue. Any other value, including the default when unset, leaves the catalogue empty. The API serves `GET /health` and versioned application routes under `/api/v1`. Open `/docs` for the generated OpenAPI contract. PostgreSQL is intentionally not connected in this phase; `SQLAlchemy` is declared for the planned persistence phase, while current services use the repository protocol.

For the Next.js client, keep demo mode for standalone operation or set `NEXT_PUBLIC_DATA_MODE=api` and `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1`. Restart the Next.js process after changing these public environment variables. The API permits the default frontend origin `http://localhost:3000`; set `CORS_ORIGINS` to the deployed frontend origin when hosting elsewhere.

## Checks

```powershell
python -m pytest
```

Tests use synthetic catalog and evidence fixtures only. They are not clinical evidence and are never loaded by the normal application repository. Development catalogue entries are separate from the interaction-rule collection; combinations without a verified rule return insufficient data.

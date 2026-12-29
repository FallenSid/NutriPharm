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

The variables in `.env.example` are reference settings; configure them in the process environment or deployment platform. `APP_ENV=development` with `CATALOG_BACKEND=memory` loads the in-memory development catalogue. `CATALOG_BACKEND=postgres` selects the PostgreSQL repository and requires `DATABASE_URL` in `postgresql+psycopg://` form. PostgreSQL selection never creates tables or seeds records at application startup; apply reviewed Alembic migrations separately. The default repository remains in-memory, and non-development memory mode is empty. The API serves `GET /health` and versioned application routes under `/api/v1`. Open `/docs` for the generated OpenAPI contract.

For the Next.js client, keep demo mode for standalone operation or set `NEXT_PUBLIC_DATA_MODE=api` and `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1`. Restart the Next.js process after changing these public environment variables. The API permits the default frontend origin `http://localhost:3000`; set `CORS_ORIGINS` to the deployed frontend origin when hosting elsewhere.

## Checks

```powershell
python -m pytest
```

PostgreSQL integration tests run only when `NUTRIPHARM_TEST_DATABASE_URL` is set to a disposable database whose name begins with `nutripharm_test_`. Run the Alembic migration against that database first. Tests use synthetic catalogue fixtures with no interaction or evidence rows; they are not clinical evidence. Development catalogue entries remain separate from the interaction-rule collection, and combinations without a verified rule return insufficient data.

Alembic uses the historical baseline revision ID `0001`, reconciled against `nutripharm_pre_stage1.dump`. The dump has no interaction, source, or evidence rows. Do not apply this baseline to an existing database unless its complete schema has been checked against the archive; Alembic's version marker alone cannot detect schema drift.

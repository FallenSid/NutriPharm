from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError

from app.api.router import api_router
from app.api.routes.health import router as health_router
from app.core.config import Settings
from app.core.errors import ApiError
from app.db.session import make_engine, make_session_factory
from app.repositories.base import CatalogRepository
from app.repositories.memory import InMemoryCatalogRepository
from app.repositories.postgres import PostgresCatalogRepository
from app.repositories.development_catalog import make_development_repository


def create_app(
    repository: CatalogRepository | None = None,
    settings: Settings | None = None,
) -> FastAPI:
    config = settings or Settings.from_environment()
    catalog_backend = config.catalog_backend.strip().casefold()
    if catalog_backend not in {"memory", "postgres"}:
        raise ValueError("CATALOG_BACKEND must be 'memory' or 'postgres'.")

    engine = None
    if repository is not None:
        selected_repository = repository
    elif catalog_backend == "postgres":
        if not config.database_url:
            raise ValueError("DATABASE_URL is required when CATALOG_BACKEND=postgres.")
        engine = make_engine(config.database_url)
        selected_repository = PostgresCatalogRepository(make_session_factory(engine))
    elif config.app_env == "development":
        selected_repository = make_development_repository()
    else:
        selected_repository = InMemoryCatalogRepository()

    @asynccontextmanager
    async def lifespan(_: FastAPI):
        try:
            yield
        finally:
            if engine is not None:
                engine.dispose()

    application = FastAPI(title=config.app_name, version="1.0.0", lifespan=lifespan)
    application.state.repository = selected_repository
    application.state.engine = engine
    application.add_middleware(
        CORSMiddleware,
        allow_origins=list(config.cors_origins),
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Accept", "Content-Type"],
    )

    @application.exception_handler(ApiError)
    async def handle_api_error(_: Request, error: ApiError) -> JSONResponse:
        return JSONResponse(
            status_code=error.status_code,
            content={"error": {"code": error.code, "message": error.message, "details": []}},
        )

    @application.exception_handler(RequestValidationError)
    async def handle_validation_error(_: Request, error: RequestValidationError) -> JSONResponse:
        details = [
            {"loc": list(item["loc"]), "msg": item["msg"], "type": item["type"]}
            for item in error.errors()
        ]
        return JSONResponse(
            status_code=422,
            content={
                "error": {
                    "code": "request_validation_error",
                    "message": "The request did not match the API contract.",
                    "details": details,
                }
            },
        )

    @application.exception_handler(SQLAlchemyError)
    async def handle_database_error(_: Request, error: SQLAlchemyError) -> JSONResponse:
        # Keep driver details and DSN credentials out of responses and logs.
        del error
        return JSONResponse(
            status_code=503,
            content={
                "error": {
                    "code": "database_unavailable",
                    "message": "The catalogue database is temporarily unavailable.",
                    "details": [],
                }
            },
        )

    application.include_router(health_router)
    application.include_router(api_router, prefix=config.api_prefix)
    return application


app = create_app()

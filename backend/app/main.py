from __future__ import annotations

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.router import api_router
from app.api.routes.health import router as health_router
from app.core.config import Settings
from app.core.errors import ApiError
from app.repositories.base import CatalogRepository
from app.repositories.memory import InMemoryCatalogRepository
from app.repositories.development_catalog import make_development_repository


def create_app(
    repository: CatalogRepository | None = None,
    settings: Settings | None = None,
) -> FastAPI:
    config = settings or Settings.from_environment()
    application = FastAPI(title=config.app_name, version="1.0.0")
    if repository is not None:
        application.state.repository = repository
    elif config.app_env == "development":
        application.state.repository = make_development_repository()
    else:
        application.state.repository = InMemoryCatalogRepository()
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

    application.include_router(health_router)
    application.include_router(api_router, prefix=config.api_prefix)
    return application


app = create_app()

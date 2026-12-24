from __future__ import annotations

from fastapi import Request

from app.repositories.base import CatalogRepository


def get_repository(request: Request) -> CatalogRepository:
    return request.app.state.repository

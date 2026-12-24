from fastapi import APIRouter, Depends

from app.api.dependencies import get_repository
from app.repositories.base import CatalogRepository
from app.schemas.compatibility import CompatibilityCheckRequest, CompatibilityCheckResponse
from app.services.compatibility import CompatibilityService

router = APIRouter(prefix="/compatibility", tags=["compatibility"])


@router.post("/check", response_model=CompatibilityCheckResponse)
def check_compatibility(
    payload: CompatibilityCheckRequest,
    repository: CatalogRepository = Depends(get_repository),
) -> CompatibilityCheckResponse:
    return CompatibilityService(repository).check(payload)

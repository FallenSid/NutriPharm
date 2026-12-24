from fastapi import APIRouter

router = APIRouter(tags=["health"])


@router.get("/health", summary="Check API process health")
def health() -> dict[str, object]:
    return {"ok": True, "service": "nutripharm-api"}

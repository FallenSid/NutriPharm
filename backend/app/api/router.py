from fastapi import APIRouter

from app.api.routes.compatibility import router as compatibility_router
from app.api.routes.foods import router as foods_router
from app.api.routes.medicines import router as medicines_router

api_router = APIRouter()
api_router.include_router(medicines_router)
api_router.include_router(foods_router)
api_router.include_router(compatibility_router)

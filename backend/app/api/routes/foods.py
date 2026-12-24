from fastapi import APIRouter, Depends, Path, Query

from app.api.dependencies import get_repository
from app.repositories.base import CatalogRepository
from app.schemas.catalog import FoodCategoryItem, FoodDetail, FoodSearchItem
from app.schemas.common import DataEnvelope, ListEnvelope, ListMeta
from app.services.catalog import CatalogService, UI_TO_API_CATEGORY

router = APIRouter(prefix="/foods", tags=["foods"])


@router.get("/categories", response_model=DataEnvelope[list[FoodCategoryItem]])
def get_food_categories(
    repository: CatalogRepository = Depends(get_repository),
) -> DataEnvelope[list[FoodCategoryItem]]:
    categories = [
        FoodCategoryItem(value=value, label=label, food_count=count)
        for value, label, count in CatalogService(repository).food_categories()
    ]
    return DataEnvelope(data=categories)


@router.get("/search", response_model=ListEnvelope[FoodSearchItem])
def search_foods(
    q: str = Query(default="", max_length=100),
    limit: int = Query(default=100, ge=1, le=100),
    category: str | None = Query(default=None, max_length=40),
    repository: CatalogRepository = Depends(get_repository),
) -> ListEnvelope[FoodSearchItem]:
    foods = CatalogService(repository).search_foods(q, category, limit)
    data = [
        FoodSearchItem(
            id=food.id,
            name=food.name,
            category=UI_TO_API_CATEGORY[food.category],
            aliases=list(food.aliases),
        )
        for food in foods
    ]
    return ListEnvelope(data=data, meta=ListMeta(count=len(data), limit=limit, query=q.strip() or None))


@router.get("/{food_id}", response_model=DataEnvelope[FoodDetail])
def get_food(
    food_id: int = Path(gt=0),
    repository: CatalogRepository = Depends(get_repository),
) -> DataEnvelope[FoodDetail]:
    food = CatalogService(repository).get_food(food_id)
    detail = FoodDetail(
        id=food.id,
        name=food.name,
        category=UI_TO_API_CATEGORY[food.category],
        aliases=list(food.aliases),
        description=food.description,
        typical_ingredients=list(food.typical_ingredients),
        variation_notes=food.variation_notes,
    )
    return DataEnvelope(data=detail)

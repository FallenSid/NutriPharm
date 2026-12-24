from fastapi import APIRouter, Depends, Path, Query

from app.api.dependencies import get_repository
from app.repositories.base import CatalogRepository
from app.schemas.catalog import BrandItem, IngredientItem, MedicineDetail, MedicineSearchItem
from app.schemas.common import DataEnvelope, ListEnvelope, ListMeta
from app.services.catalog import CatalogService

router = APIRouter(prefix="/medicines", tags=["medicines"])


@router.get("/search", response_model=ListEnvelope[MedicineSearchItem])
def search_medicines(
    q: str = Query(default="", max_length=100),
    limit: int = Query(default=8, ge=1, le=100),
    repository: CatalogRepository = Depends(get_repository),
) -> ListEnvelope[MedicineSearchItem]:
    matches = CatalogService(repository).search_medicines(q, limit)
    data = [
        MedicineSearchItem(
            id=match.medicine.id,
            name=match.medicine.generic_name,
            generic_name=match.medicine.generic_name,
            brand_names=list(match.medicine.brands),
            active_ingredients=list(match.medicine.active_ingredients),
            matched_on=(
                {"field": "brand_name", "value": match.matched_brand}
                if match.matched_brand
                else None
            ),
        )
        for match in matches
    ]
    return ListEnvelope(data=data, meta=ListMeta(count=len(data), limit=limit, query=q.strip() or None))


@router.get("/{medicine_id}", response_model=DataEnvelope[MedicineDetail])
def get_medicine(
    medicine_id: int = Path(gt=0),
    repository: CatalogRepository = Depends(get_repository),
) -> DataEnvelope[MedicineDetail]:
    medicine = CatalogService(repository).get_medicine(medicine_id)
    detail = MedicineDetail(
        id=medicine.id,
        name=medicine.generic_name,
        generic_name=medicine.generic_name,
        drug_class=medicine.drug_class,
        brands=[BrandItem(brand_name=brand) for brand in medicine.brands],
        active_ingredients=[IngredientItem(name=name) for name in medicine.active_ingredients],
    )
    return DataEnvelope(data=detail)

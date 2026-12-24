from __future__ import annotations

from typing import Generic, TypeVar

from pydantic import BaseModel, ConfigDict, Field

T = TypeVar("T")


class ApiModel(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)


class DataEnvelope(ApiModel, Generic[T]):
    data: T


class ListMeta(ApiModel):
    count: int = Field(ge=0)
    limit: int = Field(ge=1)
    query: str | None


class ListEnvelope(ApiModel, Generic[T]):
    data: list[T]
    meta: ListMeta


class ErrorDetail(ApiModel):
    location: list[str | int] = Field(alias="loc")
    message: str = Field(alias="msg")
    error_type: str = Field(alias="type")


class ErrorBody(ApiModel):
    code: str
    message: str
    details: list[ErrorDetail] = Field(default_factory=list)


class ErrorEnvelope(ApiModel):
    error: ErrorBody

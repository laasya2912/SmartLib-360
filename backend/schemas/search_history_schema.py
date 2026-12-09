
from pydantic import BaseModel, Field
from typing import Optional


class SearchHistoryCreate(BaseModel):
    student_id: Optional[str] = None
    search_query: str = Field(min_length=1, max_length=200)


class SearchHistoryResponse(BaseModel):
    id: str
    student_id: Optional[str] = None
    search_query: str
    searched_at: str

from pydantic import BaseModel, Field
from typing import Optional


class RackCreate(BaseModel):
    rack_name: str = Field(min_length=1, max_length=100)
    branch_id: str = Field(min_length=1)
    location: Optional[str] = None


class RackResponse(BaseModel):
    id: str
    rack_name: str
    branch_id: str
    location: Optional[str] = None
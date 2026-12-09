
from pydantic import BaseModel, Field
from typing import Optional


class BranchCreate(BaseModel):
    branch_name: str = Field(min_length=2, max_length=100)
    description: Optional[str] = None


class BranchResponse(BaseModel):
    id: str
    branch_name: str
    description: Optional[str] = None


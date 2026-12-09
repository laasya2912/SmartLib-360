from pydantic import BaseModel, Field
from typing import Literal


class BookCopyCreate(BaseModel):
    book_id: str = Field(min_length=1)
    rack_id: str = Field(min_length=1)
    accession_number: str = Field(min_length=1, max_length=50)
    shelf: str = Field(min_length=1)
    status: Literal["available", "issued"] = "available"


class BookCopyResponse(BaseModel):
    id: str
    book_id: str
    branch_id: str
    rack_id: str
    accession_number: str
    shelf: str
    status: Literal["available", "issued"]

from pydantic import BaseModel, Field
from typing import Optional


class BookCreate(BaseModel):
    isbn: str = Field(min_length=1, max_length=20)
    title: str = Field(min_length=1, max_length=200)
    author: str = Field(min_length=1, max_length=100)
    publisher: Optional[str] = None
    category: str = Field(min_length=1, max_length=100)
    description: Optional[str] = None
    keywords: list[str] = Field(default_factory=list)


class BookResponse(BaseModel):
    id: str
    isbn: str
    title: str
    author: str
    publisher: Optional[str] = None
    category: str
    description: Optional[str] = None
    keywords: list[str] = Field(default_factory=list)

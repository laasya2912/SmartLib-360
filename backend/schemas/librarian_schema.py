
from pydantic import BaseModel, EmailStr, Field


class LibrarianCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LibrarianLogin(BaseModel):
    email: EmailStr
    password: str


class LibrarianResponse(BaseModel):
    id: str
    name: str
    email: EmailStr
    is_active: bool


class LibrarianTokenResponse(BaseModel):
    access_token: str
    token_type: str
    librarian_id: str
    name: str

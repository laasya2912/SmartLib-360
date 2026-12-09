
from pydantic import BaseModel, EmailStr, Field


class StudentCreate(BaseModel):
    student_id: str = Field(min_length=1, max_length=30)
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    department: str
    year: int = Field(ge=1, le=5)


class StudentLogin(BaseModel):
    email: EmailStr
    password: str


class StudentResponse(BaseModel):
    student_id: str
    name: str
    email: EmailStr
    department: str
    year: int


class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    student_id: str
    name: str

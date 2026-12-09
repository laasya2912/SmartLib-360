from pydantic import BaseModel, Field


class BookmarkCreate(BaseModel):
    book_id: str = Field(min_length=1)


class BookmarkResponse(BaseModel):
    id: str
    student_id: str
    book_id: str
    bookmarked_at: str
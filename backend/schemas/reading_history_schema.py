from pydantic import BaseModel, Field


class ReadingHistoryCreate(BaseModel):
    book_id: str = Field(min_length=1)


class ReadingHistoryResponse(BaseModel):
    id: str
    student_id: str
    book_id: str
    viewed_at: str
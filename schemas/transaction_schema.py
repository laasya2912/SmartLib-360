
from pydantic import BaseModel, Field
from typing import Optional


class IssueBookRequest(BaseModel):
    student_id: str = Field(min_length=1, max_length=30)
    book_copy_id: str = Field(min_length=1)


class ReturnBookRequest(BaseModel):
    transaction_id: str = Field(min_length=1)


class TransactionResponse(BaseModel):
    id: str
    student_id: str
    book_copy_id: str
    issue_date: str
    due_date: str
    return_date: Optional[str] = None
    status: str

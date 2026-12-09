from pydantic import BaseModel, Field
from typing import Optional


class AIChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    session_id: Optional[str] = None


class AIChatResponse(BaseModel):
    session_id: str
    question: str
    answer: str
    created_at: str
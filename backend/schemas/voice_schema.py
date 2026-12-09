from pydantic import BaseModel, Field
from typing import Optional


class VoiceRequest(BaseModel):
    recognized_text: str = Field(min_length=1, max_length=2000)
    session_id: Optional[str] = None


class VoiceResponse(BaseModel):
    session_id: str
    recognized_text: str
    response_text: str
    speak_response: bool = True
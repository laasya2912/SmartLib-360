from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime, timezone
from uuid import uuid4

from database import (
    books_collection,
    ai_chat_history_collection
)
from schemas.voice_schema import VoiceRequest
from utils.auth import get_current_student
from services.gemini_service import generate_ai_response

router = APIRouter(
    prefix="/api/voice",
    tags=["Voice Assistant"]
)


@router.post("/query")
def voice_query(
    request: VoiceRequest,
    current_user: dict = Depends(get_current_student)
):
    student_id = current_user["student_id"]
    session_id = request.session_id or str(uuid4())

    previous_messages = list(
        ai_chat_history_collection.find({
            "student_id": student_id,
            "session_id": session_id
        }).sort("created_at", 1).limit(10)
    )

    if request.session_id and not previous_messages:
        raise HTTPException(
            status_code=404,
            detail="Chat session not found"
        )

    prompt = f"""
You are the SmartLib 360 voice library assistant.

Answer the student's question clearly and naturally.
Keep responses concise because they will be spoken aloud.

Use the MongoDB book information below.
Never invent book titles or authors.

AVAILABLE BOOKS:
{[
    {
        "title": book.get("title"),
        "author": book.get("author"),
        "category": book.get("category")
    }
    for book in books_collection.find().limit(100)
]}

PREVIOUS CONVERSATION:
{[
    f"{message['role']}: {message['message']}"
    for message in previous_messages
]}

STUDENT QUESTION:
{request.recognized_text}
"""

    try:
        answer = generate_ai_response(prompt)
    except RuntimeError:
        raise HTTPException(
            status_code=503,
            detail="Voice assistant is temporarily unavailable"
        )

    now = datetime.now(timezone.utc)

    ai_chat_history_collection.insert_many([
        {
            "student_id": student_id,
            "session_id": session_id,
            "role": "user",
            "message": request.recognized_text,
            "created_at": now
        },
        {
            "student_id": student_id,
            "session_id": session_id,
            "role": "assistant",
            "message": answer,
            "created_at": now
        }
    ])

    return {
        "session_id": session_id,
        "recognized_text": request.recognized_text,
        "response_text": answer,
        "speak_response": True
    }
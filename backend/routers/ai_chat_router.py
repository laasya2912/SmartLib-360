
from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime, timezone
from uuid import uuid4
import re

from database import (
    books_collection,
    ai_chat_history_collection
)
from schemas.ai_chat_schema import AIChatRequest
from utils.auth import get_current_student
from services.gemini_service import generate_ai_response


router = APIRouter(
    prefix="/api/ai",
    tags=["AI Library Assistant"]
)


STOP_WORDS = {
    "a", "an", "the", "is", "are", "was", "were",
    "am", "i", "me", "my", "you", "your", "we",
    "our", "can", "could", "would", "should",
    "do", "does", "did", "please", "help", "find",
    "search", "show", "tell", "give", "recommend",
    "recommendation", "suggest", "some", "any",
    "for", "of", "in", "on", "to", "with", "and",
    "or", "about", "what", "which", "who", "how",
    "book", "books", "me"
}


def find_matching_books(message: str):

    words = re.findall(r"[a-zA-Z0-9]+", message.lower())

    keywords = list({
        word for word in words
        if len(word) >= 3 and word not in STOP_WORDS
    })

    if not keywords:
        return []

    search_conditions = []

    for keyword in keywords:
        pattern = re.escape(keyword)

        search_conditions.extend([
            {"title": {"$regex": pattern, "$options": "i"}},
            {"author": {"$regex": pattern, "$options": "i"}},
            {"category": {"$regex": pattern, "$options": "i"}},
            {"description": {"$regex": pattern, "$options": "i"}},
            {"keywords": {"$regex": pattern, "$options": "i"}}
        ])

    books = list(
        books_collection.find({
            "$or": search_conditions
        }).limit(50)
    )

    def calculate_score(book):

        title = book.get("title", "").lower()
        author = book.get("author", "").lower()
        category = book.get("category", "").lower()
        description = book.get("description", "").lower()
        book_keywords = " ".join(book.get("keywords", [])).lower()

        score = 0

        for keyword in keywords:

            if keyword in title:
                score += 4

            if keyword in author:
                score += 3

            if keyword in book_keywords:
                score += 3

            if keyword in category:
                score += 2

            if keyword in description:
                score += 1

        return score

    books.sort(
        key=calculate_score,
        reverse=True
    )

    return books[:10]


@router.post("/chat")
def chat_with_ai(
    request: AIChatRequest,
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

    matching_books = find_matching_books(request.message)

    book_context = []

    for book in matching_books:
        book_context.append({
            "title": book.get("title"),
            "author": book.get("author"),
            "category": book.get("category"),
            "description": book.get("description")
        })

    conversation_context = []

    for message in previous_messages:
        conversation_context.append(
            f"{message['role']}: {message['message']}"
        )

    prompt = f"""
You are SmartLib 360, an AI library assistant.

Help students with library-related questions,
book searches, reading suggestions, and explanations.

IMPORTANT RULES:
1. Use supplied database information for available books.
2. Never invent book titles, authors, or availability.
3. If no relevant books are found, say so clearly.
4. You may answer general educational questions.
5. Keep answers clear and student-friendly.
6. Explain briefly why recommended books are relevant.

BOOKS FOUND IN THE DATABASE:
{book_context}

PREVIOUS CONVERSATION:
{conversation_context}

STUDENT'S CURRENT QUESTION:
{request.message}
"""

    try:
        answer = generate_ai_response(prompt)

    except RuntimeError:
        raise HTTPException(
            status_code=503,
            detail="AI assistant is temporarily unavailable"
        )

    now = datetime.now(timezone.utc)

    ai_chat_history_collection.insert_many([
        {
            "student_id": student_id,
            "session_id": session_id,
            "role": "user",
            "message": request.message,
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
        "question": request.message,
        "answer": answer,
        "created_at": now.isoformat(),
        "books_found": len(matching_books)
    }


@router.get("/history")
def get_chat_history(
    current_user: dict = Depends(get_current_student)
):

    student_id = current_user["student_id"]

    messages = list(
        ai_chat_history_collection.find(
            {"student_id": student_id}
        ).sort("created_at", -1).limit(100)
    )

    messages.reverse()

    history = []

    for message in messages:
        history.append({
            "session_id": message.get("session_id"),
            "role": message.get("role"),
            "message": message.get("message"),
            "created_at": message.get("created_at").isoformat()
        })

    return {
        "student_id": student_id,
        "total_messages": len(history),
        "history": history
    }

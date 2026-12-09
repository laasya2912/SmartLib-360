from fastapi import APIRouter, HTTPException, Depends
from bson import ObjectId
from datetime import datetime, timezone

from database import reading_history_collection, books_collection
from schemas.reading_history_schema import ReadingHistoryCreate
from utils.auth import get_current_student

router = APIRouter(
    prefix="/api/reading-history",
    tags=["Reading History"]
)


@router.post("/")
def add_reading_history(
    history: ReadingHistoryCreate,
    current_user: dict = Depends(get_current_student)
):
    student_id = current_user["student_id"]

    if not ObjectId.is_valid(history.book_id):
        raise HTTPException(status_code=400, detail="Invalid book ID")

    book = books_collection.find_one({
        "_id": ObjectId(history.book_id)
    })

    if not book:
        raise HTTPException(status_code=404, detail="Book not found")

    history_data = {
        "student_id": student_id,
        "book_id": history.book_id,
        "viewed_at": datetime.now(timezone.utc)
    }

    result = reading_history_collection.insert_one(history_data)

    return {
        "message": "Reading history saved successfully",
        "history_id": str(result.inserted_id)
    }


@router.get("/")
def get_reading_history(
    current_user: dict = Depends(get_current_student)
):
    student_id = current_user["student_id"]

    history = list(
        reading_history_collection.find(
            {"student_id": student_id}
        ).sort("viewed_at", -1).limit(50)
    )

    result = []

    for item in history:
        book = None

        if ObjectId.is_valid(item["book_id"]):
            book = books_collection.find_one({
                "_id": ObjectId(item["book_id"])
            })

        result.append({
            "id": str(item["_id"]),
            "student_id": student_id,
            "book_id": item["book_id"],
            "viewed_at": item["viewed_at"].isoformat(),
            "book": {
                "title": book.get("title"),
                "author": book.get("author"),
                "category": book.get("category")
            } if book else None
        })

    return result


@router.delete("/")
def clear_reading_history(
    current_user: dict = Depends(get_current_student)
):
    student_id = current_user["student_id"]

    result = reading_history_collection.delete_many({
        "student_id": student_id
    })

    return {
        "message": "Reading history cleared successfully",
        "deleted_count": result.deleted_count
    }
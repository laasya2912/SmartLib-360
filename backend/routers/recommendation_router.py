
from fastapi import APIRouter, Depends, Query

from database import (
    search_history_collection,
    books_collection
)
from utils.auth import get_current_student

router = APIRouter(
    prefix="/api/recommendations",
    tags=["Recommendations"]
)


@router.get("/")
def get_recommendations(
    limit: int = Query(5, ge=1, le=20),
    current_user: dict = Depends(get_current_student)
):

    student_id = current_user.get("student_id")

    history = list(
        search_history_collection.find({
            "student_id": student_id
        }).sort("searched_at", -1)
    )

    categories = []

    for item in history:

        query = item["search_query"]

        matching_books = books_collection.find({
            "$or": [
                {"title": {"$regex": query, "$options": "i"}},
                {"author": {"$regex": query, "$options": "i"}},
                {"category": {"$regex": query, "$options": "i"}},
                {"keywords": {"$regex": query, "$options": "i"}}
            ]
        })

        for book in matching_books:
            if book["category"] not in categories:
                categories.append(book["category"])

    if categories:
        recommended_books = list(
            books_collection.find({
                "category": {"$in": categories}
            }).limit(limit)
        )
    else:
        recommended_books = list(
            books_collection.find().limit(limit)
        )

    result = []

    for book in recommended_books:
        result.append({
            "id": str(book["_id"]),
            "title": book["title"],
            "author": book["author"],
            "category": book["category"],
            "description": book.get("description")
        })

    return {
        "student_id": student_id,
        "recommendations": result
    }

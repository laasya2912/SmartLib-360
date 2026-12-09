
from fastapi import APIRouter, Depends

from datetime import datetime, timezone

from database import search_history_collection
from schemas.search_history_schema import SearchHistoryCreate
from utils.auth import get_current_student

router = APIRouter(
    prefix="/api/search-history",
    tags=["Search History"]
)


# Save a student's search
@router.post("/")
def save_search(
    search: SearchHistoryCreate,
    current_user: dict = Depends(get_current_student)
):

    student_id = current_user.get("student_id")

    search_data = {
        "student_id": student_id,
        "search_query": search.search_query,
        "searched_at": datetime.now(timezone.utc)
    }

    result = search_history_collection.insert_one(search_data)

    return {
        "message": "Search saved successfully",
        "search_id": str(result.inserted_id)
    }


# Get the logged-in student's search history
@router.get("/")
def get_search_history(
    current_user: dict = Depends(get_current_student)
):

    student_id = current_user.get("student_id")

    history = list(
        search_history_collection.find({
            "student_id": student_id
        }).sort("searched_at", -1)
    )

    result = []

    for item in history:
        result.append({
            "id": str(item["_id"]),
            "student_id": item["student_id"],
            "search_query": item["search_query"],
            "searched_at": item["searched_at"].isoformat()
        })

    return result

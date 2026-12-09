from fastapi import APIRouter, HTTPException, Depends
from bson import ObjectId
from datetime import datetime, timezone

from database import bookmarks_collection, books_collection
from schemas.bookmark_schema import BookmarkCreate
from utils.auth import get_current_student

router = APIRouter(
    prefix="/api/bookmarks",
    tags=["Bookmarks"]
)


@router.post("/")
def add_bookmark(
    bookmark: BookmarkCreate,
    current_user: dict = Depends(get_current_student)
):
    student_id = current_user["student_id"]

    if not ObjectId.is_valid(bookmark.book_id):
        raise HTTPException(status_code=400, detail="Invalid book ID")

    book = books_collection.find_one({
        "_id": ObjectId(bookmark.book_id)
    })

    if not book:
        raise HTTPException(status_code=404, detail="Book not found")

    existing = bookmarks_collection.find_one({
        "student_id": student_id,
        "book_id": bookmark.book_id
    })

    if existing:
        raise HTTPException(status_code=400, detail="Book already bookmarked")

    bookmark_data = {
        "student_id": student_id,
        "book_id": bookmark.book_id,
        "bookmarked_at": datetime.now(timezone.utc)
    }

    result = bookmarks_collection.insert_one(bookmark_data)

    return {
        "message": "Book bookmarked successfully",
        "bookmark_id": str(result.inserted_id)
    }


@router.get("/")
def get_bookmarks(
    current_user: dict = Depends(get_current_student)
):
    student_id = current_user["student_id"]

    bookmarks = list(
        bookmarks_collection.find(
            {"student_id": student_id}
        ).sort("bookmarked_at", -1)
    )

    result = []

    for bookmark in bookmarks:
        book = None

        if ObjectId.is_valid(bookmark["book_id"]):
            book = books_collection.find_one({
                "_id": ObjectId(bookmark["book_id"])
            })

        result.append({
            "id": str(bookmark["_id"]),
            "student_id": student_id,
            "book_id": bookmark["book_id"],
            "bookmarked_at": bookmark["bookmarked_at"].isoformat(),
            "book": {
                "title": book.get("title"),
                "author": book.get("author"),
                "category": book.get("category")
            } if book else None
        })

    return result


@router.delete("/{book_id}")
def remove_bookmark(
    book_id: str,
    current_user: dict = Depends(get_current_student)
):
    student_id = current_user["student_id"]

    result = bookmarks_collection.delete_one({
        "student_id": student_id,
        "book_id": book_id
    })

    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Bookmark not found")

    return {"message": "Bookmark removed successfully"}
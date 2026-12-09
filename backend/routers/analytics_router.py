
from fastapi import APIRouter, Depends
from bson import ObjectId

from database import (
    students_collection,
    books_collection,
    book_copies_collection,
    transactions_collection
)

from utils.auth import get_current_librarian

router = APIRouter(
    prefix="/api/analytics",
    tags=["Library Analytics"]
)


# Get library statistics - Librarian only
@router.get("/")
def get_library_analytics(
    current_user: dict = Depends(get_current_librarian)
):

    total_students = students_collection.count_documents({})
    total_books = books_collection.count_documents({})
    total_copies = book_copies_collection.count_documents({})

    available_copies = book_copies_collection.count_documents({
        "status": "available"
    })

    issued_copies = book_copies_collection.count_documents({
        "status": "issued"
    })

    total_transactions = transactions_collection.count_documents({})

    popular_books = list(
        transactions_collection.aggregate([
            {
                "$group": {
                    "_id": "$book_copy_id",
                    "issue_count": {"$sum": 1}
                }
            },
            {"$sort": {"issue_count": -1}},
            {"$limit": 5}
        ])
    )

    popular_books_list = []

    for item in popular_books:

        if not ObjectId.is_valid(item["_id"]):
            continue

        copy = book_copies_collection.find_one({
            "_id": ObjectId(item["_id"])
        })

        if copy and ObjectId.is_valid(copy.get("book_id", "")):

            book = books_collection.find_one({
                "_id": ObjectId(copy["book_id"])
            })

            if book:
                popular_books_list.append({
                    "title": book["title"],
                    "author": book["author"],
                    "issue_count": item["issue_count"]
                })

    return {
        "total_students": total_students,
        "total_books": total_books,
        "total_book_copies": total_copies,
        "available_copies": available_copies,
        "issued_copies": issued_copies,
        "total_transactions": total_transactions,
        "popular_books": popular_books_list
    }

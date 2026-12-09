from fastapi import APIRouter, HTTPException
from bson import ObjectId

from database import (
    books_collection,
    book_copies_collection,
    branches_collection,
    racks_collection
)

router = APIRouter(
    prefix="/api/navigation",
    tags=["Book Navigation"]
)


@router.get("/{book_id}")
def navigate_to_book(book_id: str):

    if not ObjectId.is_valid(book_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid book ID"
        )

    book = books_collection.find_one({
        "_id": ObjectId(book_id)
    })

    if not book:
        raise HTTPException(
            status_code=404,
            detail="Book not found"
        )

    copies = list(book_copies_collection.find({
        "book_id": book_id
    }))

    locations = []

    for copy in copies:
        rack_id = copy.get("rack_id")
        branch_id = copy.get("branch_id")

        rack = None
        branch = None

        if rack_id and ObjectId.is_valid(rack_id):
            rack = racks_collection.find_one({
                "_id": ObjectId(rack_id)
            })

        if branch_id and ObjectId.is_valid(branch_id):
            branch = branches_collection.find_one({
                "_id": ObjectId(branch_id)
            })

        locations.append({
            "copy_id": str(copy["_id"]),
            "accession_number": copy.get("accession_number"),
            "branch": branch.get("branch_name") if branch else None,
            "branch_id": branch_id,
            "rack": rack.get("rack_name") if rack else None,
            "rack_id": rack_id,
            "shelf": copy.get("shelf"),
            "status": copy.get("status")
        })

    return {
        "book_id": str(book["_id"]),
        "title": book.get("title"),
        "author": book.get("author"),
        "category": book.get("category"),
        "total_copies": len(copies),
        "available_copies": sum(
            1 for copy in copies
            if copy.get("status") == "available"
        ),
        "locations": locations
    }
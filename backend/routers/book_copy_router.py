from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import FileResponse
from bson import ObjectId
import os

from database import (
    books_collection,
    book_copies_collection,
    racks_collection
)
from schemas.book_copy_schema import BookCopyCreate
from utils.auth import get_current_librarian, get_current_student
from utils.qr_generator import generate_book_qr

router = APIRouter(
    prefix="/api/book-copies",
    tags=["Book Copies"]
)


# Add physical book copy - Librarian only
@router.post("/")
def add_book_copy(
    copy: BookCopyCreate,
    current_user: dict = Depends(get_current_librarian)
):
    if not ObjectId.is_valid(copy.book_id):
        raise HTTPException(status_code=400, detail="Invalid book ID")

    if not ObjectId.is_valid(copy.rack_id):
        raise HTTPException(status_code=400, detail="Invalid rack ID")

    book = books_collection.find_one({
        "_id": ObjectId(copy.book_id)
    })

    if not book:
        raise HTTPException(status_code=404, detail="Book not found")

    rack = racks_collection.find_one({
        "_id": ObjectId(copy.rack_id)
    })

    if not rack:
        raise HTTPException(status_code=404, detail="Rack not found")

    existing_copy = book_copies_collection.find_one({
        "accession_number": copy.accession_number
    })

    if existing_copy:
        raise HTTPException(
            status_code=400,
            detail="Accession number already exists"
        )

    copy_data = copy.model_dump()
    copy_data["branch_id"] = rack["branch_id"]

    result = book_copies_collection.insert_one(copy_data)

    try:
        qr_path = generate_book_qr(str(result.inserted_id))
    except Exception:
        book_copies_collection.delete_one({
            "_id": result.inserted_id
        })
        raise HTTPException(
            status_code=500,
            detail="QR code generation failed"
        )

    return {
        "message": "Book copy added successfully",
        "copy_id": str(result.inserted_id),
        "branch_id": rack["branch_id"],
        "rack_id": copy.rack_id,
        "qr_code": qr_path
    }


# Get all book copies
@router.get("/")
def get_all_book_copies():
    copies = list(book_copies_collection.find())
    result = []

    for copy in copies:
        result.append({
            "id": str(copy["_id"]),
            "book_id": copy["book_id"],
            "branch_id": copy.get("branch_id"),
            "rack_id": copy.get("rack_id"),
            "accession_number": copy["accession_number"],
            "shelf": copy["shelf"],
            "status": copy["status"]
        })

    return result


# Get copies by book ID
@router.get("/book/{book_id}")
def get_copies_by_book(book_id: str):
    if not ObjectId.is_valid(book_id):
        raise HTTPException(status_code=400, detail="Invalid book ID")

    copies = list(book_copies_collection.find({
        "book_id": book_id
    }))

    return [
        {
            "id": str(copy["_id"]),
            "book_id": copy["book_id"],
            "branch_id": copy.get("branch_id"),
            "rack_id": copy.get("rack_id"),
            "accession_number": copy["accession_number"],
            "shelf": copy["shelf"],
            "status": copy["status"]
        }
        for copy in copies
    ]


# Get QR code image - Librarian only
@router.get("/qr/{copy_id}")
def get_book_qr(
    copy_id: str,
    current_user: dict = Depends(get_current_librarian)
):
    if not ObjectId.is_valid(copy_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid book copy ID"
        )

    copy = book_copies_collection.find_one({
        "_id": ObjectId(copy_id)
    })

    if not copy:
        raise HTTPException(status_code=404, detail="Book copy not found")

    qr_path = os.path.join("qr_codes", f"{copy_id}.png")

    if not os.path.exists(qr_path):
        raise HTTPException(status_code=404, detail="QR code not found")

    return FileResponse(
        qr_path,
        media_type="image/png",
        filename=f"{copy_id}.png"
    )


# Scan QR data - Student only
@router.get("/scan/{qr_data}")
def scan_book_qr(
    qr_data: str,
    current_user: dict = Depends(get_current_student)
):
    prefix = "SMARTLIB360:BOOK_COPY:"

    if not qr_data.startswith(prefix):
        raise HTTPException(status_code=400, detail="Invalid QR code")

    copy_id = qr_data.replace(prefix, "", 1)

    if not ObjectId.is_valid(copy_id):
        raise HTTPException(status_code=400, detail="Invalid book copy ID")

    copy = book_copies_collection.find_one({
        "_id": ObjectId(copy_id)
    })

    if not copy:
        raise HTTPException(status_code=404, detail="Book copy not found")

    book_id = copy.get("book_id", "")

    if not ObjectId.is_valid(book_id):
        raise HTTPException(status_code=500, detail="Invalid book reference")

    book = books_collection.find_one({
        "_id": ObjectId(book_id)
    })

    if not book:
        raise HTTPException(status_code=404, detail="Book details not found")

    rack = None
    rack_id = copy.get("rack_id")

    if rack_id and ObjectId.is_valid(rack_id):
        rack = racks_collection.find_one({
            "_id": ObjectId(rack_id)
        })

    return {
        "book_copy_id": str(copy["_id"]),
        "accession_number": copy["accession_number"],
        "title": book["title"],
        "author": book["author"],
        "category": book["category"],
        "branch_id": copy.get("branch_id"),
        "rack_id": rack_id,
        "rack_name": rack.get("rack_name") if rack else None,
        "shelf": copy.get("shelf"),
        "status": copy["status"]
    }
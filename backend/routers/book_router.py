
from fastapi import APIRouter, HTTPException
from bson import ObjectId

from database import books_collection, book_copies_collection
from schemas.book_schema import BookCreate, BookResponse
from utils.auth import get_current_librarian
from fastapi import Depends

router = APIRouter(
    prefix="/api/books",
    tags=["Books"]
)


def format_book(book):
    return {
        "id": str(book["_id"]),
        "isbn": book.get("isbn"),
        "title": book.get("title"),
        "author": book.get("author"),
        "publisher": book.get("publisher"),
        "category": book.get("category"),
        "description": book.get("description"),
        "keywords": book.get("keywords", [])
    }


def get_filtered_book_ids(branch_id=None, rack_id=None):
    filters = {}

    if branch_id:
        if not ObjectId.is_valid(branch_id):
            raise HTTPException(status_code=400, detail="Invalid branch ID")
        filters["branch_id"] = branch_id

    if rack_id:
        if not ObjectId.is_valid(rack_id):
            raise HTTPException(status_code=400, detail="Invalid rack ID")
        filters["rack_id"] = rack_id

    if not filters:
        return None

    copies = book_copies_collection.find(filters)
    return list(set(copy["book_id"] for copy in copies))


@router.post(
    "/",
    response_model=BookResponse,
    dependencies=[Depends(get_current_librarian)]
)
def add_book(book: BookCreate):
    existing_book = books_collection.find_one({
        "isbn": book.isbn
    })

    if existing_book:
        raise HTTPException(
            status_code=400,
            detail="Book with this ISBN already exists"
        )

    book_data = book.model_dump()
    result = books_collection.insert_one(book_data)

    book_data["id"] = str(result.inserted_id)
    return book_data


@router.get("/", response_model=list[BookResponse])
def get_books(
    branch_id: str = None,
    rack_id: str = None
):
    book_ids = get_filtered_book_ids(branch_id, rack_id)

    if book_ids is None:
        books = books_collection.find()
    else:
        if not book_ids:
            return []
        books = books_collection.find({
            "_id": {
                "$in": [ObjectId(book_id) for book_id in book_ids]
            }
        })

    return [format_book(book) for book in books]


@router.get("/search", response_model=list[BookResponse])
def search_books(
    query: str,
    branch_id: str = None,
    rack_id: str = None
):
    book_ids = get_filtered_book_ids(branch_id, rack_id)

    search_filter = {
        "$or": [
            {"title": {"$regex": query, "$options": "i"}},
            {"author": {"$regex": query, "$options": "i"}},
            {"category": {"$regex": query, "$options": "i"}},
            {"isbn": {"$regex": query, "$options": "i"}},
            {"keywords": {"$regex": query, "$options": "i"}}
        ]
    }

    if book_ids is not None:
        if not book_ids:
            return []

        search_filter["_id"] = {
            "$in": [ObjectId(book_id) for book_id in book_ids]
        }

    books = books_collection.find(search_filter)

    return [format_book(book) for book in books]


@router.get("/{book_id}", response_model=BookResponse)
def get_book(book_id: str):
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

    return format_book(book)

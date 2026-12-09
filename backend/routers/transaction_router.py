
from fastapi import APIRouter, HTTPException, Depends
from bson import ObjectId
from datetime import datetime, timedelta, timezone

from database import (
    students_collection,
    book_copies_collection,
    transactions_collection
)

from schemas.transaction_schema import (
    IssueBookRequest,
    ReturnBookRequest
)

from utils.auth import get_current_student


router = APIRouter(
    prefix="/api/borrow",
    tags=["Book Borrowing"]
)


# Issue a book
@router.post("/issue")
def issue_book(
    request: IssueBookRequest,
    current_user: dict = Depends(get_current_student)
):

    student_id = current_user.get("student_id")

    if student_id != request.student_id:
        raise HTTPException(
            status_code=403,
            detail="You can only issue books using your own student ID"
        )

    student = students_collection.find_one({
        "student_id": student_id
    })

    if not student or not student.get("is_active", True):
        raise HTTPException(
            status_code=404,
            detail="Active student not found"
        )

    if not ObjectId.is_valid(request.book_copy_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid book copy ID"
        )

    book_copy = book_copies_collection.find_one({
        "_id": ObjectId(request.book_copy_id)
    })

    if not book_copy:
        raise HTTPException(
            status_code=404,
            detail="Book copy not found"
        )

    result = book_copies_collection.update_one(
        {
            "_id": ObjectId(request.book_copy_id),
            "status": "available"
        },
        {
            "$set": {"status": "issued"}
        }
    )

    if result.modified_count == 0:
        raise HTTPException(
            status_code=400,
            detail="Book copy is not available"
        )

    issue_date = datetime.now(timezone.utc)
    due_date = issue_date + timedelta(days=14)

    transaction_data = {
        "student_id": student_id,
        "book_copy_id": request.book_copy_id,
        "issue_date": issue_date,
        "due_date": due_date,
        "return_date": None,
        "status": "issued"
    }

    try:
        transaction_result = transactions_collection.insert_one(
            transaction_data
        )

    except Exception:
        book_copies_collection.update_one(
            {
                "_id": ObjectId(request.book_copy_id),
                "status": "issued"
            },
            {
                "$set": {"status": "available"}
            }
        )
        raise

    return {
        "message": "Book issued successfully",
        "transaction_id": str(transaction_result.inserted_id),
        "student_id": student_id,
        "book_copy_id": request.book_copy_id,
        "issue_date": issue_date.isoformat(),
        "due_date": due_date.isoformat(),
        "status": "issued"
    }


# Return a book
@router.post("/return")
def return_book(
    request: ReturnBookRequest,
    current_user: dict = Depends(get_current_student)
):

    if not ObjectId.is_valid(request.transaction_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid transaction ID"
        )

    transaction = transactions_collection.find_one({
        "_id": ObjectId(request.transaction_id)
    })

    if not transaction:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found"
        )

    student_id = current_user.get("student_id")

    if transaction["student_id"] != student_id:
        raise HTTPException(
            status_code=403,
            detail="You cannot return another student's book"
        )

    if transaction["status"] != "issued":
        raise HTTPException(
            status_code=400,
            detail="This book has already been returned"
        )

    copy_id = transaction["book_copy_id"]

    if not ObjectId.is_valid(copy_id):
        raise HTTPException(
            status_code=500,
            detail="Invalid book copy reference"
        )

    copy_result = book_copies_collection.update_one(
        {
            "_id": ObjectId(copy_id),
            "status": "issued"
        },
        {
            "$set": {"status": "available"}
        }
    )

    if copy_result.modified_count == 0:
        raise HTTPException(
            status_code=409,
            detail="Book copy status could not be updated"
        )

    return_date = datetime.now(timezone.utc)

    transaction_result = transactions_collection.update_one(
        {
            "_id": ObjectId(request.transaction_id),
            "status": "issued"
        },
        {
            "$set": {
                "return_date": return_date,
                "status": "returned"
            }
        }
    )

    if transaction_result.modified_count == 0:
        book_copies_collection.update_one(
            {
                "_id": ObjectId(copy_id),
                "status": "available"
            },
            {
                "$set": {"status": "issued"}
            }
        )

        raise HTTPException(
            status_code=409,
            detail="Transaction could not be updated"
        )

    return {
        "message": "Book returned successfully",
        "transaction_id": request.transaction_id,
        "return_date": return_date.isoformat(),
        "status": "returned"
    }


# Get logged-in student's borrowing history
@router.get("/history")
def get_borrowing_history(
    current_user: dict = Depends(get_current_student)
):

    student_id = current_user.get("student_id")

    history = list(
        transactions_collection.find({
            "student_id": student_id
        }).sort("issue_date", -1)
    )

    result = []

    for transaction in history:

        result.append({
            "id": str(transaction["_id"]),
            "student_id": transaction["student_id"],
            "book_copy_id": transaction["book_copy_id"],
            "issue_date": transaction["issue_date"].isoformat(),
            "due_date": transaction["due_date"].isoformat(),
            "return_date": (
                transaction["return_date"].isoformat()
                if transaction.get("return_date")
                else None
            ),
            "status": transaction["status"]
        })

    return result



# Get overdue books of logged-in student
@router.get("/overdue")
def get_overdue_books(
    current_user: dict = Depends(get_current_student)
):

    student_id = current_user.get("student_id")
    current_date = datetime.now(timezone.utc)

    overdue_books = list(
        transactions_collection.find({
            "student_id": student_id,
            "status": "issued",
            "due_date": {"$lt": current_date}
        }).sort("due_date", 1)
    )

    result = []

    for transaction in overdue_books:
        result.append({
            "transaction_id": str(transaction["_id"]),
            "student_id": transaction["student_id"],
            "book_copy_id": transaction["book_copy_id"],
            "issue_date": transaction["issue_date"].isoformat(),
            "due_date": transaction["due_date"].isoformat(),
            "days_overdue": (
                current_date - transaction["due_date"]
            ).days,
            "status": "overdue"
        })

    return {
        "total_overdue_books": len(result),
        "overdue_books": result
    }

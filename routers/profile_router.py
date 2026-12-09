
from fastapi import APIRouter, Depends, HTTPException

from database import students_collection
from utils.auth import get_current_student

router = APIRouter(
    prefix="/api/student",
    tags=["Student Profile"]
)


@router.get("/profile")
def get_student_profile(
    current_user: dict = Depends(get_current_student)
):

    student_id = current_user.get("student_id")

    if not student_id:
        raise HTTPException(
            status_code=401,
            detail="Invalid student token"
        )

    student = students_collection.find_one({
        "student_id": student_id
    })

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    return {
        "student_id": student["student_id"],
        "name": student["name"],
        "email": student["email"],
        "department": student["department"],
        "year": student["year"]
    }

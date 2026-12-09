
from fastapi import APIRouter, HTTPException, status
from datetime import datetime, timezone

from database import students_collection
from schemas.student_schema import (
    StudentCreate,
    StudentLogin,
    StudentResponse,
    TokenResponse
)
from utils.security import (
    hash_password,
    verify_password,
    create_access_token
)

router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)


# Register student
@router.post(
    "/register",
    response_model=StudentResponse,
    status_code=status.HTTP_201_CREATED
)
def register_student(student: StudentCreate):

    existing_student = students_collection.find_one({
        "$or": [
            {"student_id": student.student_id},
            {"email": student.email}
        ]
    })

    if existing_student:
        raise HTTPException(
            status_code=400,
            detail="Student ID or email already registered"
        )

    student_data = {
        "student_id": student.student_id,
        "name": student.name,
        "email": student.email,
        "password": hash_password(student.password),
        "department": student.department,
        "year": student.year,
        "is_active": True,
        "created_at": datetime.now(timezone.utc)
    }

    students_collection.insert_one(student_data)

    return StudentResponse(
        student_id=student.student_id,
        name=student.name,
        email=student.email,
        department=student.department,
        year=student.year
    )


# Student login
@router.post("/login", response_model=TokenResponse)
def login_student(student: StudentLogin):

    existing_student = students_collection.find_one({
        "email": student.email
    })

    if not existing_student:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not verify_password(
        student.password,
        existing_student["password"]
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not existing_student.get("is_active", False):
        raise HTTPException(
            status_code=403,
            detail="Student account is inactive"
        )

    access_token = create_access_token({
        "student_id": existing_student["student_id"],
        "role": "student"
    })

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        student_id=existing_student["student_id"],
        name=existing_student["name"]
    )

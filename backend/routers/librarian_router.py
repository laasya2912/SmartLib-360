
from fastapi import APIRouter, HTTPException
from datetime import datetime, timezone

from database import librarians_collection
from schemas.librarian_schema import (
    LibrarianCreate,
    LibrarianLogin,
    LibrarianResponse,
    LibrarianTokenResponse
)
from utils.security import (
    hash_password,
    verify_password,
    create_access_token
)

router = APIRouter(
    prefix="/api/librarian",
    tags=["Librarian Authentication"]
)


# Register librarian - Only first registration allowed
@router.post("/register", response_model=LibrarianResponse)
def register_librarian(librarian: LibrarianCreate):

    if librarians_collection.count_documents({}) > 0:
        raise HTTPException(
            status_code=403,
            detail="Librarian registration is disabled"
        )

    existing_librarian = librarians_collection.find_one({
        "email": librarian.email
    })

    if existing_librarian:
        raise HTTPException(
            status_code=400,
            detail="Librarian email already registered"
        )

    librarian_data = {
        "name": librarian.name,
        "email": librarian.email,
        "password": hash_password(librarian.password),
        "is_active": True,
        "created_at": datetime.now(timezone.utc)
    }

    result = librarians_collection.insert_one(librarian_data)

    return {
        "id": str(result.inserted_id),
        "name": librarian.name,
        "email": librarian.email,
        "is_active": True
    }


# Librarian login
@router.post("/login", response_model=LibrarianTokenResponse)
def login_librarian(librarian: LibrarianLogin):

    existing_librarian = librarians_collection.find_one({
        "email": librarian.email
    })

    if not existing_librarian:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not verify_password(
        librarian.password,
        existing_librarian["password"]
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not existing_librarian.get("is_active", False):
        raise HTTPException(
            status_code=403,
            detail="Librarian account is inactive"
        )

    token = create_access_token({
        "sub": str(existing_librarian["_id"]),
        "role": "librarian"
    })

    return {
        "access_token": token,
        "token_type": "bearer",
        "librarian_id": str(existing_librarian["_id"]),
        "name": existing_librarian["name"]
    }

from fastapi import APIRouter, HTTPException, Depends
from bson import ObjectId
from datetime import datetime, timezone

from database import branches_collection
from schemas.branch_schema import BranchCreate
from utils.auth import get_current_librarian

router = APIRouter(
    prefix="/api/branches",
    tags=["Branches"]
)


@router.post("/")
def create_branch(
    branch: BranchCreate,
    current_user: dict = Depends(get_current_librarian)
):
    existing = branches_collection.find_one({
        "branch_name": branch.branch_name
    })

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Branch already exists"
        )

    branch_data = branch.model_dump()
    branch_data["created_at"] = datetime.now(timezone.utc)

    result = branches_collection.insert_one(branch_data)

    return {
        "message": "Branch created successfully",
        "branch_id": str(result.inserted_id)
    }


@router.get("/")
def get_all_branches():
    branches = list(branches_collection.find())

    result = []

    for branch in branches:
        result.append({
            "id": str(branch["_id"]),
            "branch_name": branch["branch_name"],
            "description": branch.get("description")
        })

    return result


@router.get("/{branch_id}")
def get_branch(branch_id: str):
    if not ObjectId.is_valid(branch_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid branch ID"
        )

    branch = branches_collection.find_one({
        "_id": ObjectId(branch_id)
    })

    if not branch:
        raise HTTPException(
            status_code=404,
            detail="Branch not found"
        )

    return {
        "id": str(branch["_id"]),
        "branch_name": branch["branch_name"],
        "description": branch.get("description")
    }
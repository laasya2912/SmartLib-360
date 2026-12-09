from fastapi import APIRouter, HTTPException, Depends
from bson import ObjectId
from datetime import datetime, timezone

from database import branches_collection, racks_collection
from schemas.rack_schema import RackCreate
from utils.auth import get_current_librarian

router = APIRouter(
    prefix="/api/racks",
    tags=["Racks"]
)


@router.post("/")
def create_rack(
    rack: RackCreate,
    current_user: dict = Depends(get_current_librarian)
):
    if not ObjectId.is_valid(rack.branch_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid branch ID"
        )

    branch = branches_collection.find_one({
        "_id": ObjectId(rack.branch_id)
    })

    if not branch:
        raise HTTPException(
            status_code=404,
            detail="Branch not found"
        )

    existing = racks_collection.find_one({
        "rack_name": rack.rack_name,
        "branch_id": rack.branch_id
    })

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Rack already exists in this branch"
        )

    rack_data = rack.model_dump()
    rack_data["created_at"] = datetime.now(timezone.utc)

    result = racks_collection.insert_one(rack_data)

    return {
        "message": "Rack created successfully",
        "rack_id": str(result.inserted_id)
    }


@router.get("/")
def get_all_racks(branch_id: str = None):
    query = {}

    if branch_id:
        if not ObjectId.is_valid(branch_id):
            raise HTTPException(
                status_code=400,
                detail="Invalid branch ID"
            )

        query["branch_id"] = branch_id

    racks = list(racks_collection.find(query))

    return [
        {
            "id": str(rack["_id"]),
            "rack_name": rack["rack_name"],
            "branch_id": rack["branch_id"],
            "location": rack.get("location")
        }
        for rack in racks
    ]


@router.get("/{rack_id}")
def get_rack(rack_id: str):
    if not ObjectId.is_valid(rack_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid rack ID"
        )

    rack = racks_collection.find_one({
        "_id": ObjectId(rack_id)
    })

    if not rack:
        raise HTTPException(
            status_code=404,
            detail="Rack not found"
        )

    return {
        "id": str(rack["_id"]),
        "rack_name": rack["rack_name"],
        "branch_id": rack["branch_id"],
        "location": rack.get("location")
    }
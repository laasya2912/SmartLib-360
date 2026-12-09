
from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from utils.security import verify_access_token

security = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    token = credentials.credentials
    payload = verify_access_token(token)

    if not payload:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    return payload


def get_current_student(
    current_user: dict = Depends(get_current_user)
):
    if (
        current_user.get("role") != "student"
        or not current_user.get("student_id")
    ):
        raise HTTPException(
            status_code=403,
            detail="Student access required"
        )

    return current_user


def get_current_librarian(
    current_user: dict = Depends(get_current_user)
):
    if (
        current_user.get("role") != "librarian"
        or not current_user.get("sub")
    ):
        raise HTTPException(
            status_code=403,
            detail="Librarian access required"
        )

    return current_user

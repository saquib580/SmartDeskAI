
import os

from fastapi import APIRouter, Depends, HTTPException, Response, Request, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database.session import get_db
from app.models.user import User
from app.models.role import Role
from app.schemas.auth import RegisterRequest, LoginRequest, TokenResponse
from app.core.security import (
    hash_password,
    verify_password,
    ACCESS_TOKEN_EXPIRE_MINUTES,
    REFRESH_TOKEN_EXPIRE_DAYS,
)
from app.core.dependencies import get_current_user
from app.services.auth_service import (
    issue_tokens,
    rotate_refresh_token,
    revoke_refresh_token,
    serialize_user,
)


router = APIRouter(prefix="/api/auth", tags=["Authentication"])

COOKIE_SECURE = os.getenv("COOKIE_SECURE", "false").lower() == "true"


def set_refresh_cookie(response: Response, token: str):
    response.set_cookie(
        key="smartdesk_refresh",
        value=token,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="lax",
        max_age=REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
        path="/api/auth",
    )


def clear_refresh_cookie(response: Response):
    response.delete_cookie(
        key="smartdesk_refresh",
        path="/api/auth",
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="lax",
    )


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(
    request: RegisterRequest,
    db: Session = Depends(get_db)
):
    email = str(request.email).lower()

    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email address is already registered"
        )

    employee_role = db.query(Role).filter(
        Role.name == "Employee"
    ).first()

    if not employee_role:
        raise HTTPException(
            status_code=500,
            detail="Default roles have not been initialized"
        )

    user = User(
        full_name=request.full_name.strip(),
        email=email,
        password_hash=hash_password(request.password),
        roles=[employee_role],
    )

    try:
        db.add(user)
        db.commit()
        db.refresh(user)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Email address is already registered"
        )

    return {
        "status": "success",
        "message": "Employee account created successfully",
        "user": serialize_user(user),
    }


@router.post("/login", response_model=TokenResponse)
def login(
    request: LoginRequest,
    response: Response,
    db: Session = Depends(get_db)
):
    email = str(request.email).lower()

    user = db.query(User).filter(User.email == email).first()

    if not user or not verify_password(
        request.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not user.is_active:
        raise HTTPException(
            status_code=403,
            detail="Your account is inactive"
        )

    tokens = issue_tokens(db, user)
    set_refresh_cookie(response, tokens["refresh_token"])

    return {
        "access_token": tokens["access_token"],
        "token_type": "bearer",
        "expires_in": ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    }


@router.post("/refresh", response_model=TokenResponse)
def refresh(
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):
    old_token = request.cookies.get("smartdesk_refresh")

    if not old_token:
        raise HTTPException(
            status_code=401,
            detail="Refresh token missing"
        )

    result = rotate_refresh_token(db, old_token)

    if not result:
        clear_refresh_cookie(response)
        raise HTTPException(
            status_code=401,
            detail="Refresh token invalid, expired or revoked"
        )

    set_refresh_cookie(response, result["refresh_token"])

    return {
        "access_token": result["access_token"],
        "token_type": "bearer",
        "expires_in": ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    }


@router.post("/logout")
def logout(
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):
    token = request.cookies.get("smartdesk_refresh")

    if token:
        revoke_refresh_token(db, token)

    clear_refresh_cookie(response)

    return {
        "status": "success",
        "message": "Logged out successfully"
    }


@router.get("/me")
def get_me(user: User = Depends(get_current_user)):
    return serialize_user(user)

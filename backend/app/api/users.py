from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from sqlalchemy.exc import IntegrityError

from app.database.session import get_db

from app.models.user import User
from app.models.role import Role

from app.schemas.user import (
    AdminUserCreate,
    UserRoleUpdate,
    UserStatusUpdate,
)

from app.core.dependencies import require_permission
from app.core.security import hash_password


router = APIRouter(
    prefix="/api/users",
    tags=["User Management"]
)


# --------------------------------------------------
# COMMON HELPERS
# --------------------------------------------------

def serialize_user(user: User):
    permissions = {
        permission.name
        for role in user.roles
        for permission in role.permissions
    }

    return {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "is_active": user.is_active,
        "created_at": user.created_at,
        "roles": [role.name for role in user.roles],
        "permissions": sorted(permissions),
    }


def get_user_or_404(db: Session, user_id: int):
    user = (
        db.query(User)
        .options(
            joinedload(User.roles).joinedload(Role.permissions)
        )
        .filter(User.id == user_id)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return user


def ensure_admin_not_locked_out(
    db: Session,
    target_user: User,
    new_role: str = None,
    deactivate: bool = False,
):
    currently_admin = any(
        role.name == "Admin"
        for role in target_user.roles
    )

    if not currently_admin:
        return

    removing_admin = (
        new_role is not None and new_role != "Admin"
    )

    if not removing_admin and not deactivate:
        return

    active_admin_count = (
        db.query(User.id)
        .join(User.roles)
        .filter(
            Role.name == "Admin",
            User.is_active.is_(True)
        )
        .distinct()
        .count()
    )

    if active_admin_count <= 1:
        raise HTTPException(
            status_code=400,
            detail="Cannot remove or deactivate the last active administrator"
        )


# --------------------------------------------------
# API 1: GET ALL USERS
# --------------------------------------------------

@router.get("")
def get_users(
    db: Session = Depends(get_db),
    admin: User = Depends(
        require_permission("user.manage")
    ),
):
    users = (
        db.query(User)
        .options(
            joinedload(User.roles).joinedload(Role.permissions)
        )
        .order_by(User.created_at.desc())
        .all()
    )

    return {
        "status": "success",
        "users": [
            serialize_user(user)
            for user in users
        ],
    }


# --------------------------------------------------
# API 2: GET AVAILABLE ROLES
# --------------------------------------------------

@router.get("/roles")
def get_roles(
    db: Session = Depends(get_db),
    admin: User = Depends(
        require_permission("user.manage")
    ),
):
    roles = (
        db.query(Role)
        .order_by(Role.name.asc())
        .all()
    )

    return {
        "status": "success",
        "roles": [
            {
                "id": role.id,
                "name": role.name,
                "description": role.description,
            }
            for role in roles
        ],
    }


# --------------------------------------------------
# API 3: CREATE USER
# --------------------------------------------------

@router.post(
    "",
    status_code=status.HTTP_201_CREATED
)
def create_user(
    request: AdminUserCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(
        require_permission("user.manage")
    ),
):
    email = str(request.email).strip().lower()

    existing_user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email address is already registered"
        )

    role = (
        db.query(Role)
        .filter(Role.name == request.role.strip())
        .first()
    )

    if not role:
        raise HTTPException(
            status_code=404,
            detail="Selected role does not exist"
        )

    new_user = User(
        full_name=request.full_name.strip(),
        email=email,
        password_hash=hash_password(request.password),
        roles=[role],
    )

    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Email address is already registered"
        )

    return {
        "status": "success",
        "message": "User created successfully",
        "user": serialize_user(new_user),
    }


# --------------------------------------------------
# API 4: UPDATE USER ROLE
# --------------------------------------------------

@router.put("/{user_id}/role")
def update_user_role(
    user_id: int,
    request: UserRoleUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(
        require_permission("user.manage")
    ),
):
    target_user = get_user_or_404(db, user_id)

    role = (
        db.query(Role)
        .filter(Role.name == request.role.strip())
        .first()
    )

    if not role:
        raise HTTPException(
            status_code=404,
            detail="Selected role does not exist"
        )

    ensure_admin_not_locked_out(
        db,
        target_user,
        new_role=role.name,
    )

    # Replace the user's current role with the selected role.
    target_user.roles = [role]

    db.commit()
    db.refresh(target_user)

    return {
        "status": "success",
        "message": "User role updated successfully",
        "user": serialize_user(target_user),
    }


# --------------------------------------------------
# API 5: ACTIVATE / DEACTIVATE USER
# --------------------------------------------------

@router.patch("/{user_id}/status")
def update_user_status(
    user_id: int,
    request: UserStatusUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(
        require_permission("user.manage")
    ),
):
    target_user = get_user_or_404(db, user_id)

    if not request.is_active:
        ensure_admin_not_locked_out(
            db,
            target_user,
            deactivate=True,
        )

    target_user.is_active = request.is_active

    db.commit()
    db.refresh(target_user)

    return {
        "status": "success",
        "message": (
            "User activated successfully"
            if request.is_active
            else "User deactivated successfully"
        ),
        "user": serialize_user(target_user),
    }
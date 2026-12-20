
from datetime import datetime

from sqlalchemy.orm import Session

from app.models.user import User
from app.models.refresh_token import RefreshToken
from app.core.security import (
    create_access_token,
    create_refresh_token,
    hash_refresh_token,
    refresh_token_expiry,
)


def create_user_refresh_token(db: Session, user: User):
    raw_token = create_refresh_token()

    token_record = RefreshToken(
        user_id=user.id,
        token_hash=hash_refresh_token(raw_token),
        expires_at=refresh_token_expiry()
    )

    db.add(token_record)
    db.commit()

    return raw_token


def issue_tokens(db: Session, user: User):
    access_token = create_access_token(user.id)
    refresh_token = create_user_refresh_token(db, user)

    return {
        "access_token": access_token,
        "refresh_token": refresh_token
    }


def rotate_refresh_token(db: Session, raw_token: str):
    token_hash = hash_refresh_token(raw_token)

    token_record = (
        db.query(RefreshToken)
        .filter(RefreshToken.token_hash == token_hash)
        .with_for_update()
        .first()
    )

    if not token_record:
        return None

    if token_record.revoked_at is not None:
        return None

    if token_record.expires_at <= datetime.utcnow():
        return None

    user = token_record.user

    if not user or not user.is_active:
        return None

    # Revoke the old refresh token before issuing a replacement.
    token_record.revoked_at = datetime.utcnow()

    new_raw_token = create_refresh_token()

    new_record = RefreshToken(
        user_id=user.id,
        token_hash=hash_refresh_token(new_raw_token),
        expires_at=refresh_token_expiry()
    )

    db.add(new_record)
    db.commit()

    return {
        "user": user,
        "refresh_token": new_raw_token,
        "access_token": create_access_token(user.id)
    }


def revoke_refresh_token(db: Session, raw_token: str):
    token_hash = hash_refresh_token(raw_token)

    token_record = (
        db.query(RefreshToken)
        .filter(RefreshToken.token_hash == token_hash)
        .first()
    )

    if token_record and token_record.revoked_at is None:
        token_record.revoked_at = datetime.utcnow()
        db.commit()


def serialize_user(user: User):
    roles = sorted(role.name for role in user.roles)

    permissions = sorted({
        permission.name
        for role in user.roles
        for permission in role.permissions
    })

    return {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "is_active": user.is_active,
        "roles": roles,
        "permissions": permissions,
        "created_at": user.created_at,
    }

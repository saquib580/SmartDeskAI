
import os

from sqlalchemy.orm import Session

from app.database.base import Base
from app.database.connection import engine

# Import every model so SQLAlchemy registers them.
from app.models.ticket import Ticket
from app.models.user import User
from app.models.role import Role
from app.models.permission import Permission
from app.models.refresh_token import RefreshToken
from app.core.security import hash_password


ROLE_DESCRIPTIONS = {
    "Admin": "Full system administration access",
    "Support Agent": "Manage and resolve support tickets",
    "Employee": "Create and view own support tickets",
}

PERMISSIONS = {
    "ticket.create": "Create support tickets",
    "ticket.view_own": "View own tickets",
    "ticket.view_all": "View all tickets",
    "ticket.update": "Update tickets",
    "ticket.assign": "Assign tickets",
    "ticket.delete": "Delete tickets",
    "user.manage": "Manage user accounts and roles",
    "analytics.view": "View support analytics",
    "permission.manage": "Manage role permissions",
}

ROLE_PERMISSION_MAP = {
    "Admin": list(PERMISSIONS.keys()),

    "Support Agent": [
        "ticket.create",
        "ticket.view_own",
        "ticket.view_all",
        "ticket.update",
        "ticket.assign",
        "analytics.view",
    ],

    "Employee": [
        "ticket.create",
        "ticket.view_own",
    ],
}


def initialize_database():
    # Create all registered SQLAlchemy tables.
    Base.metadata.create_all(bind=engine)

    db = Session(bind=engine)

    try:
        # Create roles if they do not already exist.
        roles = {}

        for role_name, description in ROLE_DESCRIPTIONS.items():
            role = db.query(Role).filter(
                Role.name == role_name
            ).first()

            if not role:
                role = Role(
                    name=role_name,
                    description=description
                )
                db.add(role)

            roles[role_name] = role

        # Create permissions.
        permissions = {}

        for permission_name, description in PERMISSIONS.items():
            permission = db.query(Permission).filter(
                Permission.name == permission_name
            ).first()

            if not permission:
                permission = Permission(
                    name=permission_name,
                    description=description
                )
                db.add(permission)

            permissions[permission_name] = permission

        db.flush()

        # Assign permissions to roles.
        for role_name, permission_names in ROLE_PERMISSION_MAP.items():
            role = roles[role_name]
            role.permissions = [
                permissions[name] for name in permission_names
            ]

        # Create the initial administrator account.
        admin_email = os.getenv(
            "ADMIN_EMAIL", "admin@smartdesk.local"
        ).lower()

        admin_password = os.getenv("ADMIN_PASSWORD")
        admin_name = os.getenv(
            "ADMIN_NAME", "SmartDesk Administrator"
        )

        if not admin_password or len(admin_password) < 12:
            raise RuntimeError(
                "Set ADMIN_PASSWORD to at least 12 characters in .env"
            )

        admin = db.query(User).filter(
            User.email == admin_email
        ).first()

        if not admin:
            admin = User(
                full_name=admin_name,
                email=admin_email,
                password_hash=hash_password(admin_password),
                is_active=True,
                roles=[roles["Admin"]],
            )
            db.add(admin)

        db.commit()

        print("SmartDesk AI database initialized successfully.")
        print("Roles and permissions are ready.")
        print(f"Initial administrator: {admin_email}")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    initialize_database()

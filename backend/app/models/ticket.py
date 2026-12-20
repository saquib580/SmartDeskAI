
from datetime import datetime

from sqlalchemy import (
    Column,
    DateTime,
    Integer,
    String,
    Text,
    ForeignKey
)

from sqlalchemy.orm import relationship

from app.database.base import Base


class Ticket(Base):
    __tablename__ = "tickets"

    # Unique ID for each ticket.
    id = Column(Integer, primary_key=True, index=True)

    # Basic ticket information.
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)

    # Person who submitted the ticket.
    requester = Column(String(150), nullable=False)

    # Ticket classification and urgency.
    category = Column(String(100), nullable=False)
    priority = Column(String(30), default="Medium", nullable=False)

    # Open, In Progress, or Resolved.
    status = Column(String(30), default="Open", nullable=False)

    # ID of the user who created this ticket.
    # NULL is allowed for older or unassigned tickets.
    created_by_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True,
        index=True
    )

    # Relationship with the User model.
    created_by = relationship("User")

    # Automatically record ticket creation and updates.
    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )

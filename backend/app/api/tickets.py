
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.ticket import Ticket
from app.models.user import User

from app.schemas.ticket import (
    TicketCreate,
    TicketUpdate,
    TicketResponse,
)

from app.core.dependencies import (
    get_current_user,
    require_permission,
)


router = APIRouter(
    prefix="/api/tickets",
    tags=["Tickets"]
)


# -----------------------------------------
# CREATE TICKET
# -----------------------------------------

@router.post(
    "",
    response_model=TicketResponse,
    status_code=status.HTTP_201_CREATED
)
def create_ticket(
    ticket_data: TicketCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_permission("ticket.create")
    )
):
    # Save the ID of the logged-in user as ticket creator.
    new_ticket = Ticket(
        **ticket_data.model_dump(),
        created_by_id=current_user.id
    )

    db.add(new_ticket)
    db.commit()
    db.refresh(new_ticket)

    return new_ticket



# -----------------------------------------
# GET ALL ACCESSIBLE TICKETS
# -----------------------------------------

@router.get("", response_model=list[TicketResponse])
def get_tickets(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    user_roles = {
        role.name for role in current_user.roles
    }

    query = db.query(Ticket)

    # Admin and Support Agent can view all tickets,
    # including tickets where created_by_id is NULL.
    if not user_roles.intersection({"Admin", "Support Agent"}):

        # Employees can only view their own tickets.
        # NULL created_by_id records are automatically excluded.
        query = query.filter(
            Ticket.created_by_id == current_user.id
        )

    tickets = query.order_by(
        Ticket.created_at.desc()
    ).all()

    # Return [] instead of an error when no tickets are available.
    return tickets if tickets else []



# -----------------------------------------
# UPDATE TICKET
# -----------------------------------------

@router.put("/{ticket_id}", response_model=TicketResponse)
def update_ticket(
    ticket_id: int,
    ticket_data: TicketUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_permission("ticket.update")
    )
):
    ticket = db.query(Ticket).filter(
        Ticket.id == ticket_id
    ).first()

    if ticket is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )

    # Update only the fields provided in the request.
    updates = ticket_data.model_dump(exclude_unset=True)

    for field, value in updates.items():
        setattr(ticket, field, value)

    db.commit()
    db.refresh(ticket)

    return ticket


# -----------------------------------------
# DELETE TICKET
# -----------------------------------------

@router.delete("/{ticket_id}")
def delete_ticket(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_permission("ticket.delete")
    )
):
    ticket = db.query(Ticket).filter(
        Ticket.id == ticket_id
    ).first()

    if ticket is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )

    db.delete(ticket)
    db.commit()

    return {
        "status": "success",
        "message": f"Ticket {ticket_id} deleted successfully"
    }
# -----------------------------------------
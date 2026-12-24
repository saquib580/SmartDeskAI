
from sqlalchemy.orm import sessionmaker
from app.database.connection import engine

# Create a session factory for database sessions.
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)

# Dependency to get a database session for each request.
def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()

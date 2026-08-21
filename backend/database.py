import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

load_dotenv()

# Pull the Supabase PostgreSQL URL from .env
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL")

# Create the engine that talks to Supabase
engine = create_engine(SQLALCHEMY_DATABASE_URL)

# Create a session factory for database transactions
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

class Base(DeclarativeBase):
    pass

# Dependency to safely open and close connections during API requests
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
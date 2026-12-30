import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

load_dotenv()

# Supabase PostgreSQL in deployment; a local SQLite file when nothing is set,
# so the app can be run and tested without any account.
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL") or "sqlite:///./pragma.db"

if SQLALCHEMY_DATABASE_URL.startswith("sqlite"):
    # FastAPI runs sync endpoints in a thread pool; SQLite refuses cross-thread use by default.
    engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
else:
    # Hosted Postgres drops idle connections, so test each one before using it.
    engine = create_engine(SQLALCHEMY_DATABASE_URL, pool_pre_ping=True)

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

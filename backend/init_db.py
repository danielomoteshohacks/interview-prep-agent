from database import engine, Base
import models

def init_db():
    print("Connecting to database and creating tables...")
    # Base.metadata.create_all creates all tables defined in models.py
    Base.metadata.create_all(bind=engine)
    print("Tables created successfully!")

if __name__ == "__main__":
    init_db()
from sqlalchemy import JSON, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.sql import func
from database import Base

class User(Base):
    __tablename__ = "users"

    # Core Authentication
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    
    # User Profile (From the gamified onboarding)
    industry = Column(String, nullable=True)        
    target_role = Column(String, nullable=True)     
    target_company = Column(String, nullable=True)  
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Resume(Base):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    raw_text = Column(Text, nullable=False)
    parsed_json = Column(JSON, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Session(Base):
    __tablename__ = "sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    resume_id = Column(Integer, ForeignKey("resumes.id"), nullable=False)
    job_description = Column(Text, nullable=False)
    company_name = Column(String, nullable=False)
    company_brief = Column(JSON, nullable=True)
    state = Column(String, default="behavioral")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Turn(Base):
    __tablename__ = "turns"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("sessions.id"), index=True, nullable=False)
    role = Column(String, nullable=False)       # "agent" or "user"
    content = Column(Text, nullable=False)
    turn_type = Column(String, nullable=False)  # "question" or "answer"
    created_at = Column(DateTime(timezone=True), server_default=func.now())

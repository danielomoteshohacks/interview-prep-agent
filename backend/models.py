from sqlalchemy import Column, Integer, String, DateTime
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

class InterviewSession(Base):
    __tablename__ = "interview_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True) 
    resume_text = Column(String, nullable=True)
    job_description_text = Column(String, nullable=True)
    status = Column(String, default="initialized")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
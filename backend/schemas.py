from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

# 1. What the API expects when a user signs up
class UserCreate(BaseModel):
    email: EmailStr
    password: str

# 2. What the API returns to the frontend (Notice we NEVER return the password)
class UserResponse(BaseModel):
    id: int
    email: EmailStr
    industry: Optional[str] = None
    target_role: Optional[str] = None
    target_company: Optional[str] = None
    created_at: datetime

    # This tells Pydantic to translate our SQLAlchemy database model into JSON automatically
    class Config:
        from_attributes = True 

# 3. What the API expects when updating the gamified profile
class UserProfileUpdate(BaseModel):
    industry: str
    target_role: str
    target_company: str

# 4. The Token format for logins
class Token(BaseModel):
    access_token: str
    token_type: str
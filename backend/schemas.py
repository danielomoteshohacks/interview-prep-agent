from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional
from datetime import datetime

# 1. What the API expects when a user signs up
class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)

    @field_validator("password")
    @classmethod
    def fits_bcrypt(cls, value: str) -> str:
        # bcrypt only reads the first 72 bytes, so refuse longer passwords outright.
        if len(value.encode()) > 72:
            raise ValueError("Password must be at most 72 bytes.")
        return value

# 2. What the API returns to the frontend (Notice we NEVER return the password)
class UserResponse(BaseModel):
    id: int
    email: EmailStr
    industry: Optional[str] = None
    target_role: Optional[str] = None
    target_company: Optional[str] = None
    created_at: datetime

    # This tells Pydantic to translate our SQLAlchemy database model into JSON automatically
    model_config = {"from_attributes": True}

# 3. What the API expects when updating the gamified profile
class UserProfileUpdate(BaseModel):
    industry: str = Field(max_length=100)
    target_role: str = Field(max_length=100)
    target_company: str = Field(default="", max_length=200)

# 4. The Token format for logins
class Token(BaseModel):
    access_token: str
    token_type: str
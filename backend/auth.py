import os
from datetime import datetime, timedelta, timezone
import bcrypt
import jwt
from dotenv import load_dotenv

load_dotenv()

# --- SECURITY CONFIGURATION ---
SECRET_KEY = os.getenv("JWT_SECRET_KEY")
# Fail at startup: signing tokens with a missing or guessable key would let anyone forge a login.
if not SECRET_KEY or len(SECRET_KEY) < 32:
    raise RuntimeError(
        "JWT_SECRET_KEY must be set to at least 32 characters. "
        'Generate one with: python -c "import secrets; print(secrets.token_hex(32))"'
    )
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7 # Keeps users logged in for 7 days (SaaS standard)

# --- CORE SECURITY FUNCTIONS ---
# bcrypt is used directly: passlib is unmaintained and breaks with current bcrypt releases.
# The hash format is the same, so existing password hashes keep working.
def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Checks if the typed password matches the database hash."""
    try:
        return bcrypt.checkpw(plain_password.encode(), hashed_password.encode())
    except ValueError:  # over 72 bytes, or a malformed stored hash
        return False

def get_password_hash(password: str) -> str:
    """Transforms a plain password into a secure bcrypt hash."""
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def create_access_token(data: dict, expires_delta: timedelta | None = None) -> str:
    """Generates a secure JWT token for API authentication."""
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=15)
        
    to_encode.update({"exp": expire})
    
    # Sign the token with our master secret key
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt
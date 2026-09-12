from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from dotenv import load_dotenv
import os

load_dotenv()

# ── Config ────────────────────────────────────────────
# These values come from your .env file
SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 480))
ALLOWED_EMAIL_DOMAIN = os.getenv("ALLOWED_EMAIL_DOMAIN", "venturevc.com")

# ── Password Hashing ──────────────────────────────────

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    """
    Converts plain password → hashed string
    Example: "mypass123" → "$2b$12$abc...xyz"
    This hashed version is what gets stored in database
    """
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Checks if a plain password matches the stored hash
    Used during login to verify the user entered correct password
    Returns True if match, False if wrong password
    """
    return pwd_context.verify(plain_password, hashed_password)

# ── JWT Token ─────────────────────────────────────────
def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    """
    Creates a JWT token (digital badge) for a logged-in user
    The token contains: user_id, email, expiry time
    Frontend stores this token and sends it with every request
    """
    to_encode = data.copy()
    
    # Set expiry time
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    
    # Sign the token with our secret key
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(token: str) -> Optional[dict]:
    """
    Verifies a token sent by the frontend is valid and not expired
    Returns the token data (user info) if valid
    Returns None if token is fake, tampered, or expired
    """
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        return None

def validate_email_domain(email: str) -> bool:
    """
    Enforces enterprise email policy
    Only allows emails from your firm's domain
    Example: allows dev@venturevc.com, blocks dev@gmail.com
    """
    allowed_domain = ALLOWED_EMAIL_DOMAIN
    return email.lower().endswith(f"@{allowed_domain}")
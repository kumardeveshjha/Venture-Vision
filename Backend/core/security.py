from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
import bcrypt
from dotenv import load_dotenv
import os

load_dotenv()

# ── Config ────────────────────────────────────────────
SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 480)
)
ALLOWED_EMAIL_DOMAIN = os.getenv(
    "ALLOWED_EMAIL_DOMAIN", "venturevc.com"
)

# ── Password Hashing ──────────────────────────────────
# Using bcrypt directly instead of passlib
# Avoids the passlib/bcrypt version compatibility issue

def hash_password(password: str) -> str:
    """
    Converts plain password to bcrypt hash
    Example: "admin1234" → "$2b$12$..."
    """
    password_bytes = password.encode('utf-8')
    salt = bcrypt.gensalt(rounds=12)
    hashed = bcrypt.hashpw(password_bytes, salt)
    return hashed.decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Checks if plain password matches stored hash
    Returns True if correct, False if wrong
    """
    password_bytes = plain_password.encode('utf-8')
    hashed_bytes = hashed_password.encode('utf-8')
    return bcrypt.checkpw(password_bytes, hashed_bytes)

# ── JWT Token ─────────────────────────────────────────
def create_access_token(
    data: dict,
    expires_delta: Optional[timedelta] = None
):
    """
    Creates JWT token (digital badge) for logged-in user
    Contains: user email + expiry time
    Frontend stores and sends with every request
    """
    to_encode = data.copy()

    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(
            minutes=ACCESS_TOKEN_EXPIRE_MINUTES
        )

    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(
        to_encode, SECRET_KEY, algorithm=ALGORITHM
    )
    return encoded_jwt

def verify_token(token: str) -> Optional[dict]:
    """
    Verifies JWT token is valid and not expired
    Returns token data if valid, None if invalid
    """
    try:
        payload = jwt.decode(
            token, SECRET_KEY, algorithms=[ALGORITHM]
        )
        return payload
    except JWTError:
        return None

def validate_email_domain(email: str) -> bool:
    """
    Enforces enterprise email policy
    Only allows emails from registered firm domain
    Blocks @gmail.com, @yahoo.com etc
    """
    return email.lower().endswith(f"@{ALLOWED_EMAIL_DOMAIN}")
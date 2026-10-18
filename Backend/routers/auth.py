from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta
from database.db import get_db
from database.models import User
from schemas.schemas import (
    UserRegister, UserLogin, TokenResponse, 
    UserProfile, UserUpdate
)
from core.security import (
    hash_password, verify_password,
    create_access_token, verify_token,
    validate_email_domain,
    ACCESS_TOKEN_EXPIRE_MINUTES
)

# ── Router Setup ──────────────────────────────────────
# All routes in this file will start with /auth
# Example: /auth/login, /auth/register, /auth/me
router = APIRouter(prefix="/auth", tags=["Authentication"])
ALLOWED_ROLES = {"Managing Partner", "Partner", "Principal", "Associate", "Analyst"}
# OAuth2 scheme — tells FastAPI where to find the token
# Frontend sends token in Authorization: Bearer <token> header
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login/form")

# ── Helper: Get Current User ──────────────────────────
def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
):
    """
    This function runs on every protected endpoint
    It reads the JWT token from the request header
    Decodes it to find out who is making the request
    Returns the user object from the database
    If token is missing/invalid/expired → returns 401 error
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials. Please log in again.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    # Decode the token
    payload = verify_token(token)
    if payload is None:
        raise credentials_exception
    
    # Get user email from token
    email: str = payload.get("sub")
    if email is None:
        raise credentials_exception
    
    # Find user in database
    user = db.query(User).filter(User.email == email).first()
    if user is None:
        raise credentials_exception
    
    # Check user account is still active
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This account has been deactivated."
        )
    
    return user

# ── POST /auth/register ───────────────────────────────
@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(user_data: UserRegister, db: Session = Depends(get_db)):
    """
    Creates a new user account
    
    Checks:
    1. Email domain must match firm domain (e.g. @venturevc.com)
    2. Email must not already be registered
    3. Password must be at least 8 characters
    
    On success: stores user in database with hashed password
    Returns: success message (not the token — user must login)
    """
    
    # Check 1: Enterprise email domain validation
    # Blocks @gmail.com, @yahoo.com etc
    if not validate_email_domain(user_data.email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Only firm email addresses are allowed. "
                   f"Please use your @{user_data.email.split('@')[-1]} "
                   f"company email."
        )
    
    # Check 2: Email already registered?
    existing_user = db.query(User).filter(
        User.email == user_data.email.lower()
    ).first()
    
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists."
        )
    
    # Check 3: Password length
    if len(user_data.password) < 8:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must be at least 8 characters long."
        )
    
    # Check 4: Role must be one of the allowed positions
    if user_data.role and user_data.role not in ALLOWED_ROLES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Role must be one of: {', '.join(sorted(ALLOWED_ROLES))}."
        )
    
    # Extract domain from email for storage
    email_domain = user_data.email.split("@")[-1]
    
    # Create new user record
    new_user = User(
        full_name=user_data.full_name,
        email=user_data.email.lower(),
        hashed_password=hash_password(user_data.password),
        role=user_data.role or "Analyst",
        firm_name=user_data.firm_name or email_domain,
        firm_domain=email_domain,
    )
    
    # Save to database
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return {
        "message": "Account created successfully. Please log in.",
        "email": new_user.email,
        "firm": new_user.firm_name
    }

# ── POST /auth/login ──────────────────────────────────
@router.post("/login", response_model=TokenResponse)
def login(user_data: UserLogin, db: Session = Depends(get_db)):
    """
    Logs in a user with email and password
    
    On success: returns JWT token + basic user info
    Frontend stores this token in localStorage
    Every future API call must include this token
    
    On failure: returns 401 Unauthorized
    """
    
    # Find user by email
    user = db.query(User).filter(
        User.email == user_data.email.lower()
    ).first()
    
    # Check user exists AND password is correct
    # We use the same error for both to prevent 
    # attackers from knowing which one failed
    if not user or not verify_password(user_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Check account is active
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This account has been deactivated. Contact your admin."
        )
    
    # Create JWT token
    # Token contains user email and expires after 8 hours
    access_token = create_access_token(
        data={"sub": user.email},
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role,
            "firm_name": user.firm_name,
            "is_admin": user.is_admin
        }
    }

# ── POST /auth/login/form ─────────────────────────────
# This is for Swagger UI testing — same as /login 
# but accepts form data instead of JSON
@router.post("/login/form")
def login_form(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    """
    Same as /auth/login but for Swagger UI
    Swagger UI sends username/password as form fields
    username field = email address
    """
    user = db.query(User).filter(
        User.email == form_data.username.lower()
    ).first()
    
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(
        data={"sub": user.email},
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer"
    }

# ── GET /auth/me ──────────────────────────────────────
@router.get("/me", response_model=UserProfile)
def get_my_profile(current_user: User = Depends(get_current_user)):
    """
    Returns the profile of whoever is currently logged in
    Frontend calls this to show real user data in:
    - Sidebar (name, role, firm)
    - Settings page (full profile)
    - Top right avatar
    
    This replaces the hardcoded "Alex Morgan" in your frontend
    """
    return current_user

# ── PUT /auth/me ──────────────────────────────────────
@router.put("/me")
def update_my_profile(
    update_data: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Updates the logged-in user's profile
    Powers the Settings page "Save changes" button
    
    Can update: name, role, phone, linkedin, bio, firm_name
    Cannot update: email (shown as read-only in Settings UI)
    """
    
    if update_data.full_name is not None:
        current_user.full_name = update_data.full_name
    if update_data.role is not None:
        current_user.role = update_data.role
    if update_data.phone is not None:
        current_user.phone = update_data.phone
    if update_data.linkedin_url is not None:
        current_user.linkedin_url = update_data.linkedin_url
    if update_data.bio is not None:
        current_user.bio = update_data.bio
    if update_data.firm_name is not None:
        current_user.firm_name = update_data.firm_name
    
    db.commit()
    db.refresh(current_user)
    
    return {
        "message": "Profile updated successfully.",
        "user": {
            "full_name": current_user.full_name,
            "role": current_user.role,
            "firm_name": current_user.firm_name
        }
    }

# ── DELETE /auth/me ───────────────────────────────────
@router.delete("/me")
def delete_my_account(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Deactivates the logged-in user's account
    Does NOT delete from database (soft delete)
    Soft delete = keeps the record but marks is_active=False
    This way audit history is preserved
    Admin can reactivate if needed
    """
    current_user.is_active = False
    db.commit()
    
    return {"message": "Account deactivated successfully."}
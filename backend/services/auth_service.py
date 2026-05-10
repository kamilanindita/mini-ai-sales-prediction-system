from fastapi import HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from datetime import timedelta
from auth import create_access_token, ACCESS_TOKEN_EXPIRE_MINUTES

# Dummy User Database
DUMMY_USER = {"username": "admin", "password": "password123"}

def login_user_service(form_data: OAuth2PasswordRequestForm):
    if form_data.username != DUMMY_USER["username"] or form_data.password != DUMMY_USER["password"]:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(data={"sub": form_data.username}, expires_delta=expires)
    return {"access_token": access_token, "token_type": "bearer"}

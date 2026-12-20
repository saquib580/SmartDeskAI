
from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    password: str = Field(min_length=12, max_length=128)


class LoginRequest(BaseModel):
    email: str = Field(min_length=3, max_length=150)
    password: str = Field(min_length=1, max_length=128)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int

class RefreshTokenResponse(BaseModel):
    refresh_token: str
    expires_in: int

class LogoutResponse(BaseModel):
    message: str

    class Config:
        orm_mode = True

class RefreshTokenResponse(BaseModel):
    refresh_token: str
    expires_in: int

    class Config:
        orm_mode = True


from pydantic import BaseModel
from typing import Optional, List, Any
from datetime import datetime


# ========== Auth ==========
class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# ========== User ==========
class UserCreate(BaseModel):
    username: str
    password: str
    email: Optional[str] = None
    status: int = 1


class UserUpdate(BaseModel):
    username: Optional[str] = None
    password: Optional[str] = None
    email: Optional[str] = None
    status: Optional[int] = None


class UserOut(BaseModel):
    id: int
    username: str
    email: Optional[str] = None
    status: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class PaginatedUsers(BaseModel):
    items: List[UserOut]
    total: int
    page: int
    page_size: int


# ========== Menu ==========
class MenuCreate(BaseModel):
    name: str
    icon: Optional[str] = None
    path: Optional[str] = None
    component: Optional[str] = None
    parent_id: int = 0
    sort_order: int = 0
    status: int = 1


class MenuUpdate(BaseModel):
    name: Optional[str] = None
    icon: Optional[str] = None
    path: Optional[str] = None
    component: Optional[str] = None
    parent_id: Optional[int] = None
    sort_order: Optional[int] = None
    status: Optional[int] = None


class MenuOut(BaseModel):
    id: int
    name: str
    icon: Optional[str] = None
    path: Optional[str] = None
    component: Optional[str] = None
    parent_id: int
    sort_order: int
    status: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    children: Optional[List[Any]] = None

    model_config = {"from_attributes": True}


# ========== API Response ==========
class ApiResponse(BaseModel):
    code: int = 0
    message: str = "成功"
    data: Optional[Any] = None

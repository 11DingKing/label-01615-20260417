from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from database import get_db
from models import User
from schemas import UserCreate, UserUpdate, UserOut, PaginatedUsers, ApiResponse
from security import hash_password
from auth import get_current_user

router = APIRouter(prefix="/api/users", tags=["用户管理"])


@router.get("")
def get_users(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    keyword: str = Query("", description="搜索关键词"),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    query = db.query(User)
    if keyword:
        query = query.filter(
            or_(User.username.contains(keyword), User.email.contains(keyword))
        )
    total = query.count()
    items = query.offset((page - 1) * page_size).limit(page_size).all()
    return ApiResponse(
        code=0,
        message="成功",
        data=PaginatedUsers(
            items=[UserOut.model_validate(u) for u in items],
            total=total, page=page, page_size=page_size,
        ).model_dump(),
    )


@router.post("")
def create_user(req: UserCreate, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    if not req.username or not req.username.strip():
        return ApiResponse(code=1, message="用户名不能为空", data=None)
    if not req.password or len(req.password) < 3:
        return ApiResponse(code=1, message="密码长度不能少于3位", data=None)
    existing = db.query(User).filter(User.username == req.username).first()
    if existing:
        return ApiResponse(code=1, message="用户名已存在", data=None)
    user = User(
        username=req.username.strip(),
        password_hash=hash_password(req.password),
        email=req.email, status=req.status,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return ApiResponse(code=0, message="创建成功", data=UserOut.model_validate(user).model_dump())


@router.put("/{user_id}")
def update_user(user_id: int, req: UserUpdate, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        return ApiResponse(code=1, message="用户不存在", data=None)
    if req.username is not None:
        if not req.username.strip():
            return ApiResponse(code=1, message="用户名不能为空", data=None)
        dup = db.query(User).filter(User.username == req.username, User.id != user_id).first()
        if dup:
            return ApiResponse(code=1, message="用户名已存在", data=None)
        user.username = req.username.strip()
    if req.password is not None:
        user.password_hash = hash_password(req.password)
    if req.email is not None:
        user.email = req.email
    if req.status is not None:
        user.status = req.status
    db.commit()
    db.refresh(user)
    return ApiResponse(code=0, message="更新成功", data=UserOut.model_validate(user).model_dump())


@router.delete("/{user_id}")
def delete_user(user_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        return ApiResponse(code=1, message="用户不存在", data=None)
    db.delete(user)
    db.commit()
    return ApiResponse(code=0, message="删除成功", data=None)

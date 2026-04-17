from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import User
from schemas import LoginRequest, TokenResponse, ApiResponse, UserOut
from security import verify_password
from auth import create_access_token, get_current_user

router = APIRouter(prefix="/api/auth", tags=["认证"])


@router.post("/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == req.username).first()
    if not user or not verify_password(req.password, user.password_hash):
        return ApiResponse(code=1, message="用户名或密码错误", data=None)

    token = create_access_token(data={"sub": str(user.id)})
    return ApiResponse(
        code=0,
        message="登录成功",
        data=TokenResponse(access_token=token).model_dump(),
    )


@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    return ApiResponse(
        code=0,
        message="成功",
        data=UserOut.model_validate(current_user).model_dump(),
    )

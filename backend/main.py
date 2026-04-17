import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from database import engine, Base, SessionLocal, get_db
from models import User
from auth import get_current_user
from seed import run_seed

# 日志配置
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # 启动时创建表并初始化种子数据
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        run_seed(db)
        logger.info("数据库初始化完成")
    finally:
        db.close()
    yield


app = FastAPI(title="管理后台 API", version="1.0.0", lifespan=lifespan)

# CORS 中间件
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


from routers.auth import router as auth_router
from routers.users import router as users_router
from routers.menus import router as menus_router

app.include_router(auth_router)
app.include_router(users_router)
app.include_router(menus_router)


@app.get("/api/health")
def health_check():
    return {"code": 0, "message": "服务运行正常", "data": None}


@app.get("/api/stats")
def get_stats(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    from models import Menu
    user_count = db.query(User).count()
    menu_count = db.query(Menu).count()
    return {
        "code": 0,
        "message": "成功",
        "data": {
            "user_count": user_count,
            "menu_count": menu_count,
        },
    }

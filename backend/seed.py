import logging
from sqlalchemy.orm import Session
from security import hash_password
from models import User, Menu

logger = logging.getLogger(__name__)


def seed_default_admin(db: Session):
    """如果数据库中没有用户，则创建默认管理员账号"""
    user_count = db.query(User).count()
    if user_count == 0:
        admin = User(
            username="admin",
            password_hash=hash_password("admin123"),
            email="admin@example.com",
            status=1,
        )
        db.add(admin)
        db.commit()
        logger.info("已创建默认管理员账号: admin")


def seed_default_menus(db: Session):
    """如果数据库中没有菜单，则创建默认菜单"""
    menu_count = db.query(Menu).count()
    if menu_count == 0:
        home = Menu(name="首页", icon="HomeOutlined", path="/dashboard", component="DashboardPage", parent_id=0, sort_order=0, status=1)
        db.add(home)
        db.flush()

        system = Menu(name="系统管理", icon="SettingOutlined", path="/system", component=None, parent_id=0, sort_order=1, status=1)
        db.add(system)
        db.flush()

        users = Menu(name="用户管理", icon="UserOutlined", path="/system/users", component="UserManagementPage", parent_id=system.id, sort_order=0, status=1)
        db.add(users)

        menus = Menu(name="菜单管理", icon="MenuOutlined", path="/system/menus", component="MenuManagementPage", parent_id=system.id, sort_order=1, status=1)
        db.add(menus)

        db.commit()
        logger.info("已创建默认菜单数据")


def run_seed(db: Session):
    seed_default_admin(db)
    seed_default_menus(db)

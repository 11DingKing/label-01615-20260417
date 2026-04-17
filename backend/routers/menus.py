from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import Menu, User
from schemas import MenuCreate, MenuUpdate, MenuOut, ApiResponse
from auth import get_current_user

router = APIRouter(prefix="/api/menus", tags=["菜单管理"])


def build_tree(menus: List[Menu], parent_id: int = 0) -> list:
    tree = []
    for menu in menus:
        if menu.parent_id == parent_id:
            node = MenuOut.model_validate(menu).model_dump()
            node["children"] = build_tree(menus, menu.id)
            if not node["children"]:
                node["children"] = None
            tree.append(node)
    tree.sort(key=lambda x: x["sort_order"])
    return tree


def get_descendant_ids(db: Session, parent_id: int) -> List[int]:
    ids = []
    children = db.query(Menu).filter(Menu.parent_id == parent_id).all()
    for child in children:
        ids.append(child.id)
        ids.extend(get_descendant_ids(db, child.id))
    return ids


@router.get("/tree")
def get_menu_tree(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    menus = db.query(Menu).filter(Menu.status == 1).all()
    tree = build_tree(menus)
    return ApiResponse(code=0, message="成功", data=tree)


@router.get("")
def get_menu_list(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    menus = db.query(Menu).order_by(Menu.sort_order).all()
    tree = build_tree(menus)
    return ApiResponse(code=0, message="成功", data=tree)


@router.post("")
def create_menu(req: MenuCreate, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    if not req.name or not req.name.strip():
        return ApiResponse(code=1, message="菜单名称不能为空", data=None)
    if req.parent_id != 0:
        parent = db.query(Menu).filter(Menu.id == req.parent_id).first()
        if not parent:
            return ApiResponse(code=1, message="父菜单不存在", data=None)
    menu = Menu(
        name=req.name.strip(), icon=req.icon, path=req.path,
        component=req.component, parent_id=req.parent_id,
        sort_order=req.sort_order, status=req.status,
    )
    db.add(menu)
    db.commit()
    db.refresh(menu)
    return ApiResponse(code=0, message="创建成功", data=MenuOut.model_validate(menu).model_dump())


@router.put("/{menu_id}")
def update_menu(menu_id: int, req: MenuUpdate, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    menu = db.query(Menu).filter(Menu.id == menu_id).first()
    if not menu:
        return ApiResponse(code=1, message="菜单不存在", data=None)
    if req.name is not None:
        if not req.name.strip():
            return ApiResponse(code=1, message="菜单名称不能为空", data=None)
        menu.name = req.name.strip()
    if req.icon is not None:
        menu.icon = req.icon
    if req.path is not None:
        menu.path = req.path
    if req.component is not None:
        menu.component = req.component
    if req.parent_id is not None:
        if req.parent_id != 0:
            parent = db.query(Menu).filter(Menu.id == req.parent_id).first()
            if not parent:
                return ApiResponse(code=1, message="父菜单不存在", data=None)
        menu.parent_id = req.parent_id
    if req.sort_order is not None:
        menu.sort_order = req.sort_order
    if req.status is not None:
        menu.status = req.status
    db.commit()
    db.refresh(menu)
    return ApiResponse(code=0, message="更新成功", data=MenuOut.model_validate(menu).model_dump())


@router.delete("/{menu_id}")
def delete_menu(menu_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    menu = db.query(Menu).filter(Menu.id == menu_id).first()
    if not menu:
        return ApiResponse(code=1, message="菜单不存在", data=None)
    descendant_ids = get_descendant_ids(db, menu_id)
    if descendant_ids:
        db.query(Menu).filter(Menu.id.in_(descendant_ids)).delete(synchronize_session=False)
    db.delete(menu)
    db.commit()
    return ApiResponse(code=0, message="删除成功", data=None)

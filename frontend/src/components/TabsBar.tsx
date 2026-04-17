import { useEffect } from "react";
import { Tabs } from "antd";
import { useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "../store";
import { addTab, removeTab, setActiveTab } from "../store/tabSlice";
import type { MenuItem } from "../types/menu";
import "./TabsBar.less";

/**
 * 在菜单树中递归查找指定路径对应的菜单项
 */
function findMenuByPath(menus: MenuItem[], path: string): MenuItem | null {
  for (const m of menus) {
    if (m.path === path) return m;
    if (m.children) {
      const found = findMenuByPath(m.children, path);
      if (found) return found;
    }
  }
  return null;
}

export default function TabsBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { tabs, activeKey } = useSelector((s: RootState) => s.tab);
  const menus = useSelector((s: RootState) => s.menu.menus);

  /**
   * 核心修复：监听 location.pathname 变化，实现 URL → Tab 双向同步
   * 场景覆盖：浏览器前进/后退、直接输入深链接、页面刷新
   */
  useEffect(() => {
    const currentPath = location.pathname;

    // 忽略登录页和根路径
    if (currentPath === "/login" || currentPath === "/") return;

    // 如果当前路径的 Tab 已存在，仅切换激活态
    const existingTab = tabs.find((t) => t.key === currentPath);
    if (existingTab) {
      if (activeKey !== currentPath) {
        dispatch(setActiveTab(currentPath));
      }
      return;
    }

    // Tab 不存在：根据菜单数据创建新 Tab
    if (currentPath === "/dashboard") {
      dispatch(addTab({ key: "/dashboard", label: "首页", closable: false }));
    } else if (menus.length > 0) {
      const menu = findMenuByPath(menus, currentPath);
      if (menu) {
        dispatch(addTab({ key: menu.path!, label: menu.name, closable: true }));
      }
    }
  }, [location.pathname, menus]);

  const onChange = (key: string) => {
    dispatch(setActiveTab(key));
    navigate(key);
  };

  const onEdit = (targetKey: unknown, action: "add" | "remove") => {
    if (action === "remove" && typeof targetKey === "string") {
      // 先计算关闭后应激活的 Tab
      const idx = tabs.findIndex((t) => t.key === targetKey);
      const remainingTabs = tabs.filter((t) => t.key !== targetKey);
      const newIdx = Math.min(idx, remainingTabs.length - 1);
      const newTab = remainingTabs[newIdx >= 0 ? newIdx : 0];

      dispatch(removeTab(targetKey));

      // 如果关闭的是当前激活的 Tab，导航到新的激活 Tab
      if (targetKey === activeKey && newTab) {
        navigate(newTab.key);
      }
    }
  };

  const items = tabs.map((t) => ({
    key: t.key,
    label: t.label,
    closable: t.closable,
  }));

  return (
    <div className="tabs-bar">
      <Tabs
        type="editable-card"
        hideAdd
        activeKey={activeKey}
        onChange={onChange}
        onEdit={onEdit}
        items={items}
        size="small"
      />
    </div>
  );
}

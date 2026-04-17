import { Menu } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import * as Icons from '@ant-design/icons';
import type { RootState } from '../store';
import type { MenuItem } from '../types/menu';
import { addTab } from '../store/tabSlice';
import React from 'react';

const iconMap: Record<string, React.ReactNode> = {
  HomeOutlined: <Icons.HomeOutlined />,
  SettingOutlined: <Icons.SettingOutlined />,
  UserOutlined: <Icons.UserOutlined />,
  MenuOutlined: <Icons.MenuOutlined />,
  AppstoreOutlined: <Icons.AppstoreOutlined />,
  DashboardOutlined: <Icons.DashboardOutlined />,
};

function buildMenuItems(menus: MenuItem[]): any[] {
  return menus.map((m) => {
    const item: any = {
      key: m.path || String(m.id),
      icon: m.icon ? iconMap[m.icon] || null : null,
      label: m.name,
    };
    if (m.children && m.children.length > 0) {
      item.children = buildMenuItems(m.children);
    }
    return item;
  });
}

export default function SidebarMenu() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const menus = useSelector((s: RootState) => s.menu.menus);

  const items = buildMenuItems(menus);

  const onClick = ({ key }: { key: string }) => {
    // 找到对应菜单获取 label
    const findMenu = (list: MenuItem[]): MenuItem | null => {
      for (const m of list) {
        if (m.path === key) return m;
        if (m.children) {
          const found = findMenu(m.children);
          if (found) return found;
        }
      }
      return null;
    };
    const menu = findMenu(menus);
    if (menu) {
      dispatch(addTab({ key: menu.path!, label: menu.name, closable: menu.path !== '/dashboard' }));
    }
    navigate(key);
  };

  // 计算展开的 keys
  const getOpenKeys = (): string[] => {
    const keys: string[] = [];
    const find = (list: MenuItem[], parents: string[]) => {
      for (const m of list) {
        if (m.path === location.pathname) {
          keys.push(...parents.map((_, i) => parents.slice(0, i + 1).join('')));
          // 添加父级 key
          for (const p of parents) keys.push(p);
        }
        if (m.children) find(m.children, [...parents, m.path || String(m.id)]);
      }
    };
    find(menus, []);
    return [...new Set(keys)];
  };

  return (
    <Menu
      mode="inline"
      theme="dark"
      selectedKeys={[location.pathname]}
      defaultOpenKeys={getOpenKeys()}
      items={items}
      onClick={onClick}
      style={{ borderRight: 0, background: 'transparent' }}
    />
  );
}

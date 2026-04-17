import React, { lazy } from 'react';

/**
 * 统一的页面组件注册表
 * 新增页面时只需在此处添加映射，KeepAlive 和动态路由会自动生效
 */

// 组件名称 -> 懒加载组件 的映射（用于动态路由生成）
export const componentMap: Record<string, React.LazyExoticComponent<React.ComponentType>> = {
  DashboardPage: lazy(() => import('../pages/DashboardPage')),
  UserManagementPage: lazy(() => import('../pages/system/UserManagementPage')),
  MenuManagementPage: lazy(() => import('../pages/system/MenuManagementPage')),
};

// 路径 -> 组件名称 的映射（用于 KeepAlive 根据路径查找组件）
// 此映射在菜单加载后由 MainLayout 动态构建，这里提供默认的静态映射作为兜底
export const defaultPathComponentMap: Record<string, string> = {
  '/dashboard': 'DashboardPage',
  '/system/users': 'UserManagementPage',
  '/system/menus': 'MenuManagementPage',
};

/**
 * 根据菜单数据构建 路径 -> 组件名称 的映射
 */
export function buildPathComponentMap(menus: { path?: string | null; component?: string | null; children?: any[] | null }[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const menu of menus) {
    if (menu.path && menu.component) {
      map[menu.path] = menu.component;
    }
    if (menu.children && menu.children.length > 0) {
      Object.assign(map, buildPathComponentMap(menu.children));
    }
  }
  return map;
}

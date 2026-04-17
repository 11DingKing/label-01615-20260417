import React, { Suspense } from 'react';
import { Navigate } from 'react-router-dom';
import type { RouteObject } from 'react-router-dom';
import type { MenuItem } from '../types/menu';
import { Spin } from 'antd';
import { componentMap } from './componentRegistry';

function wrapSuspense(Comp: React.LazyExoticComponent<React.ComponentType>) {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: 'center' }}><Spin size="large" /></div>}>
      <Comp />
    </Suspense>
  );
}

function flattenMenus(menus: MenuItem[]): RouteObject[] {
  const routes: RouteObject[] = [];

  for (const menu of menus) {
    if (menu.path && menu.component && componentMap[menu.component]) {
      routes.push({
        path: menu.path.startsWith('/') ? menu.path.slice(1) : menu.path,
        element: wrapSuspense(componentMap[menu.component]),
      });
    }
    if (menu.children && menu.children.length > 0) {
      routes.push(...flattenMenus(menu.children));
    }
  }

  return routes;
}

export function generateDynamicRoutes(menus: MenuItem[]): RouteObject[] {
  const routes = flattenMenus(menus);
  // 根路径重定向到首页
  routes.unshift({ index: true, element: <Navigate to="/dashboard" replace /> });
  return routes;
}

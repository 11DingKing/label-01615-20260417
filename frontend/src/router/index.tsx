import { useRoutes, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import LoginPage from '../pages/LoginPage';
import NotFoundPage from '../pages/NotFoundPage';
import MainLayout from '../layouts/MainLayout';
import AuthGuard from './AuthGuard';
import { generateDynamicRoutes } from './dynamicRoutes';

export default function AppRouter() {
  const { menus, routesLoaded } = useSelector((s: RootState) => s.menu);
  const token = localStorage.getItem('token');

  // 路由未加载时，用通配子路由让所有路径都能匹配到 MainLayout
  // MainLayout 内部会加载菜单数据，加载完成后 routesLoaded=true，动态路由自动生效
  const dynamicChildren = routesLoaded
    ? generateDynamicRoutes(menus)
    : [{ path: '*', element: null }];

  const routes = useRoutes([
    { path: '/login', element: <LoginPage /> },
    {
      path: '/',
      element: (
        <AuthGuard>
          <MainLayout />
        </AuthGuard>
      ),
      children: dynamicChildren,
    },
    { path: '*', element: token ? <NotFoundPage /> : <Navigate to="/login" replace /> },
  ]);

  return routes;
}

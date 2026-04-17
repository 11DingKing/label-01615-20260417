import { useState, useEffect } from 'react';
import { Layout, Spin, message } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store';
import type { MenuItem } from '../types/menu';
import { setMenus } from '../store/menuSlice';
import { setUser, logout } from '../store/authSlice';
import { resetTabs, addTab } from '../store/tabSlice';
import { getMenuTreeApi } from '../api/menus';
import { getMeApi } from '../api/auth';
import SidebarMenu from '../components/SidebarMenu';
import TabsBar from '../components/TabsBar';
import KeepAlive from '../components/KeepAlive';
import { UserOutlined, LogoutOutlined } from '@ant-design/icons';
import { Dropdown } from 'antd';
import './MainLayout.less';

const { Header, Sider, Content } = Layout;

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

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { routesLoaded } = useSelector((s: RootState) => s.menu);
  const user = useSelector((s: RootState) => s.auth.user);

  useEffect(() => {
    const init = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/login', { replace: true });
          return;
        }
        // 获取用户信息
        const meRes: any = await getMeApi();
        if (meRes.code === 0) {
          dispatch(setUser(meRes.data));
        }
        // 获取菜单
        const menuRes: any = await getMenuTreeApi();
        if (menuRes.code === 0) {
          const menuData = menuRes.data;
          dispatch(setMenus(menuData));
          // 默认添加首页 tab
          dispatch(addTab({ key: '/dashboard', label: '首页', closable: false }));

          // 刷新场景：根据当前 URL 路径初始化对应的 Tab
          const currentPath = location.pathname;
          if (currentPath && currentPath !== '/' && currentPath !== '/dashboard') {
            const menu = findMenuByPath(menuData, currentPath);
            if (menu) {
              dispatch(addTab({ key: menu.path!, label: menu.name, closable: true }));
            }
          }
        }
      } catch (err: any) {
        // 401 已由 axios 拦截器处理，这里不再重复提示
        if (err?.response?.status !== 401) {
          message.error('加载数据失败');
        }
      } finally {
        setLoading(false);
      }
    };
    if (!routesLoaded) {
      init();
    } else {
      setLoading(false);
    }
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(resetTabs());
    navigate('/login', { replace: true });
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" tip="加载中..." />
      </div>
    );
  }

  const dropdownItems = {
    items: [
      { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', onClick: handleLogout },
    ],
  };

  return (
    <Layout className="main-layout">
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        width={220}
        className="main-sider"
      >
        <div className="logo">{collapsed ? '后台' : '管理后台'}</div>
        <SidebarMenu />
      </Sider>
      <Layout>
        <Header className="main-header">
          <div className="header-right">
            <Dropdown menu={dropdownItems}>
              <span className="user-info">
                <UserOutlined /> {user?.username || '管理员'}
              </span>
            </Dropdown>
          </div>
        </Header>
        <TabsBar />
        <Content className="main-content">
          <KeepAlive />
        </Content>
      </Layout>
    </Layout>
  );
}

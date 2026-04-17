import { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Spin } from 'antd';
import { UserOutlined, MenuOutlined, SafetyOutlined, DashboardOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { getStatsApi } from '../api/stats';

export default function DashboardPage() {
  const user = useSelector((s: RootState) => s.auth.user);
  const [stats, setStats] = useState<{ user_count: number; menu_count: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res: any = await getStatsApi();
        if (res.code === 0) {
          setStats(res.data);
        }
      } catch { /* handled by interceptor */ } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <h2 style={{ margin: 0, color: '#0e1726' }}>
          欢迎回来，{user?.username || '管理员'}
        </h2>
        <p style={{ color: '#64748b', marginTop: 8 }}>这是管理后台系统的首页，您可以通过左侧菜单导航到各个功能模块。</p>
      </Card>
      <Spin spinning={loading}>
        <Row gutter={16}>
          <Col span={6}>
            <Card>
              <Statistic title="系统用户" value={stats?.user_count ?? '-'} prefix={<UserOutlined style={{ color: '#0891b2' }} />} />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic title="菜单数量" value={stats?.menu_count ?? '-'} prefix={<MenuOutlined style={{ color: '#0284c7' }} />} />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic title="系统状态" value="正常" prefix={<SafetyOutlined style={{ color: '#059669' }} />} />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic title="系统版本" value="1.0.0" prefix={<DashboardOutlined style={{ color: '#64748b' }} />} />
            </Card>
          </Col>
        </Row>
      </Spin>
    </div>
  );
}

import { useState, useEffect, useCallback } from 'react';
import { Table, Button, Space, Modal, Form, Input, InputNumber, Select, TreeSelect, message, Popconfirm, Tag, Card } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useDispatch } from 'react-redux';
import { getMenuListApi, getMenuTreeApi, createMenuApi, updateMenuApi, deleteMenuApi } from '../../api/menus';
import { setMenus } from '../../store/menuSlice';
import type { MenuItem } from '../../types/menu';

const iconOptions = [
  { value: 'HomeOutlined', label: 'HomeOutlined' },
  { value: 'SettingOutlined', label: 'SettingOutlined' },
  { value: 'UserOutlined', label: 'UserOutlined' },
  { value: 'MenuOutlined', label: 'MenuOutlined' },
  { value: 'AppstoreOutlined', label: 'AppstoreOutlined' },
  { value: 'DashboardOutlined', label: 'DashboardOutlined' },
];

function flattenToTreeData(menus: MenuItem[]): any[] {
  return menus.map((m) => ({
    title: m.name,
    value: m.id,
    children: m.children ? flattenToTreeData(m.children) : [],
  }));
}

export default function MenuManagementPage() {
  const [menus, setLocalMenus] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState<MenuItem | null>(null);
  const [form] = Form.useForm();
  const dispatch = useDispatch();

  // 回写全局菜单状态（侧边栏和动态路由实时更新）
  const refreshGlobalMenus = useCallback(async () => {
    try {
      const treeRes: any = await getMenuTreeApi();
      if (treeRes.code === 0) {
        dispatch(setMenus(treeRes.data));
      }
    } catch { /* handled */ }
  }, [dispatch]);

  const fetchMenus = useCallback(async () => {
    setLoading(true);
    try {
      const res: any = await getMenuListApi();
      if (res.code === 0) setLocalMenus(res.data);
    } catch { /* handled */ } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchMenus(); }, [fetchMenus]);

  const handleCreate = () => {
    setEditingMenu(null);
    form.resetFields();
    form.setFieldsValue({ parent_id: 0, sort_order: 0, status: 1 });
    setModalOpen(true);
  };

  const handleEdit = (record: MenuItem) => {
    setEditingMenu(record);
    form.setFieldsValue({
      name: record.name, icon: record.icon, path: record.path,
      component: record.component, parent_id: record.parent_id || 0,
      sort_order: record.sort_order, status: record.status,
    });
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    const res: any = await deleteMenuApi(id);
    if (res.code === 0) {
      message.success('删除成功');
      fetchMenus();
      refreshGlobalMenus(); // 回写全局状态
    }
    else message.error(res.message);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      let res: any;
      if (editingMenu) {
        res = await updateMenuApi(editingMenu.id, values);
      } else {
        res = await createMenuApi(values);
      }
      if (res.code === 0) {
        message.success(editingMenu ? '更新成功' : '创建成功');
        setModalOpen(false);
        fetchMenus();
        refreshGlobalMenus(); // 回写全局状态
      } else {
        message.error(res.message);
      }
    } catch { /* validation */ }
  };

  const columns = [
    { title: '菜单名称', dataIndex: 'name', key: 'name' },
    { title: '图标', dataIndex: 'icon', key: 'icon', render: (v: string) => v || '-' },
    { title: '路径', dataIndex: 'path', key: 'path', render: (v: string) => v || '-' },
    { title: '组件', dataIndex: 'component', key: 'component', render: (v: string) => v || '-' },
    { title: '排序', dataIndex: 'sort_order', key: 'sort_order', width: 80 },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 80,
      render: (v: number) => v === 1 ? <Tag color="cyan">启用</Tag> : <Tag color="default">禁用</Tag>,
    },
    {
      title: '操作', key: 'action', width: 160,
      render: (_: unknown, record: MenuItem) => (
        <Space>
          <Button type="link" size="small" onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="删除该菜单将同时删除所有子菜单，确定？" onConfirm={() => handleDelete(record.id)} okText="确定" cancelText="取消">
            <Button type="link" size="small" danger>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const treeData = [{ title: '顶级菜单', value: 0, children: flattenToTreeData(menus) }];

  return (
    <Card>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>新增菜单</Button>
      </div>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={menus}
        loading={loading}
        pagination={false}
        expandable={{ childrenColumnName: 'children' }}
      />
      <Modal
        title={editingMenu ? '编辑菜单' : '新增菜单'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        okText="确定"
        cancelText="取消"
        width={520}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="菜单名称" rules={[{ required: true, message: '请输入菜单名称' }]}>
            <Input placeholder="请输入菜单名称" />
          </Form.Item>
          <Form.Item name="parent_id" label="父级菜单">
            <TreeSelect treeData={treeData} placeholder="请选择父级菜单" treeDefaultExpandAll />
          </Form.Item>
          <Form.Item name="icon" label="图标">
            <Select options={iconOptions} placeholder="请选择图标" allowClear />
          </Form.Item>
          <Form.Item name="path" label="路由路径">
            <Input placeholder="如 /system/users" />
          </Form.Item>
          <Form.Item name="component" label="组件名称">
            <Input placeholder="如 UserManagementPage" />
          </Form.Item>
          <Form.Item name="sort_order" label="排序">
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select options={[{ value: 1, label: '启用' }, { value: 0, label: '禁用' }]} />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}

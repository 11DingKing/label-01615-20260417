# 管理后台系统 (Admin Dashboard)

基于前后端分离架构的管理后台系统，支持登录认证、用户管理、菜单管理、动态路由和标签页导航。

## 技术栈

- **前端**：React 18 + TypeScript + Vite + Ant Design 6.x + Redux Toolkit + React Router DOM 6 + Less
- **后端**：Python FastAPI + SQLAlchemy + SQLite + PyJWT + bcrypt
- **部署**：Docker Compose + Nginx 反向代理

## 系统架构

```
┌─────────────────────────────────────────────────┐
│                   浏览器                         │
│  ┌───────────┐  ┌──────────┐  ┌──────────────┐  │
│  │  登录页    │  │  主布局   │  │   404 页面   │  │
│  └───────────┘  │ ┌──────┐ │  └──────────────┘  │
│                 │ │侧边栏 │ │                    │
│                 │ │ 菜单  │ │                    │
│                 │ ├──────┤ │                    │
│                 │ │Tab 栏 │ │                    │
│                 │ ├──────┤ │                    │
│                 │ │KeepAlive│                    │
│                 │ │ 内容区 │ │                    │
│                 │ └──────┘ │                    │
│                 └──────────┘                    │
└───────────────────┬─────────────────────────────┘
                    │ HTTP (axios)
┌───────────────────▼─────────────────────────────┐
│              Nginx (端口 8081)                    │
│  ┌─────────────┐     ┌────────────────────────┐  │
│  │ 静态资源服务  │     │  /api → 后端反向代理    │  │
│  └─────────────┘     └───────────┬────────────┘  │
└──────────────────────────────────┼───────────────┘
                                   │
┌──────────────────────────────────▼───────────────┐
│           FastAPI 后端 (端口 8000)                 │
│  ┌──────┐  ┌──────────┐  ┌──────────┐           │
│  │ Auth │  │ Users API│  │Menus API │           │
│  │ API  │  │(CRUD/分页)│  │(CRUD/树形)│           │
│  └──┬───┘  └────┬─────┘  └────┬─────┘           │
│     └───────────┼─────────────┘                  │
│           ┌─────▼─────┐                          │
│           │  SQLite DB │                          │
│           └───────────┘                          │
└──────────────────────────────────────────────────┘
```

## 题目内容

请使用ts\vite\react\antd6.x\react-router-dom\redux-toolkit、less搭建管理后台项目,该项目具备登录功能、登录,用户管理、菜单管理菜单。管理后台路由除登录和404页面其他路由接口获取。管理后台顶部导航位置使用tab记录每次打开过的菜单，并且点击保留上次离开的记录

## 功能模块

### 🔐 登录认证

- JWT Bearer Token 认证机制，24 小时有效期
- bcrypt 密码加盐哈希存储
- 前端 AuthGuard 路由守卫，未登录自动跳转
- axios 拦截器统一处理 401 认证过期

### 👥 用户管理

- 用户列表分页展示（支持自定义每页条数）
- 按用户名/邮箱搜索过滤
- 用户新增（自动密码哈希）、编辑、删除
- 表单校验（用户名必填、密码长度、邮箱格式）

### 📋 菜单管理

- 树形结构展示菜单层级关系
- 菜单新增/编辑（支持选择父级菜单、图标、路径、组件名称、排序、状态）
- 菜单删除（支持级联删除所有子菜单）
- **菜单修改后实时回写全局状态**：增删改操作成功后自动刷新侧边栏导航和动态路由，无需手动刷新页面

### 🔄 动态路由

- 登录页和 404 页为静态路由
- 其余业务路由从后端 `/api/menus/tree` 接口动态获取
- 组件注册表统一管理页面映射，支持懒加载
- 路由配置变更后自动重新生成

### 📑 标签页导航

- 顶部 Tab 栏记录每个已打开的菜单页面
- Tab 切换保留上次离开的完整页面状态（KeepAlive 机制，CSS display 控制显隐）
- 首页 Tab 不可关闭，关闭其他 Tab 自动跳转到最近的 Tab
- **Tab/URL 双向同步**：浏览器前进/后退、直接输入深链接、页面刷新时自动创建并激活对应 Tab

## 目录结构

```
├── backend/                        # 后端服务（Python FastAPI）
│   ├── routers/                    # 路由模块
│   │   ├── auth.py                 # 认证路由（登录、获取当前用户）
│   │   ├── menus.py                # 菜单管理路由（CRUD、树形结构）
│   │   └── users.py                # 用户管理路由（CRUD、分页搜索）
│   ├── auth.py                     # JWT 认证逻辑（token 生成与验证）
│   ├── database.py                 # 数据库配置（SQLAlchemy + SQLite）
│   ├── Dockerfile                  # 后端 Docker 镜像构建
│   ├── main.py                     # FastAPI 应用入口
│   ├── models.py                   # 数据模型（User、Menu）
│   ├── requirements.txt            # Python 依赖
│   ├── schemas.py                  # Pydantic 请求/响应模型
│   ├── security.py                 # 密码安全（bcrypt 哈希与验证）
│   └── seed.py                     # 种子数据（默认管理员和菜单）
├── frontend/                       # 前端应用（React + TypeScript）
│   ├── src/
│   │   ├── api/                    # API 请求层
│   │   │   ├── auth.ts             # 认证接口
│   │   │   ├── menus.ts            # 菜单接口
│   │   │   ├── request.ts          # axios 封装（拦截器、错误处理）
│   │   │   ├── stats.ts            # 统计数据接口
│   │   │   └── users.ts            # 用户接口
│   │   ├── components/             # 公共组件
│   │   │   ├── KeepAlive.tsx       # 页面状态保持组件
│   │   │   ├── SidebarMenu.tsx     # 侧边栏菜单组件
│   │   │   └── TabsBar.tsx         # 顶部标签栏组件（含 URL 双向同步）
│   │   ├── layouts/                # 布局组件
│   │   │   ├── MainLayout.tsx      # 主布局（侧边栏 + Header + Tab + 内容区）
│   │   │   └── MainLayout.less     # 主布局样式
│   │   ├── pages/                  # 页面组件
│   │   │   ├── system/
│   │   │   │   ├── MenuManagementPage.tsx  # 菜单管理页（含全局状态回写）
│   │   │   │   └── UserManagementPage.tsx  # 用户管理页
│   │   │   ├── DashboardPage.tsx   # 首页仪表盘
│   │   │   ├── LoginPage.tsx       # 登录页
│   │   │   └── NotFoundPage.tsx    # 404 页面
│   │   ├── router/                 # 路由配置
│   │   │   ├── AuthGuard.tsx       # 路由守卫
│   │   │   ├── componentRegistry.tsx # 组件注册表
│   │   │   ├── dynamicRoutes.tsx   # 动态路由生成
│   │   │   └── index.tsx           # 路由入口
│   │   ├── store/                  # Redux 状态管理
│   │   │   ├── authSlice.ts        # 认证状态
│   │   │   ├── index.ts            # Store 配置
│   │   │   ├── menuSlice.ts        # 菜单状态
│   │   │   └── tabSlice.ts         # 标签页状态
│   │   ├── styles/
│   │   │   └── global.less         # 全局样式
│   │   ├── types/                  # TypeScript 类型定义
│   │   ├── App.tsx                 # 应用根组件
│   │   └── main.tsx                # 应用入口
│   ├── Dockerfile                  # 前端 Docker 构建（多阶段：构建 + nginx）
│   ├── nginx.conf                  # nginx 配置（静态资源 + API 反向代理）
│   ├── package.json                # 前端依赖
│   └── vite.config.ts              # Vite 构建配置
├── docker-compose.yml              # Docker Compose 编排
├── .gitignore
└── README.md                       # 项目说明文档
```

## 快速启动

### Docker 一键启动（推荐）

```bash
docker-compose up --build -d
```

### 手动启动

#### 后端

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

#### 前端

```bash
cd frontend
npm install
npm run dev
```

## 服务地址

| 服务                | 地址                                                          |
| ------------------- | ------------------------------------------------------------- |
| 前端                | http://localhost:8081 (Docker) / http://localhost:3000 (开发) |
| 后端 API            | http://localhost:8000                                         |
| API 文档（Swagger） | http://localhost:8000/docs                                    |
| API 文档（ReDoc）   | http://localhost:8000/redoc                                   |

## 测试账号

| 用户名 | 密码     |
| ------ | -------- |
| admin  | admin123 |

## 环境变量配置

| 变量名           | 说明                                 | 默认值                            |
| ---------------- | ------------------------------------ | --------------------------------- |
| `JWT_SECRET_KEY` | JWT 签名密钥（**生产环境必须修改**） | `admin-dashboard-secret-key-2024` |

生产部署时，可在 `.env` 文件或 `docker-compose.yml` 中设置：

```bash
# .env 文件
JWT_SECRET_KEY=your-production-secret-key-here
```

```yaml
# docker-compose.yml 中已配置
environment:
  - JWT_SECRET_KEY=${JWT_SECRET_KEY:-admin-dashboard-secret-key-2024}
```

## 开发指南

### 前端开发

- **包管理器**：npm
- **开发服务器**：`npm run dev`（默认端口 3000，已配置 API 代理到后端 8000 端口）
- **构建生产包**：`npm run build`
- **状态管理**：Redux Toolkit，分为 authSlice（认证）、menuSlice（菜单）、tabSlice（标签页）
- **样式方案**：Less + Ant Design 6.x ConfigProvider 主题定制

### 后端开发

- **框架**：FastAPI（自动生成 OpenAPI 文档）
- **数据库**：SQLite（开发环境自动创建 `admin.db`）
- **启动时自动**：建表 + 初始化默认管理员和菜单种子数据
- **API 风格**：RESTful，统一 `{ code, message, data }` 响应格式

### API 接口概览

| 方法   | 路径              | 说明             | 认证 |
| ------ | ----------------- | ---------------- | ---- |
| POST   | `/api/auth/login` | 用户登录         | 否   |
| GET    | `/api/auth/me`    | 获取当前用户     | 是   |
| GET    | `/api/users`      | 用户列表（分页） | 是   |
| POST   | `/api/users`      | 创建用户         | 是   |
| PUT    | `/api/users/{id}` | 更新用户         | 是   |
| DELETE | `/api/users/{id}` | 删除用户         | 是   |
| GET    | `/api/menus/tree` | 菜单树           | 是   |
| GET    | `/api/menus`      | 菜单列表         | 是   |
| POST   | `/api/menus`      | 创建菜单         | 是   |
| PUT    | `/api/menus/{id}` | 更新菜单         | 是   |
| DELETE | `/api/menus/{id}` | 删除菜单（级联） | 是   |

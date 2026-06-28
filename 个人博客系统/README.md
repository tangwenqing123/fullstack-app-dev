# 个人博客系统

一个基于 React + Node.js + Express + MySQL 的个人博客系统。

## 功能特性

- ✅ 用户注册/登录（JWT 认证）
- ✅ 文章发布、编辑、删除
- ✅ Markdown 文章编辑器（实时预览）
- ✅ 文章分类和标签
- ✅ 文章搜索和分页
- ✅ 个人中心（修改资料、密码）
- ✅ 响应式设计（深色主题）

## 技术栈

### 后端
- Node.js + Express
- MySQL + mysql2
- JWT 认证
- bcryptjs 密码加密

### 前端
- React 18 + TypeScript
- Vite
- Tailwind CSS
- React Router v6
- react-markdown + react-syntax-highlighter
- Axios

## 项目结构

```
blog/
├── backend/               # 后端项目
│   ├── src/
│   │   ├── config/       # 数据库配置
│   │   ├── controllers/  # 控制器
│   │   ├── middleware/   # 中间件
│   │   ├── models/      # 数据模型
│   │   ├── routes/      # 路由
│   │   └── utils/       # 工具函数
│   ├── database.sql     # 数据库脚本
│   └── package.json
│
├── frontend/             # 前端项目
│   ├── src/
│   │   ├── components/  # 组件
│   │   ├── context/    # 状态管理
│   │   ├── pages/      # 页面
│   │   ├── services/   # API 服务
│   │   └── types/      # TypeScript 类型
│   └── package.json
│
└── README.md
```

## 快速开始

### 1. 准备工作

确保已安装：
- Node.js (18+)
- MySQL (5.7+)

### 2. 数据库配置

1. 登录 MySQL：
```bash
mysql -u root -p
```

2. 执行数据库脚本：
```sql
source /path/to/backend/database.sql
```

或者在 MySQL 客户端中复制 `backend/database.sql` 内容执行。

3. 修改后端配置：
编辑 `backend/.env` 文件，设置数据库连接信息：
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=blog_db
JWT_SECRET=your_jwt_secret_key
```

### 3. 启动后端

```bash
cd backend
npm install
npm run dev
```

后端服务将在 http://localhost:5000 运行

### 4. 启动前端

```bash
cd frontend
npm install
npm run dev
```

前端应用将在 http://localhost:3000 运行

### 5. 访问系统

打开浏览器访问 http://localhost:3000

## API 接口

### 认证
- `POST /api/auth/register` - 注册
- `POST /api/auth/login` - 登录
- `GET /api/auth/me` - 获取当前用户

### 文章
- `GET /api/posts` - 获取文章列表（支持分页、搜索）
- `GET /api/posts/:id` - 获取文章详情
- `POST /api/posts` - 创建文章（需登录）
- `PUT /api/posts/:id` - 更新文章（需登录，作者）
- `DELETE /api/posts/:id` - 删除文章（需登录，作者）

### 用户
- `GET /api/user/profile` - 获取个人资料
- `PUT /api/user/profile` - 更新个人资料
- `PUT /api/user/password` - 修改密码

### 分类
- `GET /api/categories` - 获取所有分类

## 扩展功能

后续可扩展的功能：
- 评论系统
- 点赞功能
- 文章草稿
- 图片上传
- RSS 订阅
- SEO 优化

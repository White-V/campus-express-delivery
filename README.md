# 校园快递代取平台

基于 Node.js + Express + MySQL 后端，Vue 3 + Element Plus 前端的校园快递代取 Web 应用。

## 功能概述

- 用户注册 / 登录（JWT Token）
- 普通用户发布取件订单（选择快递站、填写取件码、按物品规格定价、4 楼以上超大件加收 ¥2）
- 配送员接单 / 开始配送 / 完成配送
- 订单状态流转：待接单 → 已接单 → 配送中 → 已完成（可取消待接单订单）
- 订单列表、筛选、搜索、订单详情
- 个人中心（修改手机号、密码）

## 目录结构

```
校园快递配送系统/
├── 开发文档.md              # 项目设计与业务说明文档
├── backend/                 # 后端（Express + MySQL）
│   ├── app.js               # 入口
│   ├── config/              # 配置、数据库连接、初始化脚本
│   ├── middleware/          # JWT 鉴权
│   ├── models/              # 数据模型
│   ├── controllers/         # 控制器
│   ├── routes/              # 路由
│   └── package.json
└── frontend/                # 前端（Vue 3 + Element Plus + Vite）
    ├── src/
    │   ├── views/           # 页面
    │   ├── api/             # 接口封装
    │   ├── stores/          # Pinia 状态
    │   ├── router/          # 路由
    │   ├── utils/           # request 拦截器、常量
    │   └── main.js
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## 运行要求

- Node.js >= 16
- MySQL >= 5.7（建议 8.0）

## 快速开始

### 1. 配置并启动后端

```bash
cd backend
npm install

# 按需修改 config/config.js 中的数据库连接参数
# 默认: host=localhost, user=root, password=123456, database=campus_express

# 初始化数据库（创建库、表、示例数据）
npm run init-db

# 启动后端服务（默认端口 3000）
npm start
```

初始化脚本会自动创建：
- 3 个快递站
- A/B/C/D 区宿舍楼（总计约 31 栋）
- 图书馆 / 青年公寓 / 理工楼
- 测试账号：`testuser`（普通用户）/ `testrider`（配送员），密码均为 `123456`

### 2. 启动前端

```bash
cd frontend
npm install
npm run dev
```

默认访问：http://localhost:5173

前端通过 Vite 代理 `/api` 请求至 `http://localhost:3000`。

## 价格规则

| 物品类型 | 价格 |
|---------|------|
| 小件 | ¥2 |
| 中件 | ¥3 |
| 大件 | ¥6 |
| 超大件 | ¥12 |

- 超大件配送至 4 楼及以上，额外加收 ¥2

## 主要 API 接口

- `POST /api/auth/register` - 注册
- `POST /api/auth/login` - 登录（返回 JWT）
- `POST /api/auth/logout` - 退出
- `GET /api/user/profile` - 获取用户信息
- `PUT /api/user/update` - 修改用户信息/密码
- `GET /api/stations` - 快递站列表
- `GET /api/buildings` - 建筑/楼栋列表
- `GET /api/orders` / `GET /api/orders/my` / `GET /api/orders/delivery` - 订单列表
- `POST /api/orders` - 创建订单
- `POST /api/orders/calc-price` - 价格计算
- `GET /api/orders/:id` - 订单详情
- `PUT /api/orders/:id/cancel` - 取消订单（发单人）
- `PUT /api/orders/:id/accept` - 接单（配送员）
- `PUT /api/orders/:id/start` - 开始配送
- `PUT /api/orders/:id/complete` - 完成配送

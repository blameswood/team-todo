# Team-Todo 项目进度文档

> 📅 更新时间：2026-01-30
> 📝 项目：团队待办事项管理系统
> 🛠️ 技术栈：Next.js 16 + Prisma 7 + SQLite + Zustand + TypeScript + Tailwind CSS

---

## 一、项目概述

团队待办事项管理系统，支持多用户、多分组的任务管理，区分管理员和普通成员权限。

---

## 二、已完成功能 ✅

### 2.1 数据库设计（Prisma）
- [x] User 用户表（id, name, email, avatar, role）
- [x] Group 分组表（项目组/职能组）
- [x] GroupMember 分组成员关联表
- [x] Task 任务表（标题、描述、状态、优先级、截止日期、父子任务）
- [x] Attachment 附件表
- [x] Comment 评论表
- [x] Tag 标签表
- [x] TaskTag 任务标签关联表

### 2.2 API 接口
- [x] `GET/POST /api/users` - 用户列表/创建
- [x] `PATCH/DELETE /api/users/[id]` - 用户更新/删除
- [x] `GET/POST /api/groups` - 分组列表/创建
- [x] `PATCH/DELETE /api/groups/[id]` - 分组更新/删除
- [x] `GET/POST /api/tasks` - 任务列表/创建
- [x] `PATCH/DELETE /api/tasks/[id]` - 任务更新/删除
- [x] `GET/POST /api/tasks/[id]/subtasks` - 子任务管理
- [x] `GET/POST/DELETE /api/tasks/[id]/attachments` - 附件管理
- [x] `GET/POST/DELETE /api/tasks/[id]/comments` - 评论管理
- [x] `GET/POST/DELETE /api/tasks/[id]/tags` - 任务标签管理
- [x] `GET/POST /api/tags` - 全局标签管理
- [x] `GET /api/stats` - 统计数据
- [x] `POST /api/seed` - 初始化种子数据
- [x] `POST /api/auth/login` - 用户登录
- [x] `POST /api/auth/logout` - 用户登出
- [x] `GET /api/auth/me` - 获取当前用户
- [x] `GET /api/export` - 数据导出
- [x] `POST /api/ai/recommend-assignee` - AI 智能任务分配推荐 ✨二阶段
- [x] `POST /api/ai/split-task` - AI 任务智能拆解 ✨二阶段
- [x] `POST /api/ai/estimate-time` - AI 智能估时 ✨二阶段
- [x] `GET /api/ai/analyze-efficiency` - AI 效率分析报告 ✨二阶段

### 2.3 前端页面
- [x] 登录页面（/login）
- [x] 底部导航（首页/任务/统计/我的）
- [x] 首页 Dashboard（管理员视图）
- [x] 首页 我的待办（普通成员视图）
- [x] 任务页 - 看板视图（Kanban）+ 拖拽排序
- [x] 任务页 - 列表视图
- [x] 任务详情弹窗（完整版：子任务、附件、评论、标签）
- [x] 创建任务弹窗（集成 AI 功能按钮）✨二阶段升级
- [x] 统计页面（图表展示 + AI 效率分析）✨二阶段升级
- [x] 个人中心页面（含管理功能入口）
- [x] 全局搜索功能（⌘K 快捷键）
- [x] 用户管理组件
- [x] 分组管理组件
- [x] 暗色主题切换

### 2.4 AI 功能（二阶段）✨新增
- [x] AI 智能任务分配推荐 - 根据成员历史表现推荐最佳负责人
- [x] AI 任务智能拆解 - 根据任务描述自动生成子任务建议
- [x] AI 智能估时 - 基于历史数据预估任务完成时间
- [x] AI 效率分析报告 - 生成团队效率分析和改进建议

### 2.5 状态管理（Zustand）
- [x] 当前用户状态
- [x] 任务列表 CRUD
- [x] 分组列表
- [x] 用户列表
- [x] 视图类型切换
- [x] 分组筛选
- [x] 加载状态

### 2.6 权限控制
- [x] 未登录自动跳转登录页
- [x] 管理员可见创建任务按钮
- [x] 管理员显示 Dashboard
- [x] 普通成员只显示自己的待办

---

## 三、待完成功能 🔲

### 3.1 可选增强
- [ ] 任务提醒/通知（需后端推送服务）
- [ ] PWA 离线支持
- [ ] 移动端适配优化
- [ ] 接入真实 AI API（配置 OPENAI_API_KEY）

---

## 四、技术要点备忘

### 4.1 项目结构
```
src/
├── app/
│   ├── api/
│   │   ├── auth/         # 认证接口
│   │   ├── users/
│   │   ├── groups/
│   │   ├── tasks/
│   │   ├── tags/
│   │   ├── stats/
│   │   ├── export/
│   │   ├── seed/
│   │   └── ai/           # ✨二阶段新增
│   │       ├── recommend-assignee/
│   │       ├── split-task/
│   │       ├── estimate-time/
│   │       └── analyze-efficiency/
│   ├── login/
│   ├── page.tsx
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── BottomNav.tsx
│   ├── Dashboard.tsx
│   ├── KanbanView.tsx
│   ├── ListView.tsx
│   ├── TaskCard.tsx
│   ├── CreateTaskModal.tsx   # ✨二阶段升级：集成AI功能
│   ├── TaskDetailModal.tsx
│   ├── StatsPage.tsx         # ✨二阶段升级：AI效率分析
│   ├── ProfilePage.tsx
│   ├── SearchBar.tsx
│   ├── UserManage.tsx
│   └── GroupManage.tsx
├── store/
│   └── index.ts
├── lib/
│   ├── prisma.ts
│   ├── auth.ts
│   └── ai.ts               # ✨二阶段新增：AI服务封装
├── types/
│   └── next-auth.d.ts
└── generated/
    └── prisma/
```

### 4.2 关键命令
```bash
# 开发
npm run dev

# 数据库迁移
npx prisma migrate dev

# 生成 Prisma Client
npx prisma generate

# 查看数据库
npx prisma studio

# 初始化种子数据（启动后访问）
curl -X POST http://localhost:3000/api/seed
```

### 4.3 测试账号
| 角色 | 邮箱 | 权限 |
|------|------|------|
| 超级管理员 | zhangzong@example.com | 全部权限 |
| 管理员 | lijingli@example.com | 管理任务、查看统计 |
| 普通成员 | xiaochen@example.com | 只能查看和完成自己的任务 |

> 密码任意输入即可

### 4.4 任务状态流转
```
pending → in_progress → review → completed
待处理     进行中        审核中    已完成
```

### 4.5 AI 功能使用说明
| 功能 | 触发位置 | 说明 |
|------|----------|------|
| AI 推荐负责人 | 创建任务弹窗 | 点击紫色按钮，根据成员表现推荐 |
| AI 拆解子任务 | 创建任务弹窗 | 点击蓝色按钮，自动生成子任务列表 |
| AI 智能估时 | 创建任务弹窗 | 点击绿色按钮，预估截止日期 |
| AI 效率分析 | 统计页面 | 点击「开始分析」生成报告 |

> 默认使用智能规则模式，配置 `OPENAI_API_KEY` 环境变量后可启用真实 AI

---

## 五、快速开始

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器
npm run dev

# 3. 初始化测试数据
curl -X POST http://localhost:3000/api/seed

# 4. 访问 http://localhost:3000
#    使用 zhangzong@example.com 登录（管理员）
```

---

*文档由 AI 助手生成，更新于 2026-01-30 🤖*

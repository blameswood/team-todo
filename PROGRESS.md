# Team-Todo 项目进度文档

> 📅 更新时间：2026-01-30
> 📝 项目：团队待办事项管理系统
> 🛠️ 技术栈：Next.js 15 + Prisma 7 + SQLite + Zustand + TypeScript + Tailwind CSS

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
- [x] Comment 评论表 ✨新增
- [x] Tag 标签表 ✨新增
- [x] TaskTag 任务标签关联表 ✨新增

### 2.2 API 接口
- [x] `GET/POST /api/users` - 用户列表/创建
- [x] `PATCH/DELETE /api/users/[id]` - 用户更新/删除 ✨新增
- [x] `GET/POST /api/groups` - 分组列表/创建
- [x] `PATCH/DELETE /api/groups/[id]` - 分组更新/删除 ✨新增
- [x] `GET/POST /api/tasks` - 任务列表/创建
- [x] `PATCH/DELETE /api/tasks/[id]` - 任务更新/删除
- [x] `GET/POST /api/tasks/[id]/subtasks` - 子任务管理 ✨新增
- [x] `GET/POST/DELETE /api/tasks/[id]/attachments` - 附件管理 ✨新增
- [x] `GET/POST/DELETE /api/tasks/[id]/comments` - 评论管理 ✨新增
- [x] `GET/POST/DELETE /api/tasks/[id]/tags` - 任务标签管理 ✨新增
- [x] `GET/POST /api/tags` - 全局标签管理 ✨新增
- [x] `GET /api/stats` - 统计数据
- [x] `POST /api/seed` - 初始化种子数据
- [x] `POST /api/auth/login` - 用户登录
- [x] `POST /api/auth/logout` - 用户登出
- [x] `GET /api/auth/me` - 获取当前用户
- [x] `GET /api/export` - 数据导出 ✨新增

### 2.3 前端页面
- [x] 登录页面（/login）
- [x] 底部导航（首页/任务/统计/我的）
- [x] 首页 Dashboard（管理员视图）
- [x] 首页 我的待办（普通成员视图）
- [x] 任务页 - 看板视图（Kanban）+ 拖拽排序
- [x] 任务页 - 列表视图
- [x] 任务详情弹窗（完整版：子任务、附件、评论、标签）✨升级
- [x] 创建任务弹窗
- [x] 统计页面（图表展示）
- [x] 个人中心页面（含管理功能入口）✨升级
- [x] 全局搜索功能（⌘K 快捷键）
- [x] 用户管理组件 ✨新增
- [x] 分组管理组件 ✨新增
- [x] 暗色主题切换 ✨新增

### 2.4 状态管理（Zustand）
- [x] 当前用户状态
- [x] 任务列表 CRUD
- [x] 分组列表
- [x] 用户列表
- [x] 视图类型切换
- [x] 分组筛选
- [x] 加载状态

### 2.5 权限控制
- [x] 未登录自动跳转登录页 ✨新增
- [x] 管理员可见创建任务按钮
- [x] 管理员显示 Dashboard
- [x] 普通成员只显示自己的待办

---

## 三、待完成功能 🔲

### ~~3.1 高优先级~~（已完成）
- [x] ~~用户登录认证~~ ✅
- [x] ~~看板拖拽排序~~ ✅
- [x] ~~任务搜索功能~~ ✅

### ~~3.2 中优先级~~（已完成）
- [x] ~~子任务管理~~ ✅
- [x] ~~附件上传功能~~ ✅
- [x] ~~任务评论功能~~ ✅
- [x] ~~任务标签/分类~~ ✅
- [ ] 任务提醒/通知（需后端推送服务）

### ~~3.3 低优先级~~（大部分完成）
- [x] ~~分组管理页面~~ ✅
- [x] ~~用户管理页面~~ ✅
- [x] ~~数据导出功能~~ ✅
- [x] ~~暗色主题~~ ✅
- [ ] PWA 离线支持（可选增强）

---

## 四、技术要点备忘

### 4.1 项目结构
```
src/
├── app/
│   ├── api/           # API 路由
│   │   ├── auth/      # 认证接口 ✨新增
│   │   │   ├── login/
│   │   │   ├── logout/
│   │   │   └── me/
│   │   ├── users/
│   │   ├── groups/
│   │   ├── tasks/
│   │   ├── stats/
│   │   └── seed/
│   ├── login/         # 登录页 ✨新增
│   ├── page.tsx       # 主页面
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── BottomNav.tsx
│   ├── Dashboard.tsx
│   ├── KanbanView.tsx    # 升级：支持 @dnd-kit 拖拽
│   ├── ListView.tsx
│   ├── TaskCard.tsx
│   ├── CreateTaskModal.tsx
│   ├── TaskDetailModal.tsx
│   ├── StatsPage.tsx
│   ├── ProfilePage.tsx
│   └── SearchBar.tsx     # ✨新增：全局搜索
├── store/
│   └── index.ts
├── lib/
│   ├── prisma.ts         # Prisma 7 + libSQL 适配器
│   └── auth.ts           # ✨新增
├── types/
│   └── next-auth.d.ts    # ✨新增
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

### 4.5 新增依赖
```json
{
  "@dnd-kit/core": "拖拽核心库",
  "@dnd-kit/sortable": "排序支持",
  "@dnd-kit/utilities": "工具函数",
  "@prisma/adapter-libsql": "Prisma 7 SQLite 适配器"
}
```

---

## 五、下一步建议

1. **子任务管理** - 在任务详情弹窗中展示和管理子任务
2. **附件上传** - 集成对象存储，支持图片/文件上传
3. **任务评论** - 添加评论功能，支持@提及

---

## 六、快速开始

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

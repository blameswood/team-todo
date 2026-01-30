# Team-Todo 产品需求文档

> 📅 创建时间：2026-01-30
> 📝 版本：v1.0.0
> 🛠️ 技术栈：Next.js 16 + Prisma 7 + SQLite + Zustand + TypeScript + Tailwind CSS

---

## 一、产品概述

**Team-Todo** 是一款团队待办事项管理系统，支持多用户协作、分组管理、任务看板等功能。系统区分超级管理员、管理员和普通成员三种角色，提供差异化的功能权限。

### 1.1 目标用户
- 小型团队（5-50人）
- 项目组协作
- 个人任务管理

### 1.2 核心价值
- 可视化任务看板，一目了然
- 灵活的分组管理（项目组/职能组）
- 完整的任务生命周期管理
- 实时统计分析

---

## 二、用户角色与权限

| 角色 | 权限说明 |
|------|---------|
| **超级管理员** | 全部权限：用户管理、分组管理、任务管理、数据导出 |
| **管理员** | 分组管理、任务管理、查看统计、数据导出 |
| **普通成员** | 查看分配给自己的任务、更新任务状态、添加评论 |

---

## 三、功能模块

### 3.1 用户认证

| 功能 | 描述 |
|------|------|
| 登录 | 邮箱登录（简化版，无密码验证） |
| 登出 | 清除登录状态 |
| 会话管理 | Cookie 持久化，7天有效期 |

### 3.2 首页（Dashboard）

#### 管理员视图
| 组件 | 描述 | 可点击跳转 |
|------|------|-----------|
| 今日待办卡片 | 显示今日截止任务数 | ✅ 跳转今日任务列表 |
| 状态统计卡片 | 待处理/进行中/待审核/已完成 | ✅ 跳转对应状态列表 |
| 逾期警告 | 显示逾期未完成任务数 | ✅ 跳转逾期任务列表 |
| 完成率进度条 | 整体任务完成百分比 | - |
| 成员排行榜 | Top 5 成员完成率 | ✅ 点击成员跳转其任务列表 |

#### 普通成员视图
| 组件 | 描述 |
|------|------|
| 我的待办 | 仅显示分配给自己的未完成任务 |

### 3.3 任务管理

#### 任务列表视图
| 功能 | 描述 |
|------|------|
| 看板视图 | 按状态分列显示，支持拖拽排序 |
| 列表视图 | 传统列表展示 |
| 分组筛选 | 下拉选择分组过滤 |
| 状态筛选 | 从统计页点击跳转，带筛选标签 |
| 视图切换 | 看板/列表一键切换 |

#### 任务状态流转
```
待处理(pending) → 进行中(in_progress) → 待审核(review) → 已完成(completed)
```

#### 任务详情弹窗
| 功能 | 描述 |
|------|------|
| 基础信息 | 标题、描述（可编辑） |
| 元数据 | 负责人、分组、截止日期、优先级 |
| 子任务 | 添加/完成/删除子任务，进度条展示 |
| 附件 | 上传/下载/删除附件 |
| 评论 | 添加/删除评论，显示时间和用户 |
| 标签 | 添加/移除标签，支持自定义颜色 |
| 状态操作 | 开始任务/提交审核/审核通过/退回 |

#### 任务优先级
| 等级 | 显示 |
|------|------|
| high | 🔴 高优先级 |
| medium | 🟡 中优先级 |
| low | 🟢 低优先级 |

### 3.4 统计分析

| 组件 | 描述 | 可点击跳转 |
|------|------|-----------|
| 时间范围选择 | 本周/本月切换 | - |
| 整体数据 | 任务总数、已完成、完成率、逾期 | ✅ 各项可点击 |
| 状态分布 | 条形图展示各状态占比 | ✅ 点击跳转对应状态 |
| 成员完成率 | 排行榜展示 | ✅ 点击成员跳转其任务 |

### 3.5 个人中心

| 功能 | 描述 | 权限 |
|------|------|------|
| 用户信息 | 头像、姓名、邮箱、角色标签 | 所有用户 |
| 用户管理 | 添加/编辑/删除用户 | 超级管理员 |
| 分组管理 | 添加/编辑/删除分组 | 管理员及以上 |
| 数据导出 | JSON 格式导出全部数据 | 管理员及以上 |
| 深色模式 | 切换浅色/深色主题 | 所有用户 |
| 退出登录 | 清除会话返回登录页 | 所有用户 |

### 3.6 全局搜索

| 功能 | 描述 |
|------|------|
| 快捷键 | ⌘K (Mac) / Ctrl+K (Windows) |
| 搜索范围 | 任务标题、描述 |
| 结果展示 | 实时搜索，点击跳转详情 |

---

## 四、数据模型

### 4.1 用户（User）
```
id: string (UUID)
name: string
email: string (唯一)
avatar: string | null
role: 'super_admin' | 'admin' | 'member'
createdAt: datetime
```

### 4.2 分组（Group）
```
id: string (UUID)
name: string
type: 'project' | 'function'
managerId: string | null (关联User)
createdAt: datetime
```

### 4.3 任务（Task）
```
id: string (UUID)
title: string
description: string | null
status: 'pending' | 'in_progress' | 'review' | 'completed'
priority: 'low' | 'medium' | 'high'
dueDate: datetime | null
creatorId: string (关联User)
assigneeId: string | null (关联User)
groupId: string | null (关联Group)
parentId: string | null (子任务关联)
createdAt: datetime
updatedAt: datetime
```

### 4.4 附件（Attachment）
```
id: string (UUID)
name: string
url: string
type: string (MIME类型)
size: number (字节)
taskId: string (关联Task)
createdAt: datetime
```

### 4.5 评论（Comment）
```
id: string (UUID)
content: string
taskId: string (关联Task)
userId: string (关联User)
createdAt: datetime
```

### 4.6 标签（Tag）
```
id: string (UUID)
name: string
color: string (十六进制颜色)
```

### 4.7 任务标签关联（TaskTag）
```
taskId: string
tagId: string
```

---

## 五、API 接口

### 5.1 认证
| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /api/auth/login | 用户登录 |
| POST | /api/auth/logout | 用户登出 |
| GET | /api/auth/me | 获取当前用户 |

### 5.2 用户
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/users | 用户列表 |
| POST | /api/users | 创建用户 |
| PATCH | /api/users/[id] | 更新用户 |
| DELETE | /api/users/[id] | 删除用户 |

### 5.3 分组
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/groups | 分组列表 |
| POST | /api/groups | 创建分组 |
| PATCH | /api/groups/[id] | 更新分组 |
| DELETE | /api/groups/[id] | 删除分组 |

### 5.4 任务
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/tasks | 任务列表 |
| POST | /api/tasks | 创建任务 |
| PATCH | /api/tasks/[id] | 更新任务 |
| DELETE | /api/tasks/[id] | 删除任务 |

### 5.5 子任务
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/tasks/[id]/subtasks | 获取子任务 |
| POST | /api/tasks/[id]/subtasks | 创建子任务 |

### 5.6 附件
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/tasks/[id]/attachments | 获取附件列表 |
| POST | /api/tasks/[id]/attachments | 上传附件 |
| DELETE | /api/tasks/[id]/attachments | 删除附件 |

### 5.7 评论
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/tasks/[id]/comments | 获取评论列表 |
| POST | /api/tasks/[id]/comments | 添加评论 |
| DELETE | /api/tasks/[id]/comments | 删除评论 |

### 5.8 标签
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/tags | 全局标签列表 |
| POST | /api/tags | 创建标签 |
| GET | /api/tasks/[id]/tags | 任务标签 |
| POST | /api/tasks/[id]/tags | 添加标签到任务 |
| DELETE | /api/tasks/[id]/tags | 移除任务标签 |

### 5.9 统计与导出
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/stats | 统计数据 |
| GET | /api/export | 导出全部数据(JSON) |
| POST | /api/seed | 初始化种子数据 |

---

## 六、UI 布局

### 6.1 整体结构
```
┌─────────────────────────────────────┐
│  Header (标题 + 搜索 + 操作按钮)     │
├─────────────────────────────────────┤
│                                     │
│           Main Content              │
│      (Dashboard/Tasks/Stats)        │
│                                     │
├─────────────────────────────────────┤
│  BottomNav (首页/任务/统计/我的)     │
└─────────────────────────────────────┘
```

### 6.2 底部导航
| Tab | 图标 | 页面 |
|-----|------|------|
| 首页 | Home | Dashboard 或 我的待办 |
| 任务 | CheckSquare | 看板/列表视图 |
| 统计 | BarChart3 | 统计分析页 |
| 我的 | User | 个人中心 |

### 6.3 配色方案
| 状态 | 颜色 |
|------|------|
| 待处理 | 灰色 #6B7280 |
| 进行中 | 蓝色 #3B82F6 |
| 待审核 | 黄色 #F59E0B |
| 已完成 | 绿色 #10B981 |
| 逾期 | 红色 #EF4444 |

---

## 七、测试账号

| 角色 | 邮箱 | 说明 |
|------|------|------|
| 超级管理员 | zhangzong@example.com | 全部权限 |
| 管理员 | lijingli@example.com | 任务与分组管理 |
| 普通成员 | xiaochen@example.com | 仅查看自己的任务 |

> 密码：任意输入即可登录

---

## 八、快速开始

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器
npm run dev

# 3. 初始化测试数据
curl -X POST http://localhost:3000/api/seed

# 4. 访问应用
open http://localhost:3000
```

---

## 九、待规划功能

| 功能 | 优先级 | 状态 |
|------|--------|------|
| 任务提醒/通知 | 中 | 待开发 |
| PWA 离线支持 | 低 | 待开发 |
| 移动端适配优化 | 中 | 待优化 |
| 数据看板自定义 | 低 | 待规划 |

---

*文档由 AI 助手生成，更新于 2026-01-30*

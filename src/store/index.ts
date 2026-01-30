// 全局状态管理
import { create } from 'zustand'

// 任务类型
export interface Task {
  id: string
  title: string
  description: string | null
  status: 'pending' | 'in_progress' | 'review' | 'completed'
  priority: 'high' | 'medium' | 'low'
  dueDate: string | null
  creatorId: string
  assigneeId: string | null
  groupId: string | null
  parentId: string | null
  createdAt: string
  updatedAt: string
  assignee?: { id: string; name: string; avatar: string | null }
  group?: { id: string; name: string }
  subTasks?: Task[]
}

// 用户类型
export interface User {
  id: string
  name: string
  email: string
  avatar: string | null
  role: 'super_admin' | 'admin' | 'member'
}

// 分组类型
export interface Group {
  id: string
  name: string
  type: 'project' | 'function'
  managerId: string | null
}

// 视图类型
type ViewType = 'kanban' | 'list'

interface AppState {
  // 当前用户
  currentUser: User | null
  setCurrentUser: (user: User | null) => void

  // 任务列表
  tasks: Task[]
  setTasks: (tasks: Task[]) => void
  addTask: (task: Task) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  deleteTask: (id: string) => void

  // 分组列表
  groups: Group[]
  setGroups: (groups: Group[]) => void

  // 用户列表
  users: User[]
  setUsers: (users: User[]) => void

  // 当前选中的分组
  selectedGroupId: string | null
  setSelectedGroupId: (id: string | null) => void

  // 视图类型
  viewType: ViewType
  setViewType: (type: ViewType) => void

  // 加载状态
  isLoading: boolean
  setIsLoading: (loading: boolean) => void
}

export const useAppStore = create<AppState>((set) => ({
  // 当前用户
  currentUser: null,
  setCurrentUser: (user) => set({ currentUser: user }),

  // 任务
  tasks: [],
  setTasks: (tasks) => set({ tasks }),
  addTask: (task) => set((state) => ({ tasks: [task, ...state.tasks] })),
  updateTask: (id, updates) =>
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    })),
  deleteTask: (id) =>
    set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),

  // 分组
  groups: [],
  setGroups: (groups) => set({ groups }),

  // 用户
  users: [],
  setUsers: (users) => set({ users }),

  // 选中分组
  selectedGroupId: null,
  setSelectedGroupId: (id) => set({ selectedGroupId: id }),

  // 视图
  viewType: 'kanban',
  setViewType: (type) => set({ viewType: type }),

  // 加载
  isLoading: false,
  setIsLoading: (loading) => set({ isLoading: loading }),
}))

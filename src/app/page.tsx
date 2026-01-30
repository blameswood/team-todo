// 主页面
'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, LayoutGrid, List, X } from 'lucide-react'
import { useAppStore, Task } from '@/store'
import { BottomNav } from '@/components/BottomNav'
import { Dashboard, FilterType } from '@/components/Dashboard'
import { KanbanView } from '@/components/KanbanView'
import { ListView } from '@/components/ListView'
import { StatsPage } from '@/components/StatsPage'
import { ProfilePage } from '@/components/ProfilePage'
import { CreateTaskModal } from '@/components/CreateTaskModal'
import { TaskDetailModal } from '@/components/TaskDetailModal'
import { SearchBar } from '@/components/SearchBar'

type TabType = 'home' | 'tasks' | 'stats' | 'profile'

// 筛选标签显示
const filterLabels: Record<FilterType, string> = {
  pending: '待处理',
  in_progress: '进行中',
  review: '待审核',
  completed: '已完成',
  overdue: '逾期任务',
  today: '今日待办',
  assignee: '负责人任务',
  all: '全部任务',
}

export default function Home() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<TabType>('home')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [showTaskDetail, setShowTaskDetail] = useState(false)
  // 筛选状态
  const [activeFilter, setActiveFilter] = useState<FilterType | null>(null)
  const [filterAssigneeId, setFilterAssigneeId] = useState<string | null>(null)
  const [filterAssigneeName, setFilterAssigneeName] = useState<string>('')

  const {
    currentUser,
    setCurrentUser,
    tasks,
    setTasks,
    addTask,
    updateTask,
    deleteTask,
    groups,
    setGroups,
    users,
    setUsers,
    viewType,
    setViewType,
    selectedGroupId,
    setSelectedGroupId,
    isLoading,
    setIsLoading,
  } = useAppStore()

  // 检查登录状态并初始化数据
  useEffect(() => {
    const checkAuthAndInit = async () => {
      setIsLoading(true)
      try {
        // 检查登录状态
        const meRes = await fetch('/api/auth/me')
        const currentUserData = await meRes.json()

        if (!currentUserData) {
          // 未登录，跳转登录页
          router.push('/login')
          return
        }

        setCurrentUser(currentUserData)

        // 获取用户列表
        const usersRes = await fetch('/api/users')
        const usersData = await usersRes.json()
        setUsers(usersData)

        // 获取分组列表
        const groupsRes = await fetch('/api/groups')
        const groupsData = await groupsRes.json()
        setGroups(groupsData)

        // 获取任务列表
        const tasksRes = await fetch('/api/tasks')
        const tasksData = await tasksRes.json()
        setTasks(tasksData)
      } catch (error) {
        console.error('初始化数据失败:', error)
      } finally {
        setIsLoading(false)
      }
    }

    checkAuthAndInit()
  }, [])

  // 创建任务
  const handleCreateTask = async (data: {
    title: string
    description: string
    priority: string
    dueDate: string
    assigneeId: string
    groupId: string
  }) => {
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          creatorId: currentUser?.id,
        }),
      })
      const newTask = await res.json()
      addTask(newTask)
    } catch (error) {
      console.error('创建任务失败:', error)
    }
  }

  // 更新任务
  const handleUpdateTask = async (id: string, data: Partial<Task>) => {
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const updatedTask = await res.json()
      updateTask(id, updatedTask)
      setSelectedTask(updatedTask)
    } catch (error) {
      console.error('更新任务失败:', error)
    }
  }

  // 删除任务
  const handleDeleteTask = async (id: string) => {
    try {
      await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
      deleteTask(id)
    } catch (error) {
      console.error('删除任务失败:', error)
    }
  }

  // 状态变更（看板拖拽）
  const handleStatusChange = (taskId: string, newStatus: Task['status']) => {
    handleUpdateTask(taskId, { status: newStatus })
  }

  // 点击任务
  const handleTaskClick = (task: Task) => {
    setSelectedTask(task)
    setShowTaskDetail(true)
  }

  // 登出
  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      setCurrentUser(null)
      router.push('/login')
    } catch (error) {
      console.error('登出失败:', error)
    }
  }

  // 判断是否是管理者
  const isAdmin = currentUser?.role === 'super_admin' || currentUser?.role === 'admin'

  // 处理筛选点击 - 从Dashboard/StatsPage跳转到任务列表
  const handleFilterClick = (filter: FilterType, assigneeId?: string) => {
    setActiveFilter(filter)
    if (filter === 'assignee' && assigneeId) {
      setFilterAssigneeId(assigneeId)
      const user = users.find(u => u.id === assigneeId)
      setFilterAssigneeName(user?.name || '')
    } else {
      setFilterAssigneeId(null)
      setFilterAssigneeName('')
    }
    setActiveTab('tasks')
    setViewType('list') // 筛选时切换到列表视图更清晰
  }

  // 清除筛选
  const clearFilter = () => {
    setActiveFilter(null)
    setFilterAssigneeId(null)
    setFilterAssigneeName('')
  }

  // 判断任务是否逾期（截止日期在今天之前，不包含今天）
  const isOverdue = (dueDate: string | null) => {
    if (!dueDate) return false
    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)
    return new Date(dueDate) < todayStart
  }

  // 判断是否是今日任务
  const isToday = (dueDate: string | null) => {
    if (!dueDate) return false
    return new Date(dueDate).toDateString() === new Date().toDateString()
  }

  // 根据筛选条件过滤任务
  const getFilteredTasks = () => {
    let result = selectedGroupId ? tasks.filter(t => t.groupId === selectedGroupId) : tasks

    if (activeFilter) {
      switch (activeFilter) {
        case 'pending':
          result = result.filter(t => t.status === 'pending')
          break
        case 'in_progress':
          result = result.filter(t => t.status === 'in_progress')
          break
        case 'review':
          result = result.filter(t => t.status === 'review')
          break
        case 'completed':
          result = result.filter(t => t.status === 'completed')
          break
        case 'overdue':
          result = result.filter(t => isOverdue(t.dueDate) && t.status !== 'completed')
          break
        case 'today':
          result = result.filter(t => isToday(t.dueDate))
          break
        case 'assignee':
          if (filterAssigneeId) {
            result = result.filter(t => t.assigneeId === filterAssigneeId)
          }
          break
        case 'all':
          // 显示全部任务，不做额外筛选
          break
      }
    }
    return result
  }

  const filteredTasks = getFilteredTasks()

  // 加载中或未登录时显示加载动画
  if (isLoading || !currentUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* 顶部栏 */}
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-semibold">
              {activeTab === 'home' && '首页'}
              {activeTab === 'tasks' && '任务'}
              {activeTab === 'stats' && '统计'}
              {activeTab === 'profile' && '我的'}
            </h1>

            <div className="flex items-center gap-2">
              {/* 搜索按钮 */}
              {activeTab !== 'profile' && (
                <SearchBar tasks={tasks} onResultClick={handleTaskClick} />
              )}

              {/* 任务页面的额外操作 */}
              {activeTab === 'tasks' && (
                <>
                  {/* 分组筛选 */}
                  <select
                    value={selectedGroupId || ''}
                    onChange={(e) => setSelectedGroupId(e.target.value || null)}
                    className="text-sm border rounded-lg px-2 py-1"
                  >
                    <option value="">全部分组</option>
                    {groups.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>

                  {/* 视图切换 */}
                  <button
                    onClick={() => setViewType(viewType === 'kanban' ? 'list' : 'kanban')}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                  >
                    {viewType === 'kanban' ? <List size={20} /> : <LayoutGrid size={20} />}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* 筛选标签提示 */}
          {activeTab === 'tasks' && activeFilter && (
            <div className="mt-2 flex items-center gap-2">
              <span className="text-sm text-gray-500">筛选:</span>
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                {activeFilter === 'assignee' ? `${filterAssigneeName}的任务` : filterLabels[activeFilter]}
                <button onClick={clearFilter} className="hover:bg-blue-200 rounded-full p-0.5">
                  <X size={14} />
                </button>
              </span>
              <span className="text-sm text-gray-400">({filteredTasks.length}条)</span>
            </div>
          )}
        </div>
      </header>

      {/* 主内容区 */}
      <main className="p-4">
        {/* 首页 - 根据角色显示不同内容 */}
        {activeTab === 'home' && (
          isAdmin ? (
            <Dashboard onFilterClick={handleFilterClick} />
          ) : (
            <div className="space-y-4">
              <h2 className="text-lg font-medium">我的待办</h2>
              <ListView
                tasks={tasks.filter(
                  (t) => t.assigneeId === currentUser?.id && t.status !== 'completed'
                )}
                onTaskClick={handleTaskClick}
              />
            </div>
          )
        )}

        {/* 任务页面 */}
        {activeTab === 'tasks' && (
          viewType === 'kanban' ? (
            <KanbanView
              tasks={filteredTasks}
              onTaskClick={handleTaskClick}
              onStatusChange={handleStatusChange}
            />
          ) : (
            <ListView tasks={filteredTasks} onTaskClick={handleTaskClick} />
          )
        )}

        {/* 统计页面 */}
        {activeTab === 'stats' && <StatsPage onFilterClick={handleFilterClick} />}

        {/* 个人页面 */}
        {activeTab === 'profile' && (
          <ProfilePage user={currentUser} onLogout={handleLogout} />
        )}
      </main>

      {/* 创建任务浮动按钮（管理者可见） */}
      {isAdmin && activeTab !== 'profile' && (
        <button
          onClick={() => setShowCreateModal(true)}
          className="fixed right-4 bottom-24 w-14 h-14 bg-blue-500 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-blue-600 z-50"
        >
          <Plus size={28} />
        </button>
      )}

      {/* 底部导航 */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      {/* 创建任务弹窗 */}
      <CreateTaskModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateTask}
        users={users}
        groups={groups}
      />

      {/* 任务详情弹窗 */}
      <TaskDetailModal
        task={selectedTask}
        isOpen={showTaskDetail}
        onClose={() => setShowTaskDetail(false)}
        onUpdate={handleUpdateTask}
        onDelete={handleDeleteTask}
        users={users}
        groups={groups}
        currentUserRole={currentUser?.role || 'member'}
        currentUserId={currentUser?.id}
      />
    </div>
  )
}

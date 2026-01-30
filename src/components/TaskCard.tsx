// 任务卡片组件
'use client'

import { Task } from '@/store'
import { formatDate, isOverdue, statusMap, priorityMap } from '@/lib/utils'
import { Calendar, User, ChevronRight } from 'lucide-react'

interface TaskCardProps {
  task: Task
  onClick?: () => void
  isDragging?: boolean
}

export function TaskCard({ task, onClick, isDragging }: TaskCardProps) {
  const overdue = isOverdue(task.dueDate) && task.status !== 'completed'

  return (
    <div
      onClick={onClick}
      className={`
        bg-white rounded-lg border p-3 cursor-pointer
        hover:shadow-md transition-shadow
        ${isDragging ? 'shadow-lg rotate-2' : ''}
        ${overdue ? 'border-red-300' : 'border-gray-200'}
      `}
    >
      {/* 优先级标识 */}
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-2 h-2 rounded-full ${priorityMap[task.priority].color}`} />
        <span className="text-xs text-gray-500">{priorityMap[task.priority].label}优先级</span>
      </div>

      {/* 标题 */}
      <h3 className="font-medium text-gray-900 mb-2 line-clamp-2">{task.title}</h3>

      {/* 底部信息 */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-3">
          {/* 截止日期 */}
          {task.dueDate && (
            <div className={`flex items-center gap-1 ${overdue ? 'text-red-500' : ''}`}>
              <Calendar size={12} />
              <span>{formatDate(task.dueDate)}</span>
            </div>
          )}

          {/* 负责人 */}
          {task.assignee && (
            <div className="flex items-center gap-1">
              <User size={12} />
              <span>{task.assignee.name}</span>
            </div>
          )}
        </div>

        {/* 子任务数 */}
        {task.subTasks && task.subTasks.length > 0 && (
          <span className="text-gray-400">{task.subTasks.length} 子任务</span>
        )}
      </div>
    </div>
  )
}

// 任务列表项组件（列表视图用）
export function TaskListItem({ task, onClick }: TaskCardProps) {
  const overdue = isOverdue(task.dueDate) && task.status !== 'completed'
  const status = statusMap[task.status]

  return (
    <div
      onClick={onClick}
      className={`
        flex items-center gap-4 p-4 bg-white border-b cursor-pointer
        hover:bg-gray-50 transition-colors
        ${overdue ? 'bg-red-50' : ''}
      `}
    >
      {/* 优先级 */}
      <div className={`w-2 h-8 rounded-full ${priorityMap[task.priority].color}`} />

      {/* 主内容 */}
      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-gray-900 truncate">{task.title}</h3>
        <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
          {task.dueDate && (
            <span className={overdue ? 'text-red-500' : ''}>
              {formatDate(task.dueDate)}
            </span>
          )}
          {task.group && <span>{task.group.name}</span>}
        </div>
      </div>

      {/* 负责人 */}
      {task.assignee && (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-sm">
            {task.assignee.name.charAt(0)}
          </div>
        </div>
      )}

      {/* 状态 */}
      <span className={`px-2 py-1 rounded text-xs ${status.color}`}>
        {status.label}
      </span>

      <ChevronRight size={16} className="text-gray-400" />
    </div>
  )
}

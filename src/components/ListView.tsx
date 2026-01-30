// 列表视图组件
'use client'

import { Task } from '@/store'
import { TaskListItem } from './TaskCard'

interface ListViewProps {
  tasks: Task[]
  onTaskClick: (task: Task) => void
}

export function ListView({ tasks, onTaskClick }: ListViewProps) {
  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-500">
        <p>暂无任务</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg border overflow-hidden">
      {tasks.map((task) => (
        <TaskListItem key={task.id} task={task} onClick={() => onTaskClick(task)} />
      ))}
    </div>
  )
}

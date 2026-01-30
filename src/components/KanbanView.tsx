// 看板视图组件 - 支持拖拽排序
'use client'

import { Task } from '@/store'
import { TaskCard } from './TaskCard'
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core'
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useState } from 'react'

const columns = [
  { id: 'pending', title: '待处理', color: 'bg-gray-500' },
  { id: 'in_progress', title: '进行中', color: 'bg-blue-500' },
  { id: 'review', title: '待审核', color: 'bg-yellow-500' },
  { id: 'completed', title: '已完成', color: 'bg-green-500' },
] as const

interface KanbanViewProps {
  tasks: Task[]
  onTaskClick: (task: Task) => void
  onStatusChange: (taskId: string, newStatus: Task['status']) => void
}

// 可拖拽的任务卡片
function SortableTaskCard({
  task,
  onClick,
}: {
  task: Task
  onClick: () => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <TaskCard task={task} onClick={onClick} isDragging={isDragging} />
    </div>
  )
}

// 列容器
function Column({
  id,
  title,
  color,
  tasks,
  onTaskClick,
}: {
  id: string
  title: string
  color: string
  tasks: Task[]
  onTaskClick: (task: Task) => void
}) {
  const { setNodeRef } = useSortable({ id })

  return (
    <div className="flex-shrink-0 w-72">
      {/* 列头 */}
      <div className="flex items-center gap-2 mb-3">
        <div className={`w-3 h-3 rounded-full ${color}`} />
        <h3 className="font-medium text-gray-700">{title}</h3>
        <span className="text-sm text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
          {tasks.length}
        </span>
      </div>

      {/* 任务列表 */}
      <div
        ref={setNodeRef}
        className="bg-gray-50 rounded-xl p-3 min-h-[400px] space-y-3"
      >
        <SortableContext
          items={tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <SortableTaskCard
              key={task.id}
              task={task}
              onClick={() => onTaskClick(task)}
            />
          ))}
        </SortableContext>

        {/* 空状态 */}
        {tasks.length === 0 && (
          <div className="h-32 border-2 border-dashed border-gray-200 rounded-lg flex items-center justify-center text-gray-400 text-sm">
            拖拽任务到这里
          </div>
        )}
      </div>
    </div>
  )
}

export function KanbanView({ tasks, onTaskClick, onStatusChange }: KanbanViewProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null)

  // 配置拖拽传感器
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 移动8px后才触发拖拽
      },
    })
  )

  // 按状态分组任务
  const tasksByStatus = columns.reduce((acc, col) => {
    acc[col.id] = tasks.filter((t) => t.status === col.id)
    return acc
  }, {} as Record<string, Task[]>)

  // 开始拖拽
  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === event.active.id)
    if (task) setActiveTask(task)
  }

  // 结束拖拽
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveTask(null)

    if (!over) return

    const taskId = active.id as string
    const overId = over.id as string

    // 判断拖放目标是列还是其他任务
    const targetColumn = columns.find((col) => col.id === overId)
    if (targetColumn) {
      // 直接拖到列上
      onStatusChange(taskId, targetColumn.id)
      return
    }

    // 拖到其他任务上，获取目标任务的状态
    const targetTask = tasks.find((t) => t.id === overId)
    if (targetTask && targetTask.id !== taskId) {
      onStatusChange(taskId, targetTask.status)
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {columns.map((column) => (
          <Column
            key={column.id}
            id={column.id}
            title={column.title}
            color={column.color}
            tasks={tasksByStatus[column.id]}
            onTaskClick={onTaskClick}
          />
        ))}
      </div>

      {/* 拖拽时的浮层 */}
      <DragOverlay>
        {activeTask ? (
          <div className="rotate-3 shadow-xl">
            <TaskCard task={activeTask} isDragging />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}

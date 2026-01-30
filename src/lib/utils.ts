// 工具函数
import { clsx, type ClassValue } from 'clsx'

// 类名合并（简化版，不用 tailwind-merge）
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

// 日期格式化
export function formatDate(date: Date | string | null): string {
  if (!date) return ''
  const d = new Date(date)
  return d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
}

// 判断是否逾期
export function isOverdue(dueDate: Date | string | null): boolean {
  if (!dueDate) return false
  return new Date(dueDate) < new Date()
}

// 任务状态映射
export const statusMap = {
  pending: { label: '待处理', color: 'bg-gray-100 text-gray-700' },
  in_progress: { label: '进行中', color: 'bg-blue-100 text-blue-700' },
  review: { label: '待审核', color: 'bg-yellow-100 text-yellow-700' },
  completed: { label: '已完成', color: 'bg-green-100 text-green-700' },
}

// 优先级映射
export const priorityMap = {
  high: { label: '高', color: 'bg-red-500' },
  medium: { label: '中', color: 'bg-orange-500' },
  low: { label: '低', color: 'bg-gray-400' },
}

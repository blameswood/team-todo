// 仪表盘组件 - 支持点击跳转筛选
'use client'

import { useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle, Clock, ListTodo, TrendingUp } from 'lucide-react'

interface Stats {
  statusCount: {
    pending: number
    inProgress: number
    review: number
    completed: number
    total: number
  }
  overdue: number
  todayTasks: number
  completionRate: number
  memberRanking: Array<{
    id: string
    name: string
    avatar: string | null
    total: number
    completed: number
    rate: number
  }>
}

// 筛选类型：状态筛选 或 特殊筛选（逾期、今日、全部）
export type FilterType = 'pending' | 'in_progress' | 'review' | 'completed' | 'overdue' | 'today' | 'assignee' | 'all'

interface DashboardProps {
  onFilterClick?: (filter: FilterType, assigneeId?: string) => void
}

export function Dashboard({ onFilterClick }: DashboardProps) {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/stats')
      .then((res) => res.json())
      .then(setStats)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
      </div>
    )
  }

  if (!stats) return null

  return (
    <div className="space-y-6">
      {/* 今日待办 - 可点击 */}
      <div
        onClick={() => onFilterClick?.('today')}
        className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white cursor-pointer hover:from-blue-600 hover:to-blue-700 transition-all"
      >
        <p className="text-blue-100 text-sm">今日待办</p>
        <p className="text-4xl font-bold mt-1">{stats.todayTasks}</p>
        <p className="text-blue-200 text-xs mt-2">点击查看详情 →</p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 gap-4">
        <StatCard
          icon={<Clock className="text-gray-500" size={20} />}
          label="待处理"
          value={stats.statusCount.pending}
          color="gray"
          onClick={() => onFilterClick?.('pending')}
        />
        <StatCard
          icon={<ListTodo className="text-blue-500" size={20} />}
          label="进行中"
          value={stats.statusCount.inProgress}
          color="blue"
          onClick={() => onFilterClick?.('in_progress')}
        />
        <StatCard
          icon={<TrendingUp className="text-yellow-500" size={20} />}
          label="待审核"
          value={stats.statusCount.review}
          color="yellow"
          onClick={() => onFilterClick?.('review')}
        />
        <StatCard
          icon={<CheckCircle className="text-green-500" size={20} />}
          label="已完成"
          value={stats.statusCount.completed}
          color="green"
          onClick={() => onFilterClick?.('completed')}
        />
      </div>

      {/* 逾期警告 - 可点击 */}
      {stats.overdue > 0 && (
        <div
          onClick={() => onFilterClick?.('overdue')}
          className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3 cursor-pointer hover:bg-red-100 transition-colors"
        >
          <AlertTriangle className="text-red-500" size={24} />
          <div className="flex-1">
            <p className="font-medium text-red-700">逾期警告</p>
            <p className="text-sm text-red-600">{stats.overdue} 个任务已逾期</p>
          </div>
          <span className="text-red-400 text-sm">查看 →</span>
        </div>
      )}

      {/* 完成率 */}
      <div className="bg-white rounded-lg border p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-gray-600">整体完成率</span>
          <span className="font-bold text-lg">{stats.completionRate}%</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-green-500 rounded-full transition-all"
            style={{ width: `${stats.completionRate}%` }}
          />
        </div>
      </div>

      {/* 成员排行 - 可点击查看该成员任务 */}
      {stats.memberRanking.length > 0 && (
        <div className="bg-white rounded-lg border p-4">
          <h3 className="font-medium text-gray-700 mb-3">成员完成率排行</h3>
          <div className="space-y-3">
            {stats.memberRanking.map((member, index) => (
              <div
                key={member.id}
                onClick={() => onFilterClick?.('assignee', member.id)}
                className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 -mx-2 rounded-lg transition-colors"
              >
                <span className="w-5 text-center text-gray-400 text-sm">{index + 1}</span>
                <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-sm">
                  {member.name.charAt(0)}
                </div>
                <span className="flex-1 text-gray-700">{member.name}</span>
                <span className="text-sm text-gray-500">{member.completed}/{member.total}</span>
                <span className="font-medium text-green-600">{member.rate}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
  color,
  onClick,
}: {
  icon: React.ReactNode
  label: string
  value: number
  color: string
  onClick?: () => void
}) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg border p-4 cursor-pointer hover:shadow-md hover:border-gray-300 transition-all"
    >
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-gray-600 text-sm">{label}</span>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  )
}

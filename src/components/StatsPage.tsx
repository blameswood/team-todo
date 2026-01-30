// 统计页面组件 - 支持点击跳转筛选
'use client'

import { useEffect, useState } from 'react'
import { TrendingUp, Users, AlertTriangle, Clock } from 'lucide-react'

interface StatsData {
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

// 筛选类型
export type FilterType = 'pending' | 'in_progress' | 'review' | 'completed' | 'overdue' | 'today' | 'assignee' | 'all'

interface StatsPageProps {
  onFilterClick?: (filter: FilterType, assigneeId?: string) => void
}

export function StatsPage({ onFilterClick }: StatsPageProps) {
  const [stats, setStats] = useState<StatsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState<'week' | 'month'>('week')

  useEffect(() => {
    fetch('/api/stats')
      .then((res) => res.json())
      .then(setStats)
      .finally(() => setLoading(false))
  }, [timeRange])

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
      {/* 时间范围选择 */}
      <div className="flex gap-2">
        <button
          onClick={() => setTimeRange('week')}
          className={`px-4 py-2 rounded-lg text-sm font-medium ${
            timeRange === 'week'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-600'
          }`}
        >
          本周
        </button>
        <button
          onClick={() => setTimeRange('month')}
          className={`px-4 py-2 rounded-lg text-sm font-medium ${
            timeRange === 'month'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-600'
          }`}
        >
          本月
        </button>
      </div>

      {/* 整体统计 - 可点击 */}
      <div className="bg-white rounded-lg border p-4">
        <h3 className="font-medium text-gray-700 mb-4 flex items-center gap-2">
          <TrendingUp size={18} />
          整体数据
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div
            onClick={() => onFilterClick?.('all')}
            className="text-center p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
          >
            <p className="text-2xl font-bold text-gray-900">{stats.statusCount.total}</p>
            <p className="text-sm text-gray-500">任务总数</p>
          </div>
          <div
            onClick={() => onFilterClick?.('completed')}
            className="text-center p-3 bg-green-50 rounded-lg cursor-pointer hover:bg-green-100 transition-colors"
          >
            <p className="text-2xl font-bold text-green-600">{stats.statusCount.completed}</p>
            <p className="text-sm text-gray-500">已完成</p>
          </div>
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <p className="text-2xl font-bold text-blue-600">{stats.completionRate}%</p>
            <p className="text-sm text-gray-500">完成率</p>
          </div>
          <div
            onClick={() => onFilterClick?.('overdue')}
            className="text-center p-3 bg-red-50 rounded-lg cursor-pointer hover:bg-red-100 transition-colors"
          >
            <p className="text-2xl font-bold text-red-600">{stats.overdue}</p>
            <p className="text-sm text-gray-500">逾期任务</p>
          </div>
        </div>
      </div>

      {/* 状态分布 - 可点击 */}
      <div className="bg-white rounded-lg border p-4">
        <h3 className="font-medium text-gray-700 mb-4 flex items-center gap-2">
          <Clock size={18} />
          状态分布
        </h3>
        <div className="space-y-3">
          <StatusBar label="待处理" count={stats.statusCount.pending} total={stats.statusCount.total} color="bg-gray-400" onClick={() => onFilterClick?.('pending')} />
          <StatusBar label="进行中" count={stats.statusCount.inProgress} total={stats.statusCount.total} color="bg-blue-500" onClick={() => onFilterClick?.('in_progress')} />
          <StatusBar label="待审核" count={stats.statusCount.review} total={stats.statusCount.total} color="bg-yellow-500" onClick={() => onFilterClick?.('review')} />
          <StatusBar label="已完成" count={stats.statusCount.completed} total={stats.statusCount.total} color="bg-green-500" onClick={() => onFilterClick?.('completed')} />
        </div>
      </div>

      {/* 成员统计 - 可点击 */}
      {stats.memberRanking.length > 0 && (
        <div className="bg-white rounded-lg border p-4">
          <h3 className="font-medium text-gray-700 mb-4 flex items-center gap-2">
            <Users size={18} />
            成员完成率
          </h3>
          <div className="space-y-3">
            {stats.memberRanking.map((member, index) => (
              <div
                key={member.id}
                onClick={() => onFilterClick?.('assignee', member.id)}
                className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 -mx-2 rounded-lg transition-colors"
              >
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                  index === 0 ? 'bg-yellow-100 text-yellow-700' :
                  index === 1 ? 'bg-gray-100 text-gray-700' :
                  index === 2 ? 'bg-orange-100 text-orange-700' :
                  'bg-gray-50 text-gray-500'
                }`}>
                  {index + 1}
                </span>
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm text-blue-600">
                  {member.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">{member.name}</span>
                    <span className="text-sm text-gray-500">{member.rate}%</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full"
                      style={{ width: `${member.rate}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function StatusBar({ label, count, total, color, onClick }: { label: string; count: number; total: number; color: string; onClick?: () => void }) {
  const percentage = total > 0 ? (count / total) * 100 : 0
  return (
    <div onClick={onClick} className="cursor-pointer hover:bg-gray-50 p-2 -mx-2 rounded-lg transition-colors">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600">{label}</span>
        <span className="text-gray-900 font-medium">{count}</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full`} style={{ width: `${percentage}%` }} />
      </div>
    </div>
  )
}

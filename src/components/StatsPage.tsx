// 统计页面组件 - 支持点击跳转筛选 + AI 效率分析
'use client'

import { useEffect, useState } from 'react'
import { TrendingUp, Users, Clock, Sparkles, Loader2, RefreshCw, CheckCircle2, AlertTriangle, Lightbulb } from 'lucide-react'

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

// AI 效率分析结果
interface AIAnalysis {
  summary: string
  highlights: string[]
  concerns: string[]
  suggestions: string[]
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

  // AI 分析状态
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/stats')
      .then((res) => res.json())
      .then(setStats)
      .finally(() => setLoading(false))
  }, [timeRange])

  // 获取 AI 效率分析
  const fetchAIAnalysis = async () => {
    setAiLoading(true)
    setAiError(null)
    try {
      const res = await fetch(`/api/ai/analyze-efficiency?period=${timeRange}`)
      const data = await res.json()
      if (data.analysis) {
        setAiAnalysis(data.analysis)
      } else if (data.error) {
        setAiError(data.error)
      }
    } catch (error) {
      console.error('AI 分析失败:', error)
      setAiError('分析请求失败')
    } finally {
      setAiLoading(false)
    }
  }

  // 时间范围切换时清除 AI 分析
  useEffect(() => {
    setAiAnalysis(null)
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
              : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
          }`}
        >
          本周
        </button>
        <button
          onClick={() => setTimeRange('month')}
          className={`px-4 py-2 rounded-lg text-sm font-medium ${
            timeRange === 'month'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
          }`}
        >
          本月
        </button>
      </div>

      {/* 整体统计 - 可点击 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border dark:border-gray-700 p-4">
        <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2">
          <TrendingUp size={18} />
          整体数据
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div
            onClick={() => onFilterClick?.('all')}
            className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
          >
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.statusCount.total}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">任务总数</p>
          </div>
          <div
            onClick={() => onFilterClick?.('completed')}
            className="text-center p-3 bg-green-50 dark:bg-green-900/30 rounded-lg cursor-pointer hover:bg-green-100 dark:hover:bg-green-900/50 transition-colors"
          >
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.statusCount.completed}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">已完成</p>
          </div>
          <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.completionRate}%</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">完成率</p>
          </div>
          <div
            onClick={() => onFilterClick?.('overdue')}
            className="text-center p-3 bg-red-50 dark:bg-red-900/30 rounded-lg cursor-pointer hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
          >
            <p className="text-2xl font-bold text-red-600 dark:text-red-400">{stats.overdue}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">逾期任务</p>
          </div>
        </div>
      </div>

      {/* 状态分布 - 可点击 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border dark:border-gray-700 p-4">
        <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2">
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

      {/* AI 效率分析卡片 */}
      <div className="bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg border border-purple-200 dark:border-purple-800 p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-medium text-purple-700 dark:text-purple-400 flex items-center gap-2">
            <Sparkles size={18} />
            AI 效率分析
          </h3>
          <button
            onClick={fetchAIAnalysis}
            disabled={aiLoading}
            className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-purple-500 text-white rounded-full hover:bg-purple-600 disabled:opacity-50"
          >
            {aiLoading ? (
              <Loader2 size={14} className="animate-spin" />
            ) : aiAnalysis ? (
              <RefreshCw size={14} />
            ) : (
              <Sparkles size={14} />
            )}
            {aiLoading ? '分析中...' : aiAnalysis ? '重新分析' : '开始分析'}
          </button>
        </div>

        {/* 分析结果 */}
        {aiAnalysis ? (
          <div className="space-y-4">
            {/* 总结 */}
            <div className="p-3 bg-white/60 dark:bg-gray-800/60 rounded-lg">
              <p className="text-sm text-gray-700 dark:text-gray-300 font-medium">{aiAnalysis.summary}</p>
            </div>

            {/* 亮点 */}
            {aiAnalysis.highlights.length > 0 && (
              <div>
                <h4 className="text-xs font-medium text-green-600 dark:text-green-400 mb-2 flex items-center gap-1">
                  <CheckCircle2 size={14} />
                  亮点
                </h4>
                <ul className="space-y-1">
                  {aiAnalysis.highlights.map((item, index) => (
                    <li key={index} className="text-sm text-gray-600 dark:text-gray-400 flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 问题 */}
            {aiAnalysis.concerns.length > 0 && aiAnalysis.concerns[0] !== '暂无明显问题' && (
              <div>
                <h4 className="text-xs font-medium text-orange-600 dark:text-orange-400 mb-2 flex items-center gap-1">
                  <AlertTriangle size={14} />
                  需要关注
                </h4>
                <ul className="space-y-1">
                  {aiAnalysis.concerns.map((item, index) => (
                    <li key={index} className="text-sm text-gray-600 dark:text-gray-400 flex items-start gap-2">
                      <span className="text-orange-500 mt-0.5">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 建议 */}
            {aiAnalysis.suggestions.length > 0 && (
              <div>
                <h4 className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-2 flex items-center gap-1">
                  <Lightbulb size={14} />
                  改进建议
                </h4>
                <ul className="space-y-1">
                  {aiAnalysis.suggestions.map((item, index) => (
                    <li key={index} className="text-sm text-gray-600 dark:text-gray-400 flex items-start gap-2">
                      <span className="text-blue-500 mt-0.5">{index + 1}.</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : aiError ? (
          <div className="text-center py-4 text-red-500 text-sm">{aiError}</div>
        ) : (
          <div className="text-center py-6 text-gray-500 dark:text-gray-400 text-sm">
            点击「开始分析」获取 AI 效率分析报告
          </div>
        )}
      </div>

      {/* 成员统计 - 可点击 */}
      {stats.memberRanking.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg border dark:border-gray-700 p-4">
          <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2">
            <Users size={18} />
            成员完成率
          </h3>
          <div className="space-y-3">
            {stats.memberRanking.map((member, index) => (
              <div
                key={member.id}
                onClick={() => onFilterClick?.('assignee', member.id)}
                className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 p-2 -mx-2 rounded-lg transition-colors"
              >
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                  index === 0 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-400' :
                  index === 1 ? 'bg-gray-100 text-gray-700 dark:bg-gray-600 dark:text-gray-300' :
                  index === 2 ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-400' :
                  'bg-gray-50 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
                }`}>
                  {index + 1}
                </span>
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center text-sm text-blue-600 dark:text-blue-400">
                  {member.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium dark:text-white">{member.name}</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">{member.rate}%</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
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
    <div onClick={onClick} className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 p-2 -mx-2 rounded-lg transition-colors">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600 dark:text-gray-400">{label}</span>
        <span className="text-gray-900 dark:text-white font-medium">{count}</span>
      </div>
      <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full`} style={{ width: `${percentage}%` }} />
      </div>
    </div>
  )
}

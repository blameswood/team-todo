// 创建任务弹窗组件 - 集成 AI 功能
'use client'

import { useState } from 'react'
import { X, Sparkles, UserCheck, ListTodo, Clock, Loader2 } from 'lucide-react'
import { User, Group } from '@/store'

interface CreateTaskModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: {
    title: string
    description: string
    priority: string
    dueDate: string
    assigneeId: string
    groupId: string
    subtasks?: Array<{ title: string; priority: string }>
  }) => void
  users: User[]
  groups: Group[]
}

// AI 推荐负责人结果
interface RecommendResult {
  recommendedUserId: string
  recommendedUserName: string
  reason: string
  confidence: number
}

// AI 子任务拆解结果
interface SplitResult {
  subtasks: Array<{ title: string; priority: string; selected?: boolean }>
}

// AI 估时结果
interface EstimateResult {
  estimatedDays: number
  reason: string
  confidence: number
  suggestedDueDate: string
}

export function CreateTaskModal({
  isOpen,
  onClose,
  onSubmit,
  users,
  groups,
}: CreateTaskModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('medium')
  const [dueDate, setDueDate] = useState('')
  const [assigneeId, setAssigneeId] = useState('')
  const [groupId, setGroupId] = useState('')
  const [loading, setLoading] = useState(false)

  // AI 功能状态
  const [aiLoading, setAiLoading] = useState<'recommend' | 'split' | 'estimate' | null>(null)
  const [recommendResult, setRecommendResult] = useState<RecommendResult | null>(null)
  const [splitResult, setSplitResult] = useState<SplitResult | null>(null)
  const [estimateResult, setEstimateResult] = useState<EstimateResult | null>(null)

  if (!isOpen) return null

  // AI 推荐负责人
  const handleRecommendAssignee = async () => {
    if (!title.trim()) {
      alert('请先填写任务标题')
      return
    }
    setAiLoading('recommend')
    setRecommendResult(null)
    try {
      const res = await fetch('/api/ai/recommend-assignee', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, groupId }),
      })
      const data = await res.json()
      if (data.recommendation) {
        setRecommendResult(data.recommendation)
      }
    } catch (error) {
      console.error('AI 推荐失败:', error)
    } finally {
      setAiLoading(null)
    }
  }

  // 采纳 AI 推荐的负责人
  const acceptRecommendation = () => {
    if (recommendResult?.recommendedUserId) {
      setAssigneeId(recommendResult.recommendedUserId)
      setRecommendResult(null)
    }
  }

  // AI 拆解子任务
  const handleSplitTask = async () => {
    if (!title.trim()) {
      alert('请先填写任务标题')
      return
    }
    setAiLoading('split')
    setSplitResult(null)
    try {
      const res = await fetch('/api/ai/split-task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description }),
      })
      const data = await res.json()
      if (data.subtasks) {
        setSplitResult({
          subtasks: data.subtasks.map((s: { title: string; priority: string }) => ({ ...s, selected: true })),
        })
      }
    } catch (error) {
      console.error('AI 拆解失败:', error)
    } finally {
      setAiLoading(null)
    }
  }

  // 切换子任务选中状态
  const toggleSubtask = (index: number) => {
    if (splitResult) {
      const newSubtasks = [...splitResult.subtasks]
      newSubtasks[index].selected = !newSubtasks[index].selected
      setSplitResult({ subtasks: newSubtasks })
    }
  }

  // AI 智能估时
  const handleEstimateTime = async () => {
    if (!title.trim()) {
      alert('请先填写任务标题')
      return
    }
    setAiLoading('estimate')
    setEstimateResult(null)
    try {
      const res = await fetch('/api/ai/estimate-time', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, priority }),
      })
      const data = await res.json()
      if (data.estimation) {
        setEstimateResult({
          ...data.estimation,
          suggestedDueDate: data.suggestedDueDate,
        })
      }
    } catch (error) {
      console.error('AI 估时失败:', error)
    } finally {
      setAiLoading(null)
    }
  }

  // 采纳 AI 估时结果
  const acceptEstimate = () => {
    if (estimateResult?.suggestedDueDate) {
      setDueDate(estimateResult.suggestedDueDate)
      setEstimateResult(null)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    setLoading(true)

    // 收集选中的子任务
    const selectedSubtasks = splitResult?.subtasks
      .filter(s => s.selected)
      .map(s => ({ title: s.title, priority: s.priority })) || []

    await onSubmit({
      title,
      description,
      priority,
      dueDate,
      assigneeId,
      groupId,
      subtasks: selectedSubtasks.length > 0 ? selectedSubtasks : undefined,
    })
    setLoading(false)

    // 重置表单
    setTitle('')
    setDescription('')
    setPriority('medium')
    setDueDate('')
    setAssigneeId('')
    setGroupId('')
    setRecommendResult(null)
    setSplitResult(null)
    setEstimateResult(null)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* 标题栏 */}
        <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
          <h2 className="text-lg font-semibold dark:text-white">创建任务</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
            <X size={20} className="dark:text-gray-300" />
          </button>
        </div>

        {/* 表单 */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* 标题 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              标题 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="任务标题"
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              required
            />
          </div>

          {/* 描述 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">描述</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="任务描述（可选）"
              rows={3}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />
          </div>

          {/* AI 功能按钮组 */}
          <div className="flex gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleRecommendAssignee}
              disabled={aiLoading !== null}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-purple-50 text-purple-600 rounded-full hover:bg-purple-100 disabled:opacity-50 dark:bg-purple-900/30 dark:text-purple-400"
            >
              {aiLoading === 'recommend' ? <Loader2 size={14} className="animate-spin" /> : <UserCheck size={14} />}
              AI 推荐负责人
            </button>
            <button
              type="button"
              onClick={handleSplitTask}
              disabled={aiLoading !== null}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-blue-50 text-blue-600 rounded-full hover:bg-blue-100 disabled:opacity-50 dark:bg-blue-900/30 dark:text-blue-400"
            >
              {aiLoading === 'split' ? <Loader2 size={14} className="animate-spin" /> : <ListTodo size={14} />}
              AI 拆解子任务
            </button>
            <button
              type="button"
              onClick={handleEstimateTime}
              disabled={aiLoading !== null}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-green-50 text-green-600 rounded-full hover:bg-green-100 disabled:opacity-50 dark:bg-green-900/30 dark:text-green-400"
            >
              {aiLoading === 'estimate' ? <Loader2 size={14} className="animate-spin" /> : <Clock size={14} />}
              AI 智能估时
            </button>
          </div>

          {/* AI 推荐结果 */}
          {recommendResult && (
            <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-1 text-sm font-medium text-purple-700 dark:text-purple-400">
                    <Sparkles size={14} />
                    推荐：{recommendResult.recommendedUserName}
                  </div>
                  <p className="text-xs text-purple-600 dark:text-purple-500 mt-1">{recommendResult.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={acceptRecommendation}
                  className="px-2 py-1 text-xs bg-purple-500 text-white rounded hover:bg-purple-600"
                >
                  采纳
                </button>
              </div>
            </div>
          )}

          {/* AI 子任务拆解结果 */}
          {splitResult && splitResult.subtasks.length > 0 && (
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-center gap-1 text-sm font-medium text-blue-700 dark:text-blue-400 mb-2">
                <Sparkles size={14} />
                建议子任务（勾选后将自动创建）
              </div>
              <div className="space-y-1">
                {splitResult.subtasks.map((subtask, index) => (
                  <label key={index} className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={subtask.selected}
                      onChange={() => toggleSubtask(index)}
                      className="rounded text-blue-500"
                    />
                    <span className="dark:text-gray-300">{subtask.title}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded ${
                      subtask.priority === 'high' ? 'bg-red-100 text-red-600' :
                      subtask.priority === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {subtask.priority === 'high' ? '高' : subtask.priority === 'medium' ? '中' : '低'}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* AI 估时结果 */}
          {estimateResult && (
            <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-1 text-sm font-medium text-green-700 dark:text-green-400">
                    <Sparkles size={14} />
                    预估：{estimateResult.estimatedDays} 个工作日
                  </div>
                  <p className="text-xs text-green-600 dark:text-green-500 mt-1">
                    建议截止日期：{estimateResult.suggestedDueDate}
                  </p>
                  <p className="text-xs text-green-600 dark:text-green-500">{estimateResult.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={acceptEstimate}
                  className="px-2 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600"
                >
                  采纳
                </button>
              </div>
            </div>
          )}

          {/* 负责人 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">负责人</label>
            <select
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            >
              <option value="">请选择负责人</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </div>

          {/* 分组 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">所属分组</label>
            <select
              value={groupId}
              onChange={(e) => setGroupId(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            >
              <option value="">请选择分组</option>
              {groups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
            </select>
          </div>

          {/* 截止日期 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">截止日期</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />
          </div>

          {/* 优先级 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">优先级</label>
            <div className="flex gap-2">
              {[
                { value: 'low', label: '低', color: 'bg-gray-100 text-gray-700 dark:bg-gray-600 dark:text-gray-300' },
                { value: 'medium', label: '中', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-400' },
                { value: 'high', label: '高', color: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-400' },
              ].map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setPriority(p.value)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                    priority === p.value
                      ? p.color + ' ring-2 ring-offset-1 ring-blue-500'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100 dark:bg-gray-700 dark:text-gray-400 dark:hover:bg-gray-600'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* 提交按钮 */}
          <button
            type="submit"
            disabled={loading || !title.trim()}
            className="w-full py-3 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? '创建中...' : '创建任务'}
          </button>
        </form>
      </div>
    </div>
  )
}

// 搜索组件
'use client'

import { useState, useRef, useEffect } from 'react'
import { Search, X } from 'lucide-react'
import { Task } from '@/store'

interface SearchBarProps {
  tasks: Task[]
  onResultClick: (task: Task) => void
}

export function SearchBar({ tasks, onResultClick }: SearchBarProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  // 搜索结果
  const results = query.trim()
    ? tasks.filter(
        (t) =>
          t.title.toLowerCase().includes(query.toLowerCase()) ||
          t.description?.toLowerCase().includes(query.toLowerCase())
      )
    : []

  // 打开搜索框时聚焦
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  // 关闭搜索
  const handleClose = () => {
    setIsOpen(false)
    setQuery('')
  }

  // 点击结果
  const handleResultClick = (task: Task) => {
    onResultClick(task)
    handleClose()
  }

  // 键盘快捷键 ESC 关闭
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose()
      // Ctrl/Cmd + K 打开搜索
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setIsOpen(true)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <>
      {/* 搜索按钮 */}
      <button
        onClick={() => setIsOpen(true)}
        className="p-2 hover:bg-gray-100 rounded-lg transition"
        title="搜索 (⌘K)"
      >
        <Search size={20} className="text-gray-600" />
      </button>

      {/* 搜索弹层 */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={handleClose}>
          <div
            className="w-full max-w-lg mx-auto mt-20 bg-white rounded-xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 搜索输入 */}
            <div className="flex items-center gap-3 p-4 border-b">
              <Search size={20} className="text-gray-400" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索任务..."
                className="flex-1 text-lg outline-none"
              />
              {query && (
                <button onClick={() => setQuery('')} className="p-1 hover:bg-gray-100 rounded">
                  <X size={18} className="text-gray-400" />
                </button>
              )}
              <kbd className="hidden sm:block px-2 py-1 text-xs text-gray-400 bg-gray-100 rounded">
                ESC
              </kbd>
            </div>

            {/* 搜索结果 */}
            <div className="max-h-80 overflow-y-auto">
              {query && results.length === 0 ? (
                <div className="p-8 text-center text-gray-400">
                  没有找到匹配的任务
                </div>
              ) : (
                results.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => handleResultClick(task)}
                    className="flex items-center gap-3 p-4 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"
                  >
                    {/* 优先级标识 */}
                    <div
                      className={`w-2 h-2 rounded-full ${
                        task.priority === 'high'
                          ? 'bg-red-500'
                          : task.priority === 'medium'
                          ? 'bg-yellow-500'
                          : 'bg-green-500'
                      }`}
                    />
                    {/* 任务信息 */}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-gray-900 truncate">{task.title}</h4>
                      {task.description && (
                        <p className="text-sm text-gray-500 truncate">{task.description}</p>
                      )}
                    </div>
                    {/* 状态 */}
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        task.status === 'completed'
                          ? 'bg-green-100 text-green-700'
                          : task.status === 'in_progress'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {task.status === 'pending' && '待处理'}
                      {task.status === 'in_progress' && '进行中'}
                      {task.status === 'review' && '待审核'}
                      {task.status === 'completed' && '已完成'}
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* 提示 */}
            {!query && (
              <div className="p-4 text-center text-sm text-gray-400">
                输入关键词搜索任务标题或描述
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}

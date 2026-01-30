// 底部导航组件
'use client'

import { Home, ListTodo, BarChart3, User } from 'lucide-react'

type TabType = 'home' | 'tasks' | 'stats' | 'profile'

interface BottomNavProps {
  activeTab: TabType
  onTabChange: (tab: TabType) => void
}

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const tabs = [
    { id: 'home' as const, label: '首页', icon: Home },
    { id: 'tasks' as const, label: '任务', icon: ListTodo },
    { id: 'stats' as const, label: '统计', icon: BarChart3 },
    { id: 'profile' as const, label: '我的', icon: User },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t safe-area-bottom">
      <div className="flex">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex-1 flex flex-col items-center py-2 ${
                isActive ? 'text-blue-500' : 'text-gray-500'
              }`}
            >
              <Icon size={24} />
              <span className="text-xs mt-1">{tab.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

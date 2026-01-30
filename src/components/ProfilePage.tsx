// 个人设置页面组件 - 含管理功能入口
'use client'

import { useState } from 'react'
import { User } from '@/store'
import { ChevronRight, Bell, Shield, Info, LogOut, Users, FolderOpen, Download, Moon, Sun, X } from 'lucide-react'
import { UserManage } from './UserManage'
import { GroupManage } from './GroupManage'

interface ProfilePageProps {
  user: User | null
  onLogout: () => void
}

type ModalType = 'users' | 'groups' | null

export function ProfilePage({ user, onLogout }: ProfilePageProps) {
  const [activeModal, setActiveModal] = useState<ModalType>(null)
  const [darkMode, setDarkMode] = useState(false)
  const [exporting, setExporting] = useState(false)

  const roleLabels = {
    super_admin: '超级管理员',
    admin: '管理员',
    member: '成员',
  }

  const isAdmin = user?.role === 'super_admin' || user?.role === 'admin'
  const isSuperAdmin = user?.role === 'super_admin'

  // 导出数据
  const handleExport = async () => {
    setExporting(true)
    try {
      const res = await fetch('/api/export')
      const data = await res.json()
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `team-todo-export-${new Date().toISOString().split('T')[0]}.json`
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      console.error('导出失败:', e)
      alert('导出失败')
    }
    setExporting(false)
  }

  // 切换暗色主题
  const toggleDarkMode = () => {
    setDarkMode(!darkMode)
    document.documentElement.classList.toggle('dark')
  }

  return (
    <div className="space-y-6">
      {/* 用户信息卡片 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border dark:border-gray-700 p-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center text-2xl text-blue-600 dark:text-blue-300">
            {user?.name?.charAt(0) || '?'}
          </div>
          <div>
            <h2 className="text-lg font-semibold dark:text-white">{user?.name || '未登录'}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
            <span className="inline-block mt-1 px-2 py-0.5 bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 rounded text-xs">
              {user?.role ? roleLabels[user.role] : '未知'}
            </span>
          </div>
        </div>
      </div>

      {/* 管理功能（仅管理员可见）*/}
      {isAdmin && (
        <div className="bg-white dark:bg-gray-800 rounded-lg border dark:border-gray-700 overflow-hidden">
          <h3 className="px-4 py-2 text-sm font-medium text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-900">管理</h3>
          {isSuperAdmin && (
            <SettingItem icon={<Users size={20} />} label="用户管理" onClick={() => setActiveModal('users')} />
          )}
          <SettingItem icon={<FolderOpen size={20} />} label="分组管理" onClick={() => setActiveModal('groups')} />
          <SettingItem
            icon={<Download size={20} />}
            label={exporting ? "导出中..." : "导出数据"}
            onClick={handleExport}
          />
        </div>
      )}

      {/* 设置列表 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border dark:border-gray-700 overflow-hidden">
        <h3 className="px-4 py-2 text-sm font-medium text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-900">设置</h3>
        <SettingItem icon={<Bell size={20} />} label="通知设置" onClick={() => {}} />
        <SettingItem
          icon={darkMode ? <Sun size={20} /> : <Moon size={20} />}
          label={darkMode ? "浅色模式" : "深色模式"}
          onClick={toggleDarkMode}
        />
        <SettingItem icon={<Info size={20} />} label="关于应用" onClick={() => {}} />
      </div>

      {/* 退出登录 */}
      <button
        onClick={onLogout}
        className="w-full flex items-center justify-center gap-2 py-3 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
      >
        <LogOut size={20} />
        退出登录
      </button>

      {/* 版本信息 */}
      <p className="text-center text-xs text-gray-400">团队待办 v1.0.0</p>

      {/* 管理弹窗 */}
      {activeModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-lg max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
              <h2 className="text-lg font-semibold dark:text-white">
                {activeModal === 'users' ? '用户管理' : '分组管理'}
              </h2>
              <button onClick={() => setActiveModal(null)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                <X size={20} className="dark:text-gray-300" />
              </button>
            </div>
            <div className="p-4">
              {activeModal === 'users' && <UserManage currentUserId={user?.id} currentUserRole={user?.role || 'member'} />}
              {activeModal === 'groups' && <GroupManage currentUserRole={user?.role || 'member'} />}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function SettingItem({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode
  label: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 border-b last:border-b-0"
    >
      <span className="text-gray-400">{icon}</span>
      <span className="flex-1 text-left">{label}</span>
      <ChevronRight size={16} className="text-gray-400" />
    </button>
  )
}

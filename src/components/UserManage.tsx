// 用户管理页面
'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2, Edit2, Shield, User, Crown, X } from 'lucide-react'

interface UserType {
  id: string
  name: string
  email: string
  role: 'super_admin' | 'admin' | 'member'
  avatar: string | null
  createdAt: string
}

interface UserManageProps {
  currentUserId?: string
  currentUserRole: string
}

const ROLE_MAP = {
  super_admin: { label: '超级管理员', color: 'bg-purple-100 text-purple-700', icon: Crown },
  admin: { label: '管理员', color: 'bg-blue-100 text-blue-700', icon: Shield },
  member: { label: '成员', color: 'bg-gray-100 text-gray-700', icon: User },
}

export function UserManage({ currentUserId, currentUserRole }: UserManageProps) {
  const [users, setUsers] = useState<UserType[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newName, setNewName] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [newRole, setNewRole] = useState<'admin' | 'member'>('member')

  const isSuperAdmin = currentUserRole === 'super_admin'

  useEffect(() => {
    fetch('/api/users').then(r => r.json()).then(data => {
      setUsers(data)
      setLoading(false)
    })
  }, [])

  const handleCreate = async () => {
    if (!newName.trim() || !newEmail.trim()) return
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName, email: newEmail, role: newRole }),
    })
    const user = await res.json()
    if (user.id) {
      setUsers([...users, user])
      setNewName('')
      setNewEmail('')
      setNewRole('member')
      setShowCreate(false)
    }
  }

  const handleUpdateRole = async (id: string, role: string) => {
    await fetch(`/api/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    })
    setUsers(users.map(u => u.id === id ? { ...u, role: role as UserType['role'] } : u))
    setEditingId(null)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('确定删除此用户？')) return
    await fetch(`/api/users/${id}`, { method: 'DELETE' })
    setUsers(users.filter(u => u.id !== id))
  }

  if (loading) {
    return <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500" /></div>
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">用户管理</h2>
        {isSuperAdmin && (
          <button onClick={() => setShowCreate(true)} className="flex items-center gap-1 px-3 py-2 bg-blue-500 text-white rounded-lg text-sm">
            <Plus size={16} /> 添加用户
          </button>
        )}
      </div>

      {/* 新建用户表单 */}
      {showCreate && (
        <div className="p-4 bg-gray-50 rounded-lg space-y-3">
          <input type="text" value={newName} onChange={e => setNewName(e.target.value)} placeholder="用户名" className="w-full px-3 py-2 border rounded-lg" autoFocus />
          <input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder="邮箱" className="w-full px-3 py-2 border rounded-lg" />
          <select value={newRole} onChange={e => setNewRole(e.target.value as 'admin' | 'member')} className="w-full px-3 py-2 border rounded-lg">
            <option value="member">成员</option>
            <option value="admin">管理员</option>
          </select>
          <div className="flex gap-2">
            <button onClick={handleCreate} className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm">创建</button>
            <button onClick={() => setShowCreate(false)} className="px-4 py-2 bg-gray-200 rounded-lg text-sm">取消</button>
          </div>
        </div>
      )}

      {/* 用户列表 */}
      <div className="space-y-2">
        {users.map(user => {
          const roleInfo = ROLE_MAP[user.role]
          const RoleIcon = roleInfo.icon
          const canEdit = isSuperAdmin && user.id !== currentUserId && user.role !== 'super_admin'

          return (
            <div key={user.id} className="flex items-center gap-4 p-4 bg-white border rounded-lg">
              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-lg font-medium">
                {user.name.charAt(0)}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-medium">{user.name}</h3>
                  {user.id === currentUserId && <span className="text-xs text-gray-400">(我)</span>}
                </div>
                <p className="text-sm text-gray-500">{user.email}</p>
              </div>
              {editingId === user.id ? (
                <select
                  defaultValue={user.role}
                  onChange={e => handleUpdateRole(user.id, e.target.value)}
                  onBlur={() => setEditingId(null)}
                  className="px-2 py-1 border rounded"
                  autoFocus
                >
                  <option value="member">成员</option>
                  <option value="admin">管理员</option>
                </select>
              ) : (
                <span className={`flex items-center gap-1 px-2 py-1 rounded text-xs ${roleInfo.color}`}>
                  <RoleIcon size={12} /> {roleInfo.label}
                </span>
              )}
              {canEdit && (
                <div className="flex gap-2">
                  <button onClick={() => setEditingId(user.id)} className="p-2 hover:bg-gray-100 rounded-lg">
                    <Edit2 size={16} className="text-gray-500" />
                  </button>
                  <button onClick={() => handleDelete(user.id)} className="p-2 hover:bg-red-50 rounded-lg">
                    <Trash2 size={16} className="text-red-500" />
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

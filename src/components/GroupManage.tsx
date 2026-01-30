// 分组管理页面
'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2, Edit2, Users, FolderOpen, X, Check } from 'lucide-react'

interface Group {
  id: string
  name: string
  type: 'project' | 'function'
  managerId: string | null
  manager?: { id: string; name: string } | null
  _count?: { members: number; tasks: number }
}

interface User {
  id: string
  name: string
  role: string
}

interface GroupManageProps {
  currentUserRole: string
}

export function GroupManage({ currentUserRole }: GroupManageProps) {
  const [groups, setGroups] = useState<Group[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newName, setNewName] = useState('')
  const [newType, setNewType] = useState<'project' | 'function'>('project')
  const [newManagerId, setNewManagerId] = useState('')

  const isAdmin = currentUserRole === 'super_admin' || currentUserRole === 'admin'

  useEffect(() => {
    Promise.all([
      fetch('/api/groups').then(r => r.json()),
      fetch('/api/users').then(r => r.json()),
    ]).then(([groupsData, usersData]) => {
      setGroups(groupsData)
      setUsers(usersData)
      setLoading(false)
    })
  }, [])

  const handleCreate = async () => {
    if (!newName.trim()) return
    const res = await fetch('/api/groups', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName, type: newType, managerId: newManagerId || null }),
    })
    const group = await res.json()
    setGroups([...groups, group])
    setNewName('')
    setNewType('project')
    setNewManagerId('')
    setShowCreate(false)
  }

  const handleUpdate = async (id: string, name: string) => {
    await fetch(`/api/groups/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    })
    setGroups(groups.map(g => g.id === id ? { ...g, name } : g))
    setEditingId(null)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('确定删除此分组？相关任务会保留但变为未分组。')) return
    await fetch(`/api/groups/${id}`, { method: 'DELETE' })
    setGroups(groups.filter(g => g.id !== id))
  }

  if (loading) {
    return <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500" /></div>
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">分组管理</h2>
        {isAdmin && (
          <button onClick={() => setShowCreate(true)} className="flex items-center gap-1 px-3 py-2 bg-blue-500 text-white rounded-lg text-sm">
            <Plus size={16} /> 新建分组
          </button>
        )}
      </div>

      {/* 新建分组表单 */}
      {showCreate && (
        <div className="p-4 bg-gray-50 rounded-lg space-y-3">
          <input
            type="text"
            value={newName}
            onChange={e => setNewName(e.target.value)}
            placeholder="分组名称"
            className="w-full px-3 py-2 border rounded-lg"
            autoFocus
          />
          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input type="radio" checked={newType === 'project'} onChange={() => setNewType('project')} />
              <span className="text-sm">项目组</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" checked={newType === 'function'} onChange={() => setNewType('function')} />
              <span className="text-sm">职能组</span>
            </label>
          </div>
          <select value={newManagerId} onChange={e => setNewManagerId(e.target.value)} className="w-full px-3 py-2 border rounded-lg">
            <option value="">选择负责人（可选）</option>
            {users.filter(u => u.role !== 'member').map(u => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
          <div className="flex gap-2">
            <button onClick={handleCreate} className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm">创建</button>
            <button onClick={() => { setShowCreate(false); setNewName('') }} className="px-4 py-2 bg-gray-200 rounded-lg text-sm">取消</button>
          </div>
        </div>
      )}

      {/* 分组列表 */}
      <div className="space-y-2">
        {groups.map(group => (
          <div key={group.id} className="flex items-center gap-4 p-4 bg-white border rounded-lg">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${group.type === 'project' ? 'bg-blue-100' : 'bg-green-100'}`}>
              {group.type === 'project' ? <FolderOpen size={20} className="text-blue-500" /> : <Users size={20} className="text-green-500" />}
            </div>
            <div className="flex-1">
              {editingId === group.id ? (
                <input
                  type="text"
                  defaultValue={group.name}
                  className="px-2 py-1 border rounded"
                  autoFocus
                  onKeyDown={e => {
                    if (e.key === 'Enter') handleUpdate(group.id, (e.target as HTMLInputElement).value)
                    if (e.key === 'Escape') setEditingId(null)
                  }}
                  onBlur={e => handleUpdate(group.id, e.target.value)}
                />
              ) : (
                <h3 className="font-medium">{group.name}</h3>
              )}
              <p className="text-sm text-gray-500">
                {group.type === 'project' ? '项目组' : '职能组'}
                {group.manager && ` · 负责人: ${group.manager.name}`}
              </p>
            </div>
            {isAdmin && (
              <div className="flex gap-2">
                <button onClick={() => setEditingId(group.id)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <Edit2 size={16} className="text-gray-500" />
                </button>
                <button onClick={() => handleDelete(group.id)} className="p-2 hover:bg-red-50 rounded-lg">
                  <Trash2 size={16} className="text-red-500" />
                </button>
              </div>
            )}
          </div>
        ))}
        {groups.length === 0 && (
          <p className="text-center text-gray-400 py-8">暂无分组，点击上方按钮创建</p>
        )}
      </div>
    </div>
  )
}

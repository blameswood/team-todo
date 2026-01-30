// 任务详情弹窗组件 - 完整版：子任务、附件、评论、标签
'use client'

import { useState, useEffect, useRef } from 'react'
import { X, Calendar, User, Flag, FolderOpen, CheckSquare, Plus, Trash2, Paperclip, Upload, FileText, Image, File, MessageSquare, Tag, Send } from 'lucide-react'
import { Task, User as UserType, Group } from '@/store'
import { statusMap, priorityMap, formatDate, isOverdue } from '@/lib/utils'

interface Attachment {
  id: string
  name: string
  url: string
  type: string
  size: number
}

interface Comment {
  id: string
  content: string
  createdAt: string
  user: { id: string; name: string; avatar: string | null }
}

interface TagType {
  id: string
  name: string
  color: string
}

interface TaskDetailModalProps {
  task: Task | null
  isOpen: boolean
  onClose: () => void
  onUpdate: (id: string, data: Partial<Task>) => void
  onDelete: (id: string) => void
  users: UserType[]
  groups: Group[]
  currentUserRole: string
  currentUserId?: string
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

function getFileIcon(type: string) {
  if (type.startsWith('image/')) return <Image size={16} className="text-green-500" />
  if (type.includes('pdf')) return <FileText size={16} className="text-red-500" />
  return <File size={16} className="text-gray-500" />
}

function formatTime(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return '刚刚'
  if (mins < 60) return `${mins}分钟前`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}小时前`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}天前`
  return date.toLocaleDateString()
}

// 预设标签颜色
const TAG_COLORS = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#6B7280']

export function TaskDetailModal({
  task,
  isOpen,
  onClose,
  onUpdate,
  onDelete,
  users,
  groups,
  currentUserRole,
  currentUserId,
}: TaskDetailModalProps) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [subTasks, setSubTasks] = useState<Task[]>([])
  const [newSubTaskTitle, setNewSubTaskTitle] = useState('')
  const [addingSubTask, setAddingSubTask] = useState(false)
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const [uploading, setUploading] = useState(false)
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState('')
  const [taskTags, setTaskTags] = useState<TagType[]>([])
  const [allTags, setAllTags] = useState<TagType[]>([])
  const [showTagPicker, setShowTagPicker] = useState(false)
  const [newTagName, setNewTagName] = useState('')
  const [newTagColor, setNewTagColor] = useState(TAG_COLORS[0])
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (task) {
      setTitle(task.title)
      setDescription(task.description || '')
      setSubTasks(task.subTasks || [])
    }
  }, [task])

  useEffect(() => {
    if (task?.id && isOpen) {
      // 加载子任务
      fetch(`/api/tasks/${task.id}/subtasks`).then(r => r.json()).then(d => Array.isArray(d) && setSubTasks(d))
      // 加载附件
      fetch(`/api/tasks/${task.id}/attachments`).then(r => r.json()).then(d => Array.isArray(d) && setAttachments(d))
      // 加载评论
      fetch(`/api/tasks/${task.id}/comments`).then(r => r.json()).then(d => Array.isArray(d) && setComments(d))
      // 加载任务标签
      fetch(`/api/tasks/${task.id}/tags`).then(r => r.json()).then(d => Array.isArray(d) && setTaskTags(d))
      // 加载所有标签
      fetch('/api/tags').then(r => r.json()).then(d => Array.isArray(d) && setAllTags(d))
    }
  }, [task?.id, isOpen])

  if (!isOpen || !task) return null

  const overdue = isOverdue(task.dueDate) && task.status !== 'completed'
  const isAdmin = currentUserRole === 'super_admin' || currentUserRole === 'admin'

  const handleStatusChange = (newStatus: Task['status']) => onUpdate(task.id, { status: newStatus })
  const handleSave = () => { onUpdate(task.id, { title, description }); setEditing(false) }

  // 子任务
  const handleAddSubTask = async () => {
    if (!newSubTaskTitle.trim() || !currentUserId) return
    const res = await fetch(`/api/tasks/${task.id}/subtasks`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newSubTaskTitle, creatorId: currentUserId }),
    })
    const newSubTask = await res.json()
    setSubTasks([...subTasks, newSubTask])
    setNewSubTaskTitle('')
    setAddingSubTask(false)
  }

  const handleToggleSubTask = async (subTask: Task) => {
    const newStatus = subTask.status === 'completed' ? 'pending' : 'completed'
    await fetch(`/api/tasks/${subTask.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: newStatus }) })
    setSubTasks(subTasks.map(st => st.id === subTask.id ? { ...st, status: newStatus } : st))
  }

  const handleDeleteSubTask = async (subTaskId: string) => {
    await fetch(`/api/tasks/${subTaskId}`, { method: 'DELETE' })
    setSubTasks(subTasks.filter(st => st.id !== subTaskId))
  }

  // 附件
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)
    const res = await fetch(`/api/tasks/${task.id}/attachments`, { method: 'POST', body: formData })
    const newAtt = await res.json()
    setAttachments([newAtt, ...attachments])
    setUploading(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleDeleteAttachment = async (attachmentId: string) => {
    await fetch(`/api/tasks/${task.id}/attachments?attachmentId=${attachmentId}`, { method: 'DELETE' })
    setAttachments(attachments.filter(a => a.id !== attachmentId))
  }

  // 评论
  const handleAddComment = async () => {
    if (!newComment.trim() || !currentUserId) return
    const res = await fetch(`/api/tasks/${task.id}/comments`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: newComment, userId: currentUserId }),
    })
    const comment = await res.json()
    setComments([comment, ...comments])
    setNewComment('')
  }

  const handleDeleteComment = async (commentId: string) => {
    await fetch(`/api/tasks/${task.id}/comments?commentId=${commentId}`, { method: 'DELETE' })
    setComments(comments.filter(c => c.id !== commentId))
  }

  // 标签
  const handleAddTag = async (tagId: string) => {
    if (taskTags.find(t => t.id === tagId)) return
    const res = await fetch(`/api/tasks/${task.id}/tags`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tagId }),
    })
    const tag = await res.json()
    setTaskTags([...taskTags, tag])
    setShowTagPicker(false)
  }

  const handleRemoveTag = async (tagId: string) => {
    await fetch(`/api/tasks/${task.id}/tags?tagId=${tagId}`, { method: 'DELETE' })
    setTaskTags(taskTags.filter(t => t.id !== tagId))
  }

  const handleCreateTag = async () => {
    if (!newTagName.trim()) return
    const res = await fetch('/api/tags', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newTagName, color: newTagColor }),
    })
    const tag = await res.json()
    setAllTags([...allTags, tag])
    setNewTagName('')
    handleAddTag(tag.id)
  }

  const completedCount = subTasks.filter(st => st.status === 'completed').length
  const progress = subTasks.length > 0 ? Math.round((completedCount / subTasks.length) * 100) : 0
  const availableTags = allTags.filter(t => !taskTags.find(tt => tt.id === t.id))

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* 标题栏 */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <span className={`px-2 py-1 rounded text-xs ${statusMap[task.status].color}`}>{statusMap[task.status].label}</span>
            {overdue && <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs">已逾期</span>}
          </div>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded"><X size={20} /></button>
        </div>

        <div className="p-4 space-y-4">
          {/* 标题 */}
          {editing ? (
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full text-xl font-semibold px-2 py-1 border rounded" />
          ) : (
            <h2 className="text-xl font-semibold cursor-pointer hover:bg-gray-50 px-2 py-1 rounded" onClick={() => setEditing(true)}>{task.title}</h2>
          )}

          {/* 描述 */}
          {editing ? (
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} className="w-full px-2 py-1 border rounded" placeholder="添加描述..." />
          ) : (
            <p className="text-gray-600 cursor-pointer hover:bg-gray-50 px-2 py-1 rounded min-h-[60px]" onClick={() => setEditing(true)}>{task.description || '点击添加描述...'}</p>
          )}

          {editing && (
            <div className="flex gap-2">
              <button onClick={handleSave} className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm">保存</button>
              <button onClick={() => { setTitle(task.title); setDescription(task.description || ''); setEditing(false) }} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm">取消</button>
            </div>
          )}

          {/* 标签 */}
          <div className="pt-4 border-t">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Tag size={16} className="text-gray-400" />
                <span className="text-sm font-medium">标签</span>
              </div>
              <button onClick={() => setShowTagPicker(!showTagPicker)} className="text-sm text-blue-500 hover:text-blue-600">
                <Plus size={14} className="inline" /> 添加
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {taskTags.map(tag => (
                <span key={tag.id} className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs text-white" style={{ backgroundColor: tag.color }}>
                  {tag.name}
                  <button onClick={() => handleRemoveTag(tag.id)} className="hover:bg-white/20 rounded-full p-0.5"><X size={12} /></button>
                </span>
              ))}
              {taskTags.length === 0 && !showTagPicker && <span className="text-sm text-gray-400">暂无标签</span>}
            </div>
            {showTagPicker && (
              <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                <div className="flex flex-wrap gap-2 mb-2">
                  {availableTags.map(tag => (
                    <button key={tag.id} onClick={() => handleAddTag(tag.id)} className="px-2 py-1 rounded-full text-xs text-white hover:opacity-80" style={{ backgroundColor: tag.color }}>{tag.name}</button>
                  ))}
                </div>
                <div className="flex gap-2 items-center">
                  <input type="text" value={newTagName} onChange={e => setNewTagName(e.target.value)} placeholder="新标签..." className="flex-1 px-2 py-1 border rounded text-sm" />
                  <div className="flex gap-1">
                    {TAG_COLORS.map(c => (
                      <button key={c} onClick={() => setNewTagColor(c)} className={`w-5 h-5 rounded-full ${newTagColor === c ? 'ring-2 ring-offset-1 ring-gray-400' : ''}`} style={{ backgroundColor: c }} />
                    ))}
                  </div>
                  <button onClick={handleCreateTag} className="px-2 py-1 bg-blue-500 text-white rounded text-sm">创建</button>
                </div>
              </div>
            )}
          </div>

          {/* 详情信息 */}
          <div className="space-y-3 pt-4 border-t">
            <div className="flex items-center gap-3"><User size={16} className="text-gray-400" /><span className="text-sm text-gray-500 w-16">负责人</span><span className="text-sm">{task.assignee?.name || '未分配'}</span></div>
            <div className="flex items-center gap-3"><FolderOpen size={16} className="text-gray-400" /><span className="text-sm text-gray-500 w-16">所属分组</span><span className="text-sm">{task.group?.name || '未分组'}</span></div>
            <div className="flex items-center gap-3"><Calendar size={16} className="text-gray-400" /><span className="text-sm text-gray-500 w-16">截止日期</span><span className={`text-sm ${overdue ? 'text-red-500' : ''}`}>{task.dueDate ? formatDate(task.dueDate) : '未设置'}</span></div>
            <div className="flex items-center gap-3"><Flag size={16} className="text-gray-400" /><span className="text-sm text-gray-500 w-16">优先级</span><div className="flex items-center gap-2"><div className={`w-2 h-2 rounded-full ${priorityMap[task.priority].color}`} /><span className="text-sm">{priorityMap[task.priority].label}</span></div></div>
          </div>

          {/* 子任务 */}
          <div className="pt-4 border-t">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2"><CheckSquare size={16} className="text-gray-400" /><span className="text-sm font-medium">子任务 {subTasks.length > 0 && `(${completedCount}/${subTasks.length})`}</span></div>
              {!addingSubTask && <button onClick={() => setAddingSubTask(true)} className="flex items-center gap-1 text-sm text-blue-500"><Plus size={14} />添加</button>}
            </div>
            {subTasks.length > 0 && <div className="mb-3"><div className="h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-green-500 transition-all" style={{ width: `${progress}%` }} /></div><span className="text-xs text-gray-400">{progress}% 完成</span></div>}
            {addingSubTask && (
              <div className="flex gap-2 mb-3">
                <input type="text" value={newSubTaskTitle} onChange={e => setNewSubTaskTitle(e.target.value)} placeholder="子任务标题..." className="flex-1 px-3 py-2 border rounded-lg text-sm" autoFocus onKeyDown={e => { if (e.key === 'Enter') handleAddSubTask(); if (e.key === 'Escape') { setAddingSubTask(false); setNewSubTaskTitle('') } }} />
                <button onClick={handleAddSubTask} className="px-3 py-2 bg-blue-500 text-white rounded-lg text-sm">添加</button>
                <button onClick={() => { setAddingSubTask(false); setNewSubTaskTitle('') }} className="px-3 py-2 bg-gray-100 rounded-lg text-sm">取消</button>
              </div>
            )}
            <div className="space-y-2">
              {subTasks.map(sub => (
                <div key={sub.id} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg group">
                  <input type="checkbox" checked={sub.status === 'completed'} onChange={() => handleToggleSubTask(sub)} className="w-4 h-4 rounded" />
                  <span className={`flex-1 text-sm ${sub.status === 'completed' ? 'line-through text-gray-400' : ''}`}>{sub.title}</span>
                  <button onClick={() => handleDeleteSubTask(sub.id)} className="p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100"><Trash2 size={14} /></button>
                </div>
              ))}
              {subTasks.length === 0 && !addingSubTask && <p className="text-sm text-gray-400 text-center py-2">暂无子任务</p>}
            </div>
          </div>

          {/* 附件 */}
          <div className="pt-4 border-t">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2"><Paperclip size={16} className="text-gray-400" /><span className="text-sm font-medium">附件 ({attachments.length})</span></div>
              <label className="flex items-center gap-1 text-sm text-blue-500 cursor-pointer"><Upload size={14} />{uploading ? '上传中...' : '上传'}<input ref={fileInputRef} type="file" className="hidden" onChange={handleFileUpload} disabled={uploading} /></label>
            </div>
            <div className="space-y-2">
              {attachments.map(att => (
                <div key={att.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg group">
                  {getFileIcon(att.type)}
                  <div className="flex-1 min-w-0"><a href={att.url} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline truncate block">{att.name}</a><span className="text-xs text-gray-400">{formatFileSize(att.size)}</span></div>
                  <button onClick={() => handleDeleteAttachment(att.id)} className="p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100"><Trash2 size={14} /></button>
                </div>
              ))}
              {attachments.length === 0 && <p className="text-sm text-gray-400 text-center py-2">暂无附件</p>}
            </div>
          </div>

          {/* 评论 */}
          <div className="pt-4 border-t">
            <div className="flex items-center gap-2 mb-3"><MessageSquare size={16} className="text-gray-400" /><span className="text-sm font-medium">评论 ({comments.length})</span></div>
            <div className="flex gap-2 mb-3">
              <input type="text" value={newComment} onChange={e => setNewComment(e.target.value)} placeholder="写评论..." className="flex-1 px-3 py-2 border rounded-lg text-sm" onKeyDown={e => e.key === 'Enter' && handleAddComment()} />
              <button onClick={handleAddComment} className="p-2 bg-blue-500 text-white rounded-lg"><Send size={16} /></button>
            </div>
            <div className="space-y-3 max-h-48 overflow-y-auto">
              {comments.map(c => (
                <div key={c.id} className="flex gap-3 group">
                  <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-sm font-medium">{c.user.name.charAt(0)}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2"><span className="text-sm font-medium">{c.user.name}</span><span className="text-xs text-gray-400">{formatTime(c.createdAt)}</span></div>
                    <p className="text-sm text-gray-600">{c.content}</p>
                  </div>
                  {(c.user.id === currentUserId || isAdmin) && (
                    <button onClick={() => handleDeleteComment(c.id)} className="p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100"><Trash2 size={14} /></button>
                  )}
                </div>
              ))}
              {comments.length === 0 && <p className="text-sm text-gray-400 text-center py-2">暂无评论</p>}
            </div>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="p-4 border-t space-y-2">
          {task.status === 'pending' && <button onClick={() => handleStatusChange('in_progress')} className="w-full py-2 bg-blue-500 text-white rounded-lg font-medium">开始任务</button>}
          {task.status === 'in_progress' && <button onClick={() => handleStatusChange('review')} className="w-full py-2 bg-yellow-500 text-white rounded-lg font-medium">提交审核</button>}
          {task.status === 'review' && isAdmin && (
            <div className="flex gap-2">
              <button onClick={() => handleStatusChange('completed')} className="flex-1 py-2 bg-green-500 text-white rounded-lg font-medium">审核通过</button>
              <button onClick={() => handleStatusChange('in_progress')} className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium">退回</button>
            </div>
          )}
          {isAdmin && <button onClick={() => { if (confirm('确定删除此任务？')) { onDelete(task.id); onClose() } }} className="w-full py-2 text-red-500 hover:bg-red-50 rounded-lg font-medium">删除任务</button>}
        </div>
      </div>
    </div>
  )
}

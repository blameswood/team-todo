// 数据导出 API
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // 并行获取所有数据
    const [users, groups, tasks, tags] = await Promise.all([
      prisma.user.findMany({
        select: { id: true, name: true, email: true, role: true, createdAt: true },
      }),
      prisma.group.findMany({
        include: {
          manager: { select: { id: true, name: true } },
          members: { include: { user: { select: { id: true, name: true } } } },
        },
      }),
      prisma.task.findMany({
        include: {
          assignee: { select: { id: true, name: true } },
          creator: { select: { id: true, name: true } },
          group: { select: { id: true, name: true } },
          attachments: true,
          comments: { include: { user: { select: { id: true, name: true } } } },
          tags: { include: { tag: true } },
        },
      }),
      prisma.tag.findMany(),
    ])

    const exportData = {
      exportedAt: new Date().toISOString(),
      version: '1.0.0',
      data: {
        users,
        groups,
        tasks,
        tags,
      },
      summary: {
        totalUsers: users.length,
        totalGroups: groups.length,
        totalTasks: tasks.length,
        totalTags: tags.length,
        tasksByStatus: {
          pending: tasks.filter(t => t.status === 'pending').length,
          in_progress: tasks.filter(t => t.status === 'in_progress').length,
          review: tasks.filter(t => t.status === 'review').length,
          completed: tasks.filter(t => t.status === 'completed').length,
        },
      },
    }

    return NextResponse.json(exportData)
  } catch (error) {
    console.error('导出数据失败:', error)
    return NextResponse.json({ error: '导出数据失败' }, { status: 500 })
  }
}

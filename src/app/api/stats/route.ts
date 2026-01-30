// 统计 API
import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const groupId = searchParams.get('groupId')

    const where: Record<string, unknown> = {}
    if (groupId) where.groupId = groupId

    // 各状态任务数
    const [pending, inProgress, review, completed] = await Promise.all([
      prisma.task.count({ where: { ...where, status: 'pending', parentId: null } }),
      prisma.task.count({ where: { ...where, status: 'in_progress', parentId: null } }),
      prisma.task.count({ where: { ...where, status: 'review', parentId: null } }),
      prisma.task.count({ where: { ...where, status: 'completed', parentId: null } }),
    ])

    const total = pending + inProgress + review + completed

    // 逾期任务数（截止日期在今天之前，不包含今天）
    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)

    const overdue = await prisma.task.count({
      where: {
        ...where,
        parentId: null,
        status: { not: 'completed' },
        dueDate: { lt: todayStart },
      },
    })

    // 今日待办
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const todayTasks = await prisma.task.count({
      where: {
        ...where,
        parentId: null,
        status: { not: 'completed' },
        dueDate: { gte: today, lt: tomorrow },
      },
    })

    // 成员完成率排行
    const memberStats = await prisma.user.findMany({
      where: { role: 'member' },
      select: {
        id: true,
        name: true,
        avatar: true,
        assignedTasks: {
          where: { parentId: null },
          select: { status: true },
        },
      },
    })

    const memberRanking = memberStats
      .map((user) => {
        const totalTasks = user.assignedTasks.length
        const completedTasks = user.assignedTasks.filter((t) => t.status === 'completed').length
        const rate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
        return {
          id: user.id,
          name: user.name,
          avatar: user.avatar,
          total: totalTasks,
          completed: completedTasks,
          rate,
        }
      })
      .filter((m) => m.total > 0)
      .sort((a, b) => b.rate - a.rate)
      .slice(0, 5)

    return NextResponse.json({
      statusCount: { pending, inProgress, review, completed, total },
      overdue,
      todayTasks,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      memberRanking,
    })
  } catch (error) {
    console.error('获取统计数据失败:', error)
    return NextResponse.json({ error: '获取统计数据失败' }, { status: 500 })
  }
}

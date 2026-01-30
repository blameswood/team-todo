// 任务 API
import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

// 获取任务列表
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const groupId = searchParams.get('groupId')
    const status = searchParams.get('status')
    const assigneeId = searchParams.get('assigneeId')

    const where: Record<string, unknown> = {
      parentId: null, // 只获取主任务，不获取子任务
    }

    if (groupId) where.groupId = groupId
    if (status) where.status = status
    if (assigneeId) where.assigneeId = assigneeId

    const tasks = await prisma.task.findMany({
      where,
      include: {
        assignee: { select: { id: true, name: true, avatar: true } },
        group: { select: { id: true, name: true } },
        subTasks: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(tasks)
  } catch (error) {
    console.error('获取任务失败:', error)
    return NextResponse.json({ error: '获取任务失败' }, { status: 500 })
  }
}

// 创建任务
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, description, priority, dueDate, assigneeId, groupId, creatorId, parentId } = body

    if (!title || !creatorId) {
      return NextResponse.json({ error: '标题和创建者不能为空' }, { status: 400 })
    }

    const task = await prisma.task.create({
      data: {
        title,
        description,
        priority: priority || 'medium',
        dueDate: dueDate ? new Date(dueDate) : null,
        assigneeId,
        groupId,
        creatorId,
        parentId,
      },
      include: {
        assignee: { select: { id: true, name: true, avatar: true } },
        group: { select: { id: true, name: true } },
        subTasks: true,
      },
    })

    return NextResponse.json(task)
  } catch (error) {
    console.error('创建任务失败:', error)
    return NextResponse.json({ error: '创建任务失败' }, { status: 500 })
  }
}

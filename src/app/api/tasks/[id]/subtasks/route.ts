// 子任务 API
import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

interface RouteParams {
  params: Promise<{ id: string }>
}

// 获取任务的子任务列表
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const subTasks = await prisma.task.findMany({
      where: { parentId: id },
      include: {
        assignee: { select: { id: true, name: true, avatar: true } },
      },
      orderBy: { createdAt: 'asc' },
    })
    return NextResponse.json(subTasks)
  } catch (error) {
    console.error('获取子任务失败:', error)
    return NextResponse.json({ error: '获取子任务失败' }, { status: 500 })
  }
}

// 创建子任务
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const body = await request.json()
    const { title, creatorId } = body

    // 获取父任务信息
    const parentTask = await prisma.task.findUnique({
      where: { id },
      select: { groupId: true, assigneeId: true },
    })

    if (!parentTask) {
      return NextResponse.json({ error: '父任务不存在' }, { status: 404 })
    }

    const subTask = await prisma.task.create({
      data: {
        title,
        parentId: id,
        creatorId,
        groupId: parentTask.groupId,
        assigneeId: parentTask.assigneeId,
        status: 'pending',
        priority: 'medium',
      },
      include: {
        assignee: { select: { id: true, name: true, avatar: true } },
      },
    })

    return NextResponse.json(subTask)
  } catch (error) {
    console.error('创建子任务失败:', error)
    return NextResponse.json({ error: '创建子任务失败' }, { status: 500 })
  }
}

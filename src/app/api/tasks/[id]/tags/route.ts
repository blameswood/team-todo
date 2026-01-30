// 任务标签 API
import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

interface RouteParams {
  params: Promise<{ id: string }>
}

// 获取任务的标签
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const taskTags = await prisma.taskTag.findMany({
      where: { taskId: id },
      include: { tag: true },
    })
    return NextResponse.json(taskTags.map((tt) => tt.tag))
  } catch (error) {
    console.error('获取任务标签失败:', error)
    return NextResponse.json({ error: '获取任务标签失败' }, { status: 500 })
  }
}

// 添加标签到任务
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const { tagId } = await request.json()

    const taskTag = await prisma.taskTag.create({
      data: { taskId: id, tagId },
      include: { tag: true },
    })

    return NextResponse.json(taskTag.tag)
  } catch (error) {
    console.error('添加标签失败:', error)
    return NextResponse.json({ error: '添加标签失败' }, { status: 500 })
  }
}

// 从任务移除标签
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const tagId = searchParams.get('tagId')

    if (!tagId) {
      return NextResponse.json({ error: '缺少标签ID' }, { status: 400 })
    }

    await prisma.taskTag.deleteMany({
      where: { taskId: id, tagId },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('移除标签失败:', error)
    return NextResponse.json({ error: '移除标签失败' }, { status: 500 })
  }
}

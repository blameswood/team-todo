// 分组 API
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

// 获取分组列表
export async function GET() {
  try {
    const groups = await prisma.group.findMany({
      include: {
        manager: { select: { id: true, name: true } },
        _count: { select: { members: true, tasks: true } },
      },
      orderBy: { name: 'asc' },
    })
    return NextResponse.json(groups)
  } catch (error) {
    console.error('获取分组失败:', error)
    return NextResponse.json({ error: '获取分组失败' }, { status: 500 })
  }
}

// 创建分组
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, type, managerId } = body

    const group = await prisma.group.create({
      data: { name, type: type || 'project', managerId },
    })

    return NextResponse.json(group)
  } catch (error) {
    console.error('创建分组失败:', error)
    return NextResponse.json({ error: '创建分组失败' }, { status: 500 })
  }
}

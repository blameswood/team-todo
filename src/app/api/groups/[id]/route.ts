// 单个分组 API
import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

interface RouteParams {
  params: Promise<{ id: string }>
}

// 更新分组
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const { name, type, managerId } = await request.json()

    const group = await prisma.group.update({
      where: { id },
      data: { name, type, managerId },
    })

    return NextResponse.json(group)
  } catch (error) {
    console.error('更新分组失败:', error)
    return NextResponse.json({ error: '更新分组失败' }, { status: 500 })
  }
}

// 删除分组
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    await prisma.group.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('删除分组失败:', error)
    return NextResponse.json({ error: '删除分组失败' }, { status: 500 })
  }
}

// 标签 API
import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

// 获取所有标签
export async function GET() {
  try {
    const tags = await prisma.tag.findMany({
      orderBy: { name: 'asc' },
    })
    return NextResponse.json(tags)
  } catch (error) {
    console.error('获取标签失败:', error)
    return NextResponse.json({ error: '获取标签失败' }, { status: 500 })
  }
}

// 创建标签
export async function POST(request: NextRequest) {
  try {
    const { name, color } = await request.json()

    if (!name?.trim()) {
      return NextResponse.json({ error: '标签名不能为空' }, { status: 400 })
    }

    const tag = await prisma.tag.create({
      data: { name, color: color || '#3B82F6' },
    })

    return NextResponse.json(tag)
  } catch (error) {
    console.error('创建标签失败:', error)
    return NextResponse.json({ error: '创建标签失败' }, { status: 500 })
  }
}

// 删除标签
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const tagId = searchParams.get('id')

    if (!tagId) {
      return NextResponse.json({ error: '缺少标签ID' }, { status: 400 })
    }

    await prisma.tag.delete({ where: { id: tagId } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('删除标签失败:', error)
    return NextResponse.json({ error: '删除标签失败' }, { status: 500 })
  }
}

// 用户 API
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

// 获取用户列表
export async function GET() {
  try {
    const users = await prisma.user.findMany({
      orderBy: { name: 'asc' },
    })
    return NextResponse.json(users)
  } catch (error) {
    console.error('获取用户失败:', error)
    return NextResponse.json({ error: '获取用户失败' }, { status: 500 })
  }
}

// 创建用户（开发用）
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, email, role, avatar } = body

    const user = await prisma.user.create({
      data: { name, email, role: role || 'member', avatar },
    })

    return NextResponse.json(user)
  } catch (error) {
    console.error('创建用户失败:', error)
    return NextResponse.json({ error: '创建用户失败' }, { status: 500 })
  }
}

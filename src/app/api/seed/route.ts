// 初始化种子数据 API
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function POST() {
  try {
    // 检查是否已有数据
    const existingUsers = await prisma.user.count()
    if (existingUsers > 0) {
      return NextResponse.json({ message: '数据已存在，跳过初始化' })
    }

    // 创建用户
    const superAdmin = await prisma.user.create({
      data: { name: '张总', email: 'zhangzong@example.com', role: 'super_admin' },
    })
    const admin1 = await prisma.user.create({
      data: { name: '李经理', email: 'lijingli@example.com', role: 'admin' },
    })
    const admin2 = await prisma.user.create({
      data: { name: '王经理', email: 'wangjingli@example.com', role: 'admin' },
    })
    const member1 = await prisma.user.create({
      data: { name: '小陈', email: 'xiaochen@example.com', role: 'member' },
    })
    const member2 = await prisma.user.create({
      data: { name: '小刘', email: 'xiaoliu@example.com', role: 'member' },
    })
    const member3 = await prisma.user.create({
      data: { name: '小赵', email: 'xiaozhao@example.com', role: 'member' },
    })

    // 创建分组
    const devGroup = await prisma.group.create({
      data: { name: '开发组', type: 'function', managerId: admin1.id },
    })
    const designGroup = await prisma.group.create({
      data: { name: '设计组', type: 'function', managerId: admin2.id },
    })
    const projectA = await prisma.group.create({
      data: { name: 'A项目', type: 'project', managerId: admin1.id },
    })

    // 创建任务
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    const nextWeek = new Date(today)
    nextWeek.setDate(nextWeek.getDate() + 7)
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    await prisma.task.createMany({
      data: [
        {
          title: '完成登录页面开发',
          description: '实现企业微信OAuth登录功能',
          status: 'completed',
          priority: 'high',
          dueDate: yesterday,
          creatorId: admin1.id,
          assigneeId: member1.id,
          groupId: devGroup.id,
        },
        {
          title: '设计首页UI',
          description: '根据产品需求设计仪表盘首页',
          status: 'review',
          priority: 'high',
          dueDate: today,
          creatorId: admin2.id,
          assigneeId: member2.id,
          groupId: designGroup.id,
        },
        {
          title: '实现任务看板功能',
          description: '支持拖拽改变任务状态',
          status: 'in_progress',
          priority: 'medium',
          dueDate: tomorrow,
          creatorId: admin1.id,
          assigneeId: member1.id,
          groupId: devGroup.id,
        },
        {
          title: '编写API文档',
          description: '整理所有接口文档',
          status: 'pending',
          priority: 'low',
          dueDate: nextWeek,
          creatorId: admin1.id,
          assigneeId: member3.id,
          groupId: projectA.id,
        },
        {
          title: '修复统计页面Bug',
          description: '完成率计算错误',
          status: 'pending',
          priority: 'high',
          dueDate: yesterday, // 逾期
          creatorId: admin1.id,
          assigneeId: member1.id,
          groupId: devGroup.id,
        },
        {
          title: '优化移动端适配',
          description: '确保在iPhone上显示正常',
          status: 'in_progress',
          priority: 'medium',
          dueDate: nextWeek,
          creatorId: admin2.id,
          assigneeId: member2.id,
          groupId: designGroup.id,
        },
      ],
    })

    return NextResponse.json({ message: '种子数据创建成功' })
  } catch (error) {
    console.error('创建种子数据失败:', error)
    return NextResponse.json({ error: '创建种子数据失败' }, { status: 500 })
  }
}

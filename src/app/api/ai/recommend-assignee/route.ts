/**
 * AI 智能任务分配推荐接口
 * POST /api/ai/recommend-assignee
 */
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { callAI, buildRecommendAssigneePrompt, isAIEnabled } from '@/lib/ai'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, description, groupId } = body

    if (!title) {
      return NextResponse.json({ error: '任务标题不能为空' }, { status: 400 })
    }

    // 获取所有可分配的成员及其任务统计
    const users = await prisma.user.findMany({
      where: {
        role: { in: ['member', 'admin'] },
        // 如果指定了分组，优先该分组成员
        ...(groupId ? {
          groups: { some: { groupId } }
        } : {}),
      },
      include: {
        assignedTasks: {
          select: {
            id: true,
            status: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    })

    // 计算每个成员的统计数据
    const userStats = users.map(user => {
      const completedTasks = user.assignedTasks.filter(t => t.status === 'completed')
      const pendingTasks = user.assignedTasks.filter(t => t.status !== 'completed')

      // 计算平均完成天数
      let avgCompletionDays = 3 // 默认值
      if (completedTasks.length > 0) {
        const totalDays = completedTasks.reduce((sum, task) => {
          const days = Math.ceil(
            (task.updatedAt.getTime() - task.createdAt.getTime()) / (1000 * 60 * 60 * 24)
          )
          return sum + Math.max(days, 1)
        }, 0)
        avgCompletionDays = Math.round(totalDays / completedTasks.length)
      }

      return {
        id: user.id,
        name: user.name,
        completedTasks: completedTasks.length,
        pendingTasks: pendingTasks.length,
        avgCompletionDays,
        // 计算推荐分数：完成率高、待处理少、响应快的优先
        score: (completedTasks.length * 10) - (pendingTasks.length * 5) - avgCompletionDays,
      }
    })

    // 按分数排序
    userStats.sort((a, b) => b.score - a.score)

    // 调用 AI 或使用智能规则
    let recommendation: {
      recommendedUserId: string
      recommendedUserName: string
      reason: string
      confidence: number
    } | null = null

    if (isAIEnabled()) {
      // 使用真实 AI
      const prompt = buildRecommendAssigneePrompt(title, description || '', groupId, userStats)
      const aiResponse = await callAI(prompt)
      try {
        recommendation = JSON.parse(aiResponse)
      } catch {
        // AI 返回格式异常，使用规则推荐
        recommendation = null
      }
    }

    // 如果没有 AI 推荐或 AI 失败，使用规则推荐
    if (!recommendation || !recommendation.recommendedUserId) {
      const topUser = userStats[0]
      if (topUser) {
        recommendation = {
          recommendedUserId: topUser.id,
          recommendedUserName: topUser.name,
          reason: `${topUser.name} 历史完成 ${topUser.completedTasks} 个任务，当前待处理 ${topUser.pendingTasks} 个，平均完成时间 ${topUser.avgCompletionDays} 天，综合表现最佳。`,
          confidence: 0.8,
        }
      } else {
        return NextResponse.json({
          error: '没有可分配的成员',
          candidates: []
        }, { status: 404 })
      }
    } else if (recommendation) {
      // 补充用户名
      const user = users.find(u => u.id === recommendation!.recommendedUserId)
      recommendation.recommendedUserName = user?.name || '未知'
    }

    // 返回推荐结果和候选列表
    return NextResponse.json({
      recommendation,
      candidates: userStats.slice(0, 5).map(u => ({
        id: u.id,
        name: u.name,
        completedTasks: u.completedTasks,
        pendingTasks: u.pendingTasks,
        avgCompletionDays: u.avgCompletionDays,
      })),
      aiEnabled: isAIEnabled(),
    })
  } catch (error) {
    console.error('[AI] 推荐负责人失败:', error)
    return NextResponse.json({ error: '推荐失败' }, { status: 500 })
  }
}

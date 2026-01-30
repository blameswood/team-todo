/**
 * AI 智能估时接口
 * POST /api/ai/estimate-time
 */
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { callAI, buildEstimateTimePrompt, isAIEnabled } from '@/lib/ai'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, description, priority } = body

    if (!title) {
      return NextResponse.json({ error: '任务标题不能为空' }, { status: 400 })
    }

    // 获取历史已完成任务的平均完成时间
    const completedTasks = await prisma.task.findMany({
      where: {
        status: 'completed',
        parentId: null, // 只统计主任务
      },
      select: {
        id: true,
        title: true,
        priority: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    // 计算历史平均完成天数
    let avgDays = 3 // 默认值
    if (completedTasks.length > 0) {
      const totalDays = completedTasks.reduce((sum, task) => {
        const days = Math.ceil(
          (task.updatedAt.getTime() - task.createdAt.getTime()) / (1000 * 60 * 60 * 24)
        )
        return sum + Math.max(days, 1)
      }, 0)
      avgDays = Math.round(totalDays / completedTasks.length)
    }

    // 根据优先级调整估时
    const priorityMultiplier: Record<string, number> = {
      high: 0.8, // 高优先级通常更紧急，给更短时间
      medium: 1.0,
      low: 1.2, // 低优先级可以稍长
    }
    const multiplier = priorityMultiplier[priority || 'medium'] || 1.0

    let estimation

    if (isAIEnabled()) {
      // 使用真实 AI
      const prompt = buildEstimateTimePrompt(title, description || '', {
        avgDays,
        similarTasks: completedTasks.length,
      })
      const aiResponse = await callAI(prompt)
      try {
        estimation = JSON.parse(aiResponse)
      } catch {
        estimation = null
      }
    }

    // 如果没有 AI 估时或 AI 失败，使用规则估时
    if (!estimation) {
      const estimatedDays = Math.max(1, Math.round(avgDays * multiplier))

      // 根据任务描述长度调整
      const descLength = (description || '').length
      let adjustedDays = estimatedDays
      if (descLength > 200) adjustedDays += 1 // 描述长的任务通常更复杂
      if (descLength > 500) adjustedDays += 1

      estimation = {
        estimatedDays: adjustedDays,
        reason: `基于 ${completedTasks.length} 个历史任务分析，平均完成时间 ${avgDays} 天，结合任务优先级和复杂度，预估需要 ${adjustedDays} 个工作日。`,
        confidence: completedTasks.length > 10 ? 0.85 : completedTasks.length > 5 ? 0.7 : 0.6,
      }
    }

    // 计算建议的截止日期
    const suggestedDueDate = new Date()
    suggestedDueDate.setDate(suggestedDueDate.getDate() + estimation.estimatedDays)
    // 跳过周末
    while (suggestedDueDate.getDay() === 0 || suggestedDueDate.getDay() === 6) {
      suggestedDueDate.setDate(suggestedDueDate.getDate() + 1)
    }

    return NextResponse.json({
      estimation,
      suggestedDueDate: suggestedDueDate.toISOString().split('T')[0],
      historicalData: {
        avgDays,
        taskCount: completedTasks.length,
      },
      aiEnabled: isAIEnabled(),
    })
  } catch (error) {
    console.error('[AI] 智能估时失败:', error)
    return NextResponse.json({ error: '估时失败' }, { status: 500 })
  }
}

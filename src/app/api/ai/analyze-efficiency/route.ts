/**
 * AI 效率分析报告接口
 * GET /api/ai/analyze-efficiency
 */
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { callAI, buildEfficiencyAnalysisPrompt, isAIEnabled } from '@/lib/ai'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') || 'week' // week | month

    // 计算时间范围
    const now = new Date()
    const startDate = new Date()
    if (period === 'month') {
      startDate.setDate(startDate.getDate() - 30)
    } else {
      startDate.setDate(startDate.getDate() - 7)
    }

    // 获取时间范围内的任务
    const tasks = await prisma.task.findMany({
      where: {
        parentId: null, // 只统计主任务
        createdAt: { gte: startDate },
      },
      include: {
        assignee: { select: { id: true, name: true } },
      },
    })

    // 统计各状态任务数
    const totalTasks = tasks.length
    const completedTasks = tasks.filter(t => t.status === 'completed').length
    const pendingTasks = tasks.filter(t => t.status === 'pending').length
    const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length
    const reviewTasks = tasks.filter(t => t.status === 'review').length

    // 统计逾期任务
    const overdueTasks = tasks.filter(t => {
      if (t.status === 'completed') return false
      if (!t.dueDate) return false
      return new Date(t.dueDate) < now
    }).length

    // 计算完成率
    const completionRate = totalTasks > 0 ? completedTasks / totalTasks : 0

    // 计算平均完成天数
    const completed = tasks.filter(t => t.status === 'completed')
    let avgCompletionDays = 0
    if (completed.length > 0) {
      const totalDays = completed.reduce((sum, task) => {
        const days = Math.ceil(
          (task.updatedAt.getTime() - task.createdAt.getTime()) / (1000 * 60 * 60 * 24)
        )
        return sum + Math.max(days, 1)
      }, 0)
      avgCompletionDays = Math.round((totalDays / completed.length) * 10) / 10
    }

    // 统计成员表现
    const memberStats = new Map<string, { name: string; completed: number; total: number }>()
    tasks.forEach(task => {
      if (task.assignee) {
        const key = task.assignee.id
        if (!memberStats.has(key)) {
          memberStats.set(key, { name: task.assignee.name, completed: 0, total: 0 })
        }
        const stats = memberStats.get(key)!
        stats.total++
        if (task.status === 'completed') stats.completed++
      }
    })

    // 排序获取 Top 表现者
    const topPerformers = Array.from(memberStats.values())
      .map(s => ({
        name: s.name,
        completedCount: s.completed,
        rate: s.total > 0 ? s.completed / s.total : 0,
      }))
      .sort((a, b) => b.rate - a.rate || b.completedCount - a.completedCount)
      .slice(0, 5)

    // 构建统计数据
    const stats = {
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
      reviewTasks,
      overdueTasks,
      completionRate,
      avgCompletionDays,
      topPerformers,
    }

    let analysis

    if (isAIEnabled()) {
      // 使用真实 AI 生成分析
      const prompt = buildEfficiencyAnalysisPrompt(stats)
      const aiResponse = await callAI(prompt)
      try {
        analysis = JSON.parse(aiResponse)
      } catch {
        analysis = null
      }
    }

    // 如果没有 AI 分析或 AI 失败，使用规则生成
    if (!analysis) {
      analysis = generateDefaultAnalysis(stats)
    }

    return NextResponse.json({
      period,
      stats,
      analysis,
      aiEnabled: isAIEnabled(),
      generatedAt: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[AI] 效率分析失败:', error)
    return NextResponse.json({ error: '分析失败' }, { status: 500 })
  }
}

/**
 * 根据统计数据生成默认分析
 */
function generateDefaultAnalysis(stats: {
  totalTasks: number
  completedTasks: number
  pendingTasks: number
  inProgressTasks: number
  reviewTasks: number
  overdueTasks: number
  completionRate: number
  avgCompletionDays: number
  topPerformers: Array<{ name: string; completedCount: number; rate: number }>
}) {
  const highlights: string[] = []
  const concerns: string[] = []
  const suggestions: string[] = []

  // 分析完成率
  if (stats.completionRate >= 0.8) {
    highlights.push(`任务完成率达到 ${(stats.completionRate * 100).toFixed(0)}%，团队执行力优秀`)
  } else if (stats.completionRate >= 0.6) {
    highlights.push(`任务完成率 ${(stats.completionRate * 100).toFixed(0)}%，整体进展良好`)
  } else if (stats.completionRate > 0) {
    concerns.push(`任务完成率仅 ${(stats.completionRate * 100).toFixed(0)}%，需要关注`)
    suggestions.push('建议检查任务分配是否合理，必要时重新评估优先级')
  }

  // 分析逾期情况
  if (stats.overdueTasks === 0) {
    highlights.push('没有逾期任务，时间管理良好')
  } else if (stats.overdueTasks <= 2) {
    concerns.push(`有 ${stats.overdueTasks} 个任务已逾期`)
    suggestions.push('建议优先处理逾期任务，避免影响项目进度')
  } else {
    concerns.push(`${stats.overdueTasks} 个任务已逾期，情况较为严重`)
    suggestions.push('建议立即召开会议，重新评估任务截止日期和资源分配')
  }

  // 分析进行中任务
  if (stats.inProgressTasks > stats.totalTasks * 0.5) {
    concerns.push('进行中任务占比过高，可能存在任务堆积')
    suggestions.push('建议控制并行任务数量，集中精力完成当前任务')
  }

  // 分析待审核任务
  if (stats.reviewTasks > 3) {
    concerns.push(`${stats.reviewTasks} 个任务等待审核`)
    suggestions.push('建议加快审核速度，避免阻塞后续流程')
  }

  // 分析优秀成员
  if (stats.topPerformers.length > 0) {
    const top = stats.topPerformers[0]
    if (top.completedCount > 0) {
      highlights.push(`${top.name} 表现突出，完成 ${top.completedCount} 个任务`)
    }
  }

  // 通用建议
  if (suggestions.length === 0) {
    suggestions.push('继续保持当前工作节奏')
    suggestions.push('定期复盘，持续优化工作流程')
  }

  // 生成总结
  let summary = ''
  if (stats.totalTasks === 0) {
    summary = '该时间段内暂无任务数据'
  } else if (stats.completionRate >= 0.7 && stats.overdueTasks === 0) {
    summary = '团队整体效率优秀，任务执行顺利，请继续保持！'
  } else if (stats.completionRate >= 0.5) {
    summary = `团队效率良好，完成率 ${(stats.completionRate * 100).toFixed(0)}%，仍有提升空间。`
  } else {
    summary = '团队效率有待提升，建议关注任务分配和时间管理。'
  }

  return {
    summary,
    highlights: highlights.length > 0 ? highlights : ['数据收集中，暂无明显亮点'],
    concerns: concerns.length > 0 ? concerns : ['暂无明显问题'],
    suggestions,
  }
}

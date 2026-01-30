/**
 * AI 任务智能拆解接口
 * POST /api/ai/split-task
 */
import { NextRequest, NextResponse } from 'next/server'
import { callAI, buildSplitTaskPrompt, isAIEnabled } from '@/lib/ai'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, description } = body

    if (!title) {
      return NextResponse.json({ error: '任务标题不能为空' }, { status: 400 })
    }

    let subtasks: Array<{ title: string; priority: string }>

    if (isAIEnabled()) {
      // 使用真实 AI
      const prompt = buildSplitTaskPrompt(title, description || '')
      const aiResponse = await callAI(prompt)
      try {
        const parsed = JSON.parse(aiResponse)
        subtasks = parsed.subtasks || []
      } catch {
        // AI 返回格式异常，使用规则生成
        subtasks = generateDefaultSubtasks(title, description)
      }
    } else {
      // 模拟模式：根据任务标题智能生成子任务
      subtasks = generateDefaultSubtasks(title, description)
    }

    return NextResponse.json({
      subtasks,
      aiEnabled: isAIEnabled(),
    })
  } catch (error) {
    console.error('[AI] 任务拆解失败:', error)
    return NextResponse.json({ error: '拆解失败' }, { status: 500 })
  }
}

/**
 * 根据任务标题生成默认子任务模板
 */
function generateDefaultSubtasks(title: string, description?: string): Array<{ title: string; priority: string }> {
  const lowerTitle = (title + ' ' + (description || '')).toLowerCase()

  // 开发类任务
  if (lowerTitle.includes('开发') || lowerTitle.includes('实现') || lowerTitle.includes('功能')) {
    return [
      { title: '需求分析与方案设计', priority: 'high' },
      { title: '核心功能开发', priority: 'high' },
      { title: '接口联调', priority: 'medium' },
      { title: '单元测试编写', priority: 'medium' },
      { title: '代码审查与优化', priority: 'low' },
    ]
  }

  // 设计类任务
  if (lowerTitle.includes('设计') || lowerTitle.includes('UI') || lowerTitle.includes('界面')) {
    return [
      { title: '需求理解与竞品分析', priority: 'high' },
      { title: '原型设计', priority: 'high' },
      { title: '视觉设计', priority: 'high' },
      { title: '设计评审', priority: 'medium' },
      { title: '设计稿交付与标注', priority: 'medium' },
    ]
  }

  // 文档类任务
  if (lowerTitle.includes('文档') || lowerTitle.includes('文案') || lowerTitle.includes('撰写')) {
    return [
      { title: '资料收集与整理', priority: 'high' },
      { title: '大纲编写', priority: 'medium' },
      { title: '内容撰写', priority: 'high' },
      { title: '校对与修改', priority: 'medium' },
    ]
  }

  // 测试类任务
  if (lowerTitle.includes('测试') || lowerTitle.includes('验收') || lowerTitle.includes('QA')) {
    return [
      { title: '测试用例设计', priority: 'high' },
      { title: '功能测试执行', priority: 'high' },
      { title: '问题记录与跟踪', priority: 'medium' },
      { title: '回归测试', priority: 'medium' },
      { title: '测试报告编写', priority: 'low' },
    ]
  }

  // 通用任务模板
  return [
    { title: '任务分析与规划', priority: 'high' },
    { title: '准备工作', priority: 'medium' },
    { title: '主体工作执行', priority: 'high' },
    { title: '检查与完善', priority: 'medium' },
    { title: '总结与交付', priority: 'low' },
  ]
}

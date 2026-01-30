/**
 * AI 服务封装
 * 支持 OpenAI 和模拟模式（无 API Key 时使用模拟数据）
 */

// AI 配置
const AI_CONFIG = {
  apiKey: process.env.OPENAI_API_KEY || '',
  baseUrl: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
  model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
}

// 是否启用真实 AI（有 API Key 时启用）
export const isAIEnabled = () => !!AI_CONFIG.apiKey

/**
 * 调用 AI 接口
 */
export async function callAI(prompt: string, systemPrompt?: string): Promise<string> {
  // 无 API Key 时使用模拟模式
  if (!isAIEnabled()) {
    console.log('[AI] 模拟模式 - 无 OPENAI_API_KEY')
    return simulateAIResponse(prompt)
  }

  try {
    const response = await fetch(`${AI_CONFIG.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AI_CONFIG.apiKey}`,
      },
      body: JSON.stringify({
        model: AI_CONFIG.model,
        messages: [
          ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
          { role: 'user', content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 1000,
      }),
    })

    if (!response.ok) {
      throw new Error(`AI API 请求失败: ${response.status}`)
    }

    const data = await response.json()
    return data.choices[0]?.message?.content || ''
  } catch (error) {
    console.error('[AI] 调用失败:', error)
    // 失败时回退到模拟模式
    return simulateAIResponse(prompt)
  }
}

/**
 * 模拟 AI 响应（用于演示和测试）
 */
function simulateAIResponse(prompt: string): string {
  // 根据 prompt 内容返回模拟数据
  if (prompt.includes('推荐负责人') || prompt.includes('recommend assignee')) {
    return JSON.stringify({
      recommendedUserId: null, // 需要由调用方填充
      reason: '根据历史数据分析，该成员在类似任务上有较高的完成率和较快的响应速度。',
      confidence: 0.85,
    })
  }

  if (prompt.includes('拆解') || prompt.includes('split task')) {
    return JSON.stringify({
      subtasks: [
        { title: '需求分析与确认', priority: 'high' },
        { title: '技术方案设计', priority: 'medium' },
        { title: '核心功能开发', priority: 'high' },
        { title: '测试与验收', priority: 'medium' },
      ],
    })
  }

  if (prompt.includes('估时') || prompt.includes('estimate time')) {
    return JSON.stringify({
      estimatedDays: 3,
      reason: '基于历史同类任务平均耗时分析，考虑到任务复杂度，预估需要 3 个工作日完成。',
      confidence: 0.75,
    })
  }

  if (prompt.includes('效率分析') || prompt.includes('efficiency analysis')) {
    return JSON.stringify({
      summary: '团队整体效率良好，本周完成率达到 78%。',
      highlights: [
        '任务完成率较上周提升 5%',
        '平均任务处理时间缩短 0.5 天',
      ],
      concerns: [
        '有 3 个任务已逾期未完成',
        '部分成员任务分配不均衡',
      ],
      suggestions: [
        '建议优先处理逾期任务，避免影响项目进度',
        '可考虑重新分配任务，平衡团队工作负载',
        '对高优先级任务增加跟进频率',
      ],
    })
  }

  return '这是一个模拟的 AI 响应'
}

/**
 * 构建推荐负责人的 prompt
 */
export function buildRecommendAssigneePrompt(
  taskTitle: string,
  taskDescription: string,
  groupId: string | null,
  users: Array<{
    id: string
    name: string
    completedTasks: number
    pendingTasks: number
    avgCompletionDays: number
  }>
): string {
  return `
作为任务分配助手，请根据以下信息推荐最合适的任务负责人。

任务信息：
- 标题：${taskTitle}
- 描述：${taskDescription || '无描述'}
- 分组ID：${groupId || '未指定'}

团队成员数据：
${users.map(u => `- ${u.name}(ID:${u.id}): 已完成${u.completedTasks}个任务, 待处理${u.pendingTasks}个, 平均完成天数${u.avgCompletionDays}`).join('\n')}

请返回 JSON 格式：
{
  "recommendedUserId": "推荐的用户ID",
  "reason": "推荐理由（50字以内）",
  "confidence": 0.0-1.0的置信度
}
`.trim()
}

/**
 * 构建任务拆解的 prompt
 */
export function buildSplitTaskPrompt(
  taskTitle: string,
  taskDescription: string
): string {
  return `
作为项目管理助手，请将以下任务拆解为可执行的子任务。

任务信息：
- 标题：${taskTitle}
- 描述：${taskDescription || '无描述'}

要求：
1. 拆解为 3-6 个子任务
2. 每个子任务应该是具体可执行的
3. 子任务按执行顺序排列

请返回 JSON 格式：
{
  "subtasks": [
    { "title": "子任务标题", "priority": "high|medium|low" }
  ]
}
`.trim()
}

/**
 * 构建智能估时的 prompt
 */
export function buildEstimateTimePrompt(
  taskTitle: string,
  taskDescription: string,
  historicalData: {
    avgDays: number
    similarTasks: number
  }
): string {
  return `
作为项目管理助手，请预估以下任务的完成时间。

任务信息：
- 标题：${taskTitle}
- 描述：${taskDescription || '无描述'}

历史数据参考：
- 类似任务平均完成天数：${historicalData.avgDays}
- 参考任务数量：${historicalData.similarTasks}

请返回 JSON 格式：
{
  "estimatedDays": 预估天数（整数）,
  "reason": "估时理由（50字以内）",
  "confidence": 0.0-1.0的置信度
}
`.trim()
}

/**
 * 构建效率分析的 prompt
 */
export function buildEfficiencyAnalysisPrompt(
  stats: {
    totalTasks: number
    completedTasks: number
    pendingTasks: number
    inProgressTasks: number
    reviewTasks: number
    overdueTasks: number
    completionRate: number
    avgCompletionDays: number
    topPerformers: Array<{ name: string; completedCount: number; rate: number }>
  }
): string {
  return `
作为团队效率分析师，请根据以下数据生成效率分析报告。

统计数据：
- 任务总数：${stats.totalTasks}
- 已完成：${stats.completedTasks}
- 待处理：${stats.pendingTasks}
- 进行中：${stats.inProgressTasks}
- 待审核：${stats.reviewTasks}
- 已逾期：${stats.overdueTasks}
- 完成率：${(stats.completionRate * 100).toFixed(1)}%
- 平均完成天数：${stats.avgCompletionDays}

优秀成员：
${stats.topPerformers.map(p => `- ${p.name}: 完成${p.completedCount}个任务, 完成率${(p.rate * 100).toFixed(0)}%`).join('\n')}

请返回 JSON 格式：
{
  "summary": "整体总结（一句话）",
  "highlights": ["亮点1", "亮点2"],
  "concerns": ["问题1", "问题2"],
  "suggestions": ["建议1", "建议2", "建议3"]
}
`.trim()
}

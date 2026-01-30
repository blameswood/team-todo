// 附件上传 API
import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

interface RouteParams {
  params: Promise<{ id: string }>
}

// 获取任务附件
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const attachments = await prisma.attachment.findMany({
      where: { taskId: id },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(attachments)
  } catch (error) {
    console.error('获取附件失败:', error)
    return NextResponse.json({ error: '获取附件失败' }, { status: 500 })
  }
}

// 上传附件
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: '请选择文件' }, { status: 400 })
    }

    // 确保上传目录存在
    const uploadDir = join(process.cwd(), 'public', 'uploads')
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true })
    }

    // 生成文件名
    const timestamp = Date.now()
    const ext = file.name.split('.').pop()
    const fileName = `${timestamp}-${Math.random().toString(36).substring(7)}.${ext}`
    const filePath = join(uploadDir, fileName)

    // 保存文件
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    await writeFile(filePath, buffer)

    // 创建附件记录
    const attachment = await prisma.attachment.create({
      data: {
        name: file.name,
        url: `/uploads/${fileName}`,
        type: file.type,
        size: file.size,
        taskId: id,
      },
    })

    return NextResponse.json(attachment)
  } catch (error) {
    console.error('上传附件失败:', error)
    return NextResponse.json({ error: '上传附件失败' }, { status: 500 })
  }
}

// 删除附件
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const attachmentId = searchParams.get('attachmentId')

    if (!attachmentId) {
      return NextResponse.json({ error: '缺少附件ID' }, { status: 400 })
    }

    await prisma.attachment.delete({
      where: { id: attachmentId },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('删除附件失败:', error)
    return NextResponse.json({ error: '删除附件失败' }, { status: 500 })
  }
}

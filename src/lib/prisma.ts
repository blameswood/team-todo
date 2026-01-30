// Prisma 客户端单例（Prisma 7 + SQLite）
import { PrismaClient } from '@/generated/prisma'
import { PrismaLibSql } from '@prisma/adapter-libsql'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// 创建适配器（直接传入配置）
const adapter = new PrismaLibSql({
  url: 'file:./dev.db',
})

// 创建 Prisma 客户端
export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

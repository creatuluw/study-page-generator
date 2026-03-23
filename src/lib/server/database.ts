// src/lib/server/database.ts
import { PrismaClient, UploadStatus } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development'
      ? ['query', 'error', 'warn']
      : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// Re-export the Prisma client
export default prisma;

// Database queries object for easier imports
export const db = {
  // Upload operations
  uploads: {
    async create(data: {
      filename: string;
      originalName: string;
      mimeType: string;
      size: number;
      filePath: string;
      userId?: string;
    }) {
      return prisma.upload.create({
        data: {
          ...data,
          status: UploadStatus.PENDING,
        },
      });
    },

    async findById(id: string) {
      return prisma.upload.findUnique({
        where: { id },
      });
    },

    async findByIds(ids: string[]) {
      return prisma.upload.findMany({
        where: {
          id: { in: ids },
        },
      });
    },

    async findByUserId(userId: string) {
      return prisma.upload.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });
    },

    async updateStatus(id: string, status: UploadStatus, markdownContent?: string) {
      return prisma.upload.update({
        where: { id },
        data: {
          status,
          ...(markdownContent && { markdownContent }),
        },
      });
    },

    async markAsConverted(id: string, markdownContent: string) {
      return prisma.upload.update({
        where: { id },
        data: {
          status: UploadStatus.CONVERTED,
          markdownContent,
        },
      });
    },

    async markAsFailed(id: string) {
      return prisma.upload.update({
        where: { id },
        data: {
          status: UploadStatus.FAILED,
        },
      });
    },

    async delete(id: string) {
      return prisma.upload.delete({
        where: { id },
      });
    },

    async deleteByUserId(userId: string) {
      return prisma.upload.deleteMany({
        where: { userId },
      });
    },
  },

  // GeneratedPage operations
  pages: {
    async create(data: {
      slug: string;
      title: string;
      description?: string;
      content: object;
      uploadIds: string[];
      userId?: string;
      templateVersion?: string;
    }) {
      return prisma.generatedPage.create({
        data: {
          slug: data.slug,
          title: data.title,
          description: data.description,
          content: data.content,
          uploadIds: data.uploadIds,
          userId: data.userId,
          templateVersion: data.templateVersion || '1.0',
        },
      });
    },

    async findBySlug(slug: string) {
      return prisma.generatedPage.findUnique({
        where: { slug },
      });
    },

    async findById(id: string) {
      return prisma.generatedPage.findUnique({
        where: { id },
      });
    },

    async findByUserId(userId: string) {
      return prisma.generatedPage.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });
    },

    async findPublic(limit: number = 10) {
      return prisma.generatedPage.findMany({
        where: {
          isActive: true,
        },
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          slug: true,
          title: true,
          description: true,
          createdAt: true,
          viewCount: true,
        },
      });
    },

    async incrementViewCount(slug: string) {
      return prisma.generatedPage.update({
        where: { slug },
        data: {
          viewCount: { increment: 1 },
        },
      });
    },

    async update(id: string, data: Partial<{
      title: string;
      description: string;
      content: object;
      isActive: boolean;
    }>) {
      return prisma.generatedPage.update({
        where: { id },
        data,
      });
    },

    async deactivate(id: string) {
      return prisma.generatedPage.update({
        where: { id },
        data: { isActive: false },
      });
    },

    async delete(id: string) {
      return prisma.generatedPage.delete({
        where: { id },
      });
    },

    async deleteByUserId(userId: string) {
      return prisma.generatedPage.deleteMany({
        where: { userId },
      });
    },
  },

  // User operations
  users: {
    async create(data: { email: string }) {
      return prisma.user.create({
        data,
      });
    },

    async findById(id: string) {
      return prisma.user.findUnique({
        where: { id },
      });
    },

    async findByEmail(email: string) {
      return prisma.user.findUnique({
        where: { email },
      });
    },

    async getUploads(userId: string) {
      return prisma.user.findUnique({
        where: { id: userId },
        include: {
          uploads: {
            orderBy: { createdAt: 'desc' },
          },
        },
      });
    },

    async getPages(userId: string) {
      return prisma.user.findUnique({
        where: { id: userId },
        include: {
          pages: {
            orderBy: { createdAt: 'desc' },
          },
        },
      });
    },
  },

  // Utility operations
  async healthCheck() {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return { status: 'ok', database: 'connected' };
    } catch (error) {
      return { status: 'error', database: 'disconnected', error };
    }
  },

  async disconnect() {
    await prisma.$disconnect();
  },
};

// Export types
export type { Upload, GeneratedPage, User } from '@prisma/client';

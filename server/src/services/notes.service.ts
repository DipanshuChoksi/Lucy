import { prisma } from '../lib/prisma';
import { settingsService } from './settings.service';
import { createStorageAdapter } from './storage/storage.factory';
import { videoQueue } from '../queues/video.queue';
import { AppError } from '../errors/app-error';
import { HttpStatus } from '../constants/http-status';

export class NotesService {
  async getNotesList(email: string, searchQuery?: string, page = 1, limit = 12) {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (!user) {
      throw new AppError('User not found.', HttpStatus.NOT_FOUND);
    }

    const where = {
      userId: user.id,
      ...(searchQuery
        ? { title: { contains: searchQuery, mode: 'insensitive' as const } }
        : {}),
    };

    const skip = (page - 1) * limit;

    const [notes, total] = await Promise.all([
      prisma.file.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        include: { metadata: true },
        skip,
        take: limit,
      }),
      prisma.file.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      notes,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasMore: page < totalPages,
      },
    };
  }

  private async getStorageContext(email: string, fileId: number) {
    const user = await settingsService.getSettings(email);
    if (!user) {
      throw new AppError('User settings not found.', HttpStatus.NOT_FOUND);
    }

    const file = await prisma.file.findUnique({
      where: { id: fileId },
      include: { metadata: true },
    });
    if (!file || file.userId !== user.id) {
      throw new AppError('File not found.', HttpStatus.NOT_FOUND);
    }

    return { user, file };
  }

  async getFile(email: string, fileId: number) {
    const { user, file } = await this.getStorageContext(email, fileId);
    if (file.status !== 'DONE') {
      return {
        id: file.id,
        title: file.title,
        filename: file.filename,
        storageType: file.storageType,
        status: file.status,
        errorMessage: file.errorMessage,
        createdAt: file.createdAt,
        updatedAt: file.updatedAt,
        metadata: file.metadata,
        content: null,
      };
    }
    const { adapter, target } = createStorageAdapter(user, file.storageType);
    const content = await adapter.getNoteContent(target, file.filename);

    return {
      id: file.id,
      title: file.title,
      filename: file.filename,
      storageType: file.storageType,
      status: file.status,
      createdAt: file.createdAt,
      updatedAt: file.updatedAt,
      metadata: file.metadata,
      content,
    };
  }

  async deleteNote(email: string, fileId: number): Promise<void> {
    const { user, file } = await this.getStorageContext(email, fileId);
    const { adapter, target } = createStorageAdapter(user, file.storageType);

    await adapter.deleteNote(target, file.filename);
    await prisma.file.delete({ where: { id: fileId } });
  }

  async renameNote(email: string, fileId: number, newFilename: string) {
    const { user, file } = await this.getStorageContext(email, fileId);
    const { adapter, target } = createStorageAdapter(user, file.storageType);

    await adapter.renameNote(target, file.filename, newFilename);

    return prisma.file.update({
      where: { id: fileId },
      data: {
        filename: newFilename,
        title: newFilename.replace(/\.md$/, ''),
      },
    });
  }

  async createNote(email: string, rawTitle: string, requestedStorageProvider?: string) {
    const user = await settingsService.getSettings(email);
    if (!user) {
      throw new AppError('User not found.', HttpStatus.NOT_FOUND);
    }

    const cleanTitle = rawTitle.trim().replace(/\.md$/i, '');
    if (!cleanTitle) {
      throw new AppError('Note title is required.', HttpStatus.BAD_REQUEST);
    }

    const filename = `${cleanTitle}-${Date.now()}.md`;
    const targetProvider = requestedStorageProvider || user.settings?.storageProvider || 'GITHUB';
    const storageProvider: 'GITHUB' | 'S3' = targetProvider === 'S3' ? 'S3' : 'GITHUB';
    const { adapter, target } = createStorageAdapter(user, storageProvider);

    await adapter.pushToRepository(target, filename, '');

    return prisma.file.create({
      data: {
        userId: user.id,
        title: cleanTitle,
        filename,
        storageType: storageProvider,
        status: 'DONE',
      },
    });
  }

  async updateNoteContent(email: string, fileId: number, content: string) {
    const { user, file } = await this.getStorageContext(email, fileId);
    const { adapter, target } = createStorageAdapter(user, file.storageType);

    await adapter.pushToRepository(target, file.filename, content);

    return prisma.file.update({
      where: { id: fileId },
      data: { updatedAt: new Date() },
    });
  }

  async retryNote(email: string, fileId: number) {
    const { user, file } = await this.getStorageContext(email, fileId);

    if (file.status !== 'FAILED') {
      throw new AppError('Only failed notes can be retried.', HttpStatus.BAD_REQUEST);
    }

    const youtubeLink = file.metadata?.youtubeLink;
    if (!youtubeLink) {
      throw new AppError('Original YouTube link is not available for retry.', HttpStatus.BAD_REQUEST);
    }

    const updated = await prisma.file.updateMany({
      where: {
        id: fileId,
        userId: user.id,
        status: 'FAILED',
      },
      data: {
        status: 'PROCESSING',
        errorMessage: null,
      },
    });

    if (updated.count === 0) {
      throw new AppError('Note is already processing or cannot be retried.', HttpStatus.CONFLICT);
    }

    const job = await videoQueue.add(
      'process-video',
      {
        fileId: file.id,
        filename: file.filename,
        youtubeLink,
        email,
        userId: user.id,
        storageProvider: file.storageType as 'GITHUB' | 'S3',
      },
      { jobId: `file-${file.id}` }
    );

    return { jobId: job.id, fileId: file.id, status: 'PROCESSING' };
  }
}

export const notesService = new NotesService();


import { prisma } from '../lib/prisma';
import { settingsService } from './settings.service';
import { GitHubStorageAdapter } from './storage/github.adapter';
import { S3StorageAdapter } from './storage/s3.adapter';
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
        createdAt: file.createdAt,
        updatedAt: file.updatedAt,
        metadata: file.metadata,
        content: null,
      };
    }
    const source = file.storageType;
    const filename = file.filename;

    let content: string;
    if (source === 'GITHUB') {
      if (!user.githubIntegration?.repoName || !user.githubIntegration?.encryptedToken) {
        throw new AppError('GitHub is not fully configured.', HttpStatus.BAD_REQUEST);
      }
      const githubAdapter = new GitHubStorageAdapter(user.githubIntegration.encryptedToken);
      content = await githubAdapter.getNoteContent(user.githubIntegration.repoName, filename);
    } else if (source === 'S3') {
      if (
        !user.s3Integration?.bucket ||
        !user.s3Integration?.region ||
        !user.s3Integration?.accessKeyId ||
        !user.s3Integration?.secretAccessKey
      ) {
        throw new AppError('S3 is not fully configured.', HttpStatus.BAD_REQUEST);
      }
      const s3Adapter = new S3StorageAdapter(
        user.s3Integration.region,
        user.s3Integration.accessKeyId,
        user.s3Integration.secretAccessKey
      );
      content = await s3Adapter.getNoteContent(user.s3Integration.bucket, filename);
    } else {
      throw new AppError('Invalid source. Must be GITHUB or S3.', HttpStatus.BAD_REQUEST);
    }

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
    const source = file.storageType;
    const filename = file.filename;

    if (source === 'GITHUB') {
      if (!user.githubIntegration?.repoName || !user.githubIntegration?.encryptedToken) {
        throw new AppError('GitHub is not fully configured.', HttpStatus.BAD_REQUEST);
      }
      const githubAdapter = new GitHubStorageAdapter(user.githubIntegration.encryptedToken);
      await githubAdapter.deleteNote(user.githubIntegration.repoName, filename);
    } else if (source === 'S3') {
      if (
        !user.s3Integration?.bucket ||
        !user.s3Integration?.region ||
        !user.s3Integration?.accessKeyId ||
        !user.s3Integration?.secretAccessKey
      ) {
        throw new AppError('S3 is not fully configured.', HttpStatus.BAD_REQUEST);
      }
      const s3Adapter = new S3StorageAdapter(
        user.s3Integration.region,
        user.s3Integration.accessKeyId,
        user.s3Integration.secretAccessKey
      );
      await s3Adapter.deleteNote(user.s3Integration.bucket, filename);
    } else {
      throw new AppError('Invalid source. Must be GITHUB or S3.', HttpStatus.BAD_REQUEST);
    }

    await prisma.file.delete({ where: { id: fileId } });
  }

  async renameNote(email: string, fileId: number, newFilename: string) {
    const { user, file } = await this.getStorageContext(email, fileId);
    const source = file.storageType;
    const oldFilename = file.filename;

    if (source === 'GITHUB') {
      if (!user.githubIntegration?.repoName || !user.githubIntegration?.encryptedToken) {
        throw new AppError('GitHub is not fully configured.', HttpStatus.BAD_REQUEST);
      }
      const githubAdapter = new GitHubStorageAdapter(user.githubIntegration.encryptedToken);
      await githubAdapter.renameNote(user.githubIntegration.repoName, oldFilename, newFilename);
    } else if (source === 'S3') {
      if (
        !user.s3Integration?.bucket ||
        !user.s3Integration?.region ||
        !user.s3Integration?.accessKeyId ||
        !user.s3Integration?.secretAccessKey
      ) {
        throw new AppError('S3 is not fully configured.', HttpStatus.BAD_REQUEST);
      }
      const s3Adapter = new S3StorageAdapter(
        user.s3Integration.region,
        user.s3Integration.accessKeyId,
        user.s3Integration.secretAccessKey
      );
      await s3Adapter.renameNote(user.s3Integration.bucket, oldFilename, newFilename);
    } else {
      throw new AppError('Invalid source. Must be GITHUB or S3.', HttpStatus.BAD_REQUEST);
    }

    const updatedFile = await prisma.file.update({
      where: { id: fileId },
      data: {
        filename: newFilename,
        title: newFilename.replace(/\.md$/, ''),
      },
    });

    return updatedFile;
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

    const filename = `${cleanTitle}.md`;
    const targetProvider = requestedStorageProvider || user.settings?.storageProvider || 'GITHUB';
    const storageProvider: 'GITHUB' | 'S3' = targetProvider === 'S3' ? 'S3' : 'GITHUB';

    if (storageProvider === 'S3') {
      if (
        !user.s3Integration?.bucket ||
        !user.s3Integration?.region ||
        !user.s3Integration?.accessKeyId ||
        !user.s3Integration?.secretAccessKey
      ) {
        throw new AppError('S3 storage is not fully configured in settings.', HttpStatus.BAD_REQUEST);
      }
      const s3Adapter = new S3StorageAdapter(
        user.s3Integration.region,
        user.s3Integration.accessKeyId,
        user.s3Integration.secretAccessKey
      );
      await s3Adapter.pushToRepository(user.s3Integration.bucket, filename, '');
    } else {
      if (!user.githubIntegration?.repoName || !user.githubIntegration?.encryptedToken) {
        throw new AppError(
          'Obsidian GitHub repository or GitHub Token is not configured in settings.',
          HttpStatus.BAD_REQUEST
        );
      }
      const githubAdapter = new GitHubStorageAdapter(user.githubIntegration.encryptedToken);
      await githubAdapter.pushToRepository(user.githubIntegration.repoName, filename, '');
    }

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
    const user = await settingsService.getSettings(email);
    if (!user) {
      throw new AppError('User not found.', HttpStatus.NOT_FOUND);
    }

    const file = await prisma.file.findUnique({
      where: { id: fileId },
      include: { metadata: true },
    });
    if (!file || file.userId !== user.id) {
      throw new AppError('Note not found.', HttpStatus.NOT_FOUND);
    }

    if (file.storageType === 'S3') {
      if (
        !user.s3Integration?.bucket ||
        !user.s3Integration?.region ||
        !user.s3Integration?.accessKeyId ||
        !user.s3Integration?.secretAccessKey
      ) {
        throw new AppError('S3 storage is not fully configured in settings.', HttpStatus.BAD_REQUEST);
      }
      const s3Adapter = new S3StorageAdapter(
        user.s3Integration.region,
        user.s3Integration.accessKeyId,
        user.s3Integration.secretAccessKey
      );
      await s3Adapter.pushToRepository(user.s3Integration.bucket, file.filename, content);
    } else {
      if (!user.githubIntegration?.repoName || !user.githubIntegration?.encryptedToken) {
        throw new AppError(
          'Obsidian GitHub repository or GitHub Token is not configured in settings.',
          HttpStatus.BAD_REQUEST
        );
      }
      const githubAdapter = new GitHubStorageAdapter(user.githubIntegration.encryptedToken);
      await githubAdapter.pushToRepository(user.githubIntegration.repoName, file.filename, content);
    }

    return prisma.file.update({
      where: { id: fileId },
      data: { updatedAt: new Date() },
    });
  }
}

export const notesService = new NotesService();


import { GithubIntegration, S3Integration } from '@prisma/client';
import { AppError } from '../../errors/app-error';
import { HttpStatus } from '../../constants/http-status';
import { StorageAdapter } from './storage.adapter';
import { GitHubStorageAdapter } from './github.adapter';
import { S3StorageAdapter } from './s3.adapter';

export interface StorageUserIntegrations {
  githubIntegration?: GithubIntegration | null;
  s3Integration?: S3Integration | null;
}

export interface ResolvedStorage {
  adapter: StorageAdapter;
  target: string;
}

export function createStorageAdapter(
  user: StorageUserIntegrations,
  storageType: string
): ResolvedStorage {
  if (storageType === 'GITHUB') {
    if (!user.githubIntegration?.repoName || !user.githubIntegration?.encryptedToken) {
      throw new AppError('GitHub is not fully configured.', HttpStatus.BAD_REQUEST);
    }
    return {
      adapter: new GitHubStorageAdapter(user.githubIntegration.encryptedToken),
      target: user.githubIntegration.repoName,
    };
  }

  if (storageType === 'S3') {
    if (
      !user.s3Integration?.bucket ||
      !user.s3Integration?.region ||
      !user.s3Integration?.accessKeyId ||
      !user.s3Integration?.secretAccessKey
    ) {
      throw new AppError('S3 is not fully configured.', HttpStatus.BAD_REQUEST);
    }
    return {
      adapter: new S3StorageAdapter(
        user.s3Integration.region,
        user.s3Integration.accessKeyId,
        user.s3Integration.secretAccessKey
      ),
      target: user.s3Integration.bucket,
    };
  }

  throw new AppError('Invalid source. Must be GITHUB or S3.', HttpStatus.BAD_REQUEST);
}

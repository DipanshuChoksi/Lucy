import { z } from 'zod';

export const processVideoSchema = z.object({
  youtubeLink: z
    .string({ required_error: 'youtubeLink is required' })
    .trim()
    .url('Please enter a valid YouTube URL'),
  storageProvider: z.enum(['GITHUB', 'S3']).optional(),
});

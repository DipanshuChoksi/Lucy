'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Video, Loader2, PlaySquare, HardDrive, Cloud } from 'lucide-react';
import { apiFetch } from '@/src/lib/api';

const youtubeFormSchema = z.object({
  youtubeLink: z
    .string()
    .trim()
    .min(1, 'YouTube URL is required')
    .url('Please enter a valid YouTube URL'),
  storageProvider: z.enum(['GITHUB', 'S3']),
});

type YoutubeFormValues = z.infer<typeof youtubeFormSchema>;

export const YoutubeForm: React.FC = () => {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<YoutubeFormValues>({
    resolver: zodResolver(youtubeFormSchema),
    defaultValues: {
      youtubeLink: '',
      storageProvider: 'GITHUB',
    },
  });

  const storageProvider = watch('storageProvider');

  const onSubmit = async (values: YoutubeFormValues) => {
    try {
      const response = await apiFetch('/api/youtube/process', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(values),
      });

      const resData = await response.json();

      if (!response.ok || !resData.success) {
        throw new Error(resData.error || 'Failed to process video.');
      }

      reset({ youtubeLink: '', storageProvider: values.storageProvider });
      toast.success(
        resData.message || 'Video queued! It will be processed in the background.'
      );
    } catch (error: any) {
      console.error('Error processing video:', error);
      toast.error(error.message || 'Error processing YouTube video.');
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="bg-surface-1 border border-hairline rounded-lg p-6"
      noValidate
    >
      <div className="flex flex-col gap-6">
        <div>
          <span className="text-eyebrow text-ink-subtle uppercase tracking-wider block mb-1">
            Ingest Knowledge
          </span>
          <h2 className="text-headline text-ink">Process YouTube Stream</h2>
          <p className="text-body-sm text-ink-subtle mt-1">
            Extract transcripts, synthesize insights, and archive directly into your vault.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="youtube-link"
            className="text-button text-ink-muted flex items-center gap-2"
          >
            <Video size={15} className="text-ink-subtle" aria-hidden="true" />
            YouTube Video URL
          </label>
          <input
            id="youtube-link"
            type="url"
            {...register('youtubeLink')}
            aria-describedby="youtube-hint"
            className="w-full bg-surface-2 border border-hairline text-ink rounded-md px-3.5 py-2 text-body placeholder:text-ink-tertiary outline-none focus:border-primary-focus focus:ring-1 focus:ring-primary-focus transition-colors"
            placeholder="https://www.youtube.com/watch?v=..."
          />
          {errors.youtubeLink && (
            <p className="text-caption text-red-400 mt-1" role="alert">
              {errors.youtubeLink.message}
            </p>
          )}
          <p id="youtube-hint" className="text-caption text-ink-tertiary">
            Full watch URL or share link to extract transcript and generate engineering takeaways.
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="text-button text-ink-muted">Storage Target</span>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setValue('storageProvider', 'GITHUB')}
              className={`flex-1 flex items-center gap-2.5 px-3.5 py-2.5 rounded-md border text-button transition-all cursor-pointer ${
                storageProvider === 'GITHUB'
                  ? 'bg-surface-2 border-hairline-strong text-ink'
                  : 'bg-canvas border-hairline text-ink-subtle hover:text-ink hover:bg-surface-2'
              }`}
            >
              <HardDrive
                size={16}
                className={
                  storageProvider === 'GITHUB' ? 'text-primary' : 'text-ink-tertiary'
                }
              />
              <span>GitHub (Vault)</span>
            </button>
            <button
              type="button"
              onClick={() => setValue('storageProvider', 'S3')}
              className={`flex-1 flex items-center gap-2.5 px-3.5 py-2.5 rounded-md border text-button transition-all cursor-pointer ${
                storageProvider === 'S3'
                  ? 'bg-surface-2 border-hairline-strong text-ink'
                  : 'bg-canvas border-hairline text-ink-subtle hover:text-ink hover:bg-surface-2'
              }`}
            >
              <Cloud
                size={16}
                className={
                  storageProvider === 'S3' ? 'text-primary' : 'text-ink-tertiary'
                }
              />
              <span>AWS S3</span>
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 flex items-center justify-center gap-2 text-button rounded-md px-4 py-2 cursor-pointer transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-primary-focus disabled:opacity-50 disabled:cursor-not-allowed bg-primary hover:bg-primary-hover active:bg-primary-focus text-on-primary"
        >
          {isSubmitting ? (
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          ) : (
            <PlaySquare size={16} aria-hidden="true" />
          )}
          <span>{isSubmitting ? 'Queuing...' : 'Process Video'}</span>
        </button>
      </div>

    </form>
  );
};

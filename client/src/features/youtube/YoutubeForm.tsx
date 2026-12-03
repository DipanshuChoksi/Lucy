'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Video, Loader2, CheckCircle2, PlaySquare, HardDrive, Cloud } from 'lucide-react';
import { apiFetch } from '@/src/lib/api';

export const YoutubeForm: React.FC = () => {
  const [youtubeLink, setYoutubeLink] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processSuccess, setProcessSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [storageProvider, setStorageProvider] = useState('GITHUB');
  const [progress, setProgress] = useState<number>(0);
  const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = () => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopPolling();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!youtubeLink.trim()) return;

    setIsProcessing(true);
    setProcessSuccess(false);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const response = await apiFetch('/api/youtube/process', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          youtubeLink,
          storageProvider,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to process video.');
      }

      if (!data.jobId) {
        throw new Error('No job ID returned from server.');
      }

      setProgress(0);
      pollIntervalRef.current = setInterval(async () => {
        try {
          const statusRes = await apiFetch(`/api/youtube/jobs/${data.jobId}`);
          const statusData = await statusRes.json();

          if (!statusRes.ok) {
            throw new Error(statusData.error || 'Failed to fetch job status.');
          }

          if (typeof statusData.progress === 'number') {
            setProgress(statusData.progress);
          }

          if (statusData.state === 'completed') {
            stopPolling();
            setIsProcessing(false);
            setProcessSuccess(true);
            const target = statusData.result?.target;
            const filename = statusData.result?.filename;
            setSuccessMessage(
              target && filename
                ? `Successfully processed and saved to ${target}/${filename}`
                : 'Successfully processed video!'
            );
            setYoutubeLink('');

            setTimeout(() => {
              setProcessSuccess(false);
              setSuccessMessage('');
              setProgress(0);
            }, 5000);
          } else if (statusData.state === 'failed') {
            stopPolling();
            setIsProcessing(false);
            setProgress(0);
            setErrorMessage(statusData.failedReason || 'Video processing failed.');
          }
        } catch (pollError: any) {
          stopPolling();
          setIsProcessing(false);
          setProgress(0);
          setErrorMessage(pollError.message || 'Error checking video processing status.');
        }
      }, 2000);
    } catch (error: any) {
      console.error('Error processing video:', error);
      stopPolling();
      setErrorMessage(error.message || 'Error processing YouTube video.');
      setIsProcessing(false);
      setProgress(0);
    }
  };

  return (
    <div className="bg-surface-1 border border-hairline rounded-lg p-6">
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
          <label htmlFor="youtube-link" className="text-button text-ink-muted flex items-center gap-2">
            <Video size={15} className="text-ink-subtle" aria-hidden="true" />
            YouTube Video URL
          </label>
          <input
            id="youtube-link"
            type="url"
            required
            value={youtubeLink}
            onChange={(e) => setYoutubeLink(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSubmit(e as any);
            }}
            aria-describedby="youtube-hint"
            className="w-full bg-surface-2 border border-hairline text-ink rounded-md px-3.5 py-2 text-body placeholder:text-ink-tertiary outline-none focus:border-primary-focus focus:ring-1 focus:ring-primary-focus transition-colors"
            placeholder="https://www.youtube.com/watch?v=..."
          />
          {errorMessage && (
            <p className="text-caption text-red-400 mt-1" role="alert">{errorMessage}</p>
          )}
          {successMessage && (
            <p className="text-caption text-semantic-success mt-1" role="status">{successMessage}</p>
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
              onClick={() => setStorageProvider('GITHUB')}
              className={`flex-1 flex items-center gap-2.5 px-3.5 py-2.5 rounded-md border text-button transition-all cursor-pointer ${
                storageProvider === 'GITHUB'
                  ? 'bg-surface-2 border-hairline-strong text-ink'
                  : 'bg-canvas border-hairline text-ink-subtle hover:text-ink hover:bg-surface-2'
              }`}
            >
              <HardDrive size={16} className={storageProvider === 'GITHUB' ? 'text-primary' : 'text-ink-tertiary'} />
              <span>GitHub (Vault)</span>
            </button>
            <button
              type="button"
              onClick={() => setStorageProvider('S3')}
              className={`flex-1 flex items-center gap-2.5 px-3.5 py-2.5 rounded-md border text-button transition-all cursor-pointer ${
                storageProvider === 'S3'
                  ? 'bg-surface-2 border-hairline-strong text-ink'
                  : 'bg-canvas border-hairline text-ink-subtle hover:text-ink hover:bg-surface-2'
              }`}
            >
              <Cloud size={16} className={storageProvider === 'S3' ? 'text-primary' : 'text-ink-tertiary'} />
              <span>AWS S3</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSubmit as any}
          disabled={isProcessing}
          className={`mt-2 flex items-center justify-center gap-2 text-button rounded-md px-4 py-2 cursor-pointer transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-primary-focus disabled:opacity-50 disabled:cursor-not-allowed ${
            processSuccess
              ? 'bg-semantic-success text-on-primary'
              : 'bg-primary hover:bg-primary-hover active:bg-primary-focus text-on-primary'
          }`}
        >
          {isProcessing ? (
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          ) : processSuccess ? (
            <CheckCircle2 size={16} aria-hidden="true" />
          ) : (
            <PlaySquare size={16} aria-hidden="true" />
          )}
          <span>
            {isProcessing
              ? `Processing video...${progress > 0 ? ` ${progress}%` : ''}`
              : processSuccess
              ? 'Processed'
              : 'Process Video'}
          </span>
        </button>
        {isProcessing && (
          <div className="w-full bg-surface-2 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-primary h-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

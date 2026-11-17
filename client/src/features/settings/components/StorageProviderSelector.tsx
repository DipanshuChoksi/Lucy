import { Database } from 'lucide-react';
import { StorageProvider } from '../types';

interface StorageProviderSelectorProps {
  value: StorageProvider;
  onChange: (provider: StorageProvider) => void;
}

export function StorageProviderSelector({ value, onChange }: StorageProviderSelectorProps) {
  return (
    <div className="flex flex-col gap-2.5">
      <label className="text-button text-ink-muted flex items-center gap-2">
        <Database size={15} className="text-ink-subtle" aria-hidden="true" />
        Storage Provider
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onChange('GITHUB')}
          className={`flex items-center gap-3 p-3.5 rounded-md border text-left transition-all cursor-pointer ${
            value === 'GITHUB'
              ? 'bg-surface-2 border-hairline-strong text-ink'
              : 'bg-canvas border-hairline text-ink-subtle hover:text-ink hover:bg-surface-2'
          }`}
        >
          <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
            value === 'GITHUB' ? 'border-primary' : 'border-hairline-strong'
          }`}>
            {value === 'GITHUB' && <div className="w-2 h-2 rounded-full bg-primary" />}
          </div>
          <div>
            <span className="text-button block text-ink">GitHub Repository</span>
            <span className="text-caption text-ink-subtle">Obsidian vault synchronization</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onChange('S3')}
          className={`flex items-center gap-3 p-3.5 rounded-md border text-left transition-all cursor-pointer ${
            value === 'S3'
              ? 'bg-surface-2 border-hairline-strong text-ink'
              : 'bg-canvas border-hairline text-ink-subtle hover:text-ink hover:bg-surface-2'
          }`}
        >
          <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
            value === 'S3' ? 'border-primary' : 'border-hairline-strong'
          }`}>
            {value === 'S3' && <div className="w-2 h-2 rounded-full bg-primary" />}
          </div>
          <div>
            <span className="text-button block text-ink">Amazon S3</span>
            <span className="text-caption text-ink-subtle">Cloud object storage bucket</span>
          </div>
        </button>
      </div>
    </div>
  );
}

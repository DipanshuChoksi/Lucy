import { StorageProvider } from '../types';

interface StorageProviderSelectorProps {
  value: StorageProvider;
  onChange: (provider: StorageProvider) => void;
}

const PROVIDERS: { id: StorageProvider; label: string }[] = [
  { id: 'GITHUB', label: 'GitHub (Vault)' },
  { id: 'S3', label: 'AWS S3' },
];

export function StorageProviderSelector({ value, onChange }: StorageProviderSelectorProps) {
  return (
    <div className="flex flex-col gap-3">
      <span className="text-button text-ink-muted">Default Storage Type</span>
      <div className="grid grid-cols-2 gap-3 sm:max-w-[420px]">
        {PROVIDERS.map((provider) => {
          const isSelected = value === provider.id;
          return (
            <label
              key={provider.id}
              className={`flex h-11 items-center justify-center gap-2.5 rounded-lg border px-3 text-sm transition-all duration-150 cursor-pointer ${
                isSelected
                  ? 'bg-primary/10 border-primary text-ink'
                  : 'bg-surface-1/60 border-hairline text-ink-subtle hover:text-ink hover:bg-surface-2'
              }`}
            >
              <input
                type="radio"
                name="storageProvider"
                value={provider.id}
                checked={isSelected}
                onChange={() => onChange(provider.id)}
                  className="sr-only"
              />
              <span>{provider.label}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
}

import { FolderGit2, Key } from 'lucide-react';
import { SecretInput } from './SecretInput';

interface GitHubSettingsProps {
  obsidianRepo: string;
  githubToken: string;
  tokenIsSet?: boolean;
  tokenLast4?: string | null;
  onRepoChange: (value: string) => void;
  onTokenChange: (value: string) => void;
  onRemoveToken?: () => void;
  onSubmit: (e?: React.FormEvent) => void;
}

export function GitHubSettings({
  obsidianRepo,
  githubToken,
  tokenIsSet,
  tokenLast4,
  onRepoChange,
  onTokenChange,
  onRemoveToken,
  onSubmit,
}: GitHubSettingsProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label htmlFor="obsidian-repo" className="text-button text-ink-muted flex items-center gap-2">
          <FolderGit2 size={15} className="text-ink-subtle" aria-hidden="true" />
          Obsidian GitHub Repository
        </label>
        <input
          id="obsidian-repo"
          type="text"
          value={obsidianRepo}
          onChange={(e) => onRepoChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onSubmit(e as any);
          }}
          className="w-full bg-surface-2 border border-hairline text-ink placeholder:text-ink-tertiary rounded-md px-3.5 py-2 text-body font-mono text-body-sm outline-none focus:border-primary-focus focus:ring-1 focus:ring-primary-focus transition-colors"
          placeholder="username/my-obsidian-vault"
          suppressHydrationWarning
        />
        <p className="text-caption text-ink-tertiary">
          The GitHub repository formatted as owner/repo where markdown notes will be committed.
        </p>
      </div>

      <SecretInput
        id="github-token"
        label="GitHub Personal Access Token"
        icon={<Key size={15} className="text-ink-subtle" aria-hidden="true" />}
        value={githubToken}
        placeholder="ghp_xxxxxxxxxxxx"
        isSet={tokenIsSet}
        last4={tokenLast4}
        onChange={onTokenChange}
        onRemove={onRemoveToken}
      />
    </div>
  );
}

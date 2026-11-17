import { Database, Server, Key } from 'lucide-react';
import { SecretInput } from './SecretInput';

interface S3SettingsProps {
  bucket: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  onBucketChange: (value: string) => void;
  onRegionChange: (value: string) => void;
  onAccessKeyChange: (value: string) => void;
  onSecretKeyChange: (value: string) => void;
}

export function S3Settings({
  bucket,
  region,
  accessKeyId,
  secretAccessKey,
  onBucketChange,
  onRegionChange,
  onAccessKeyChange,
  onSecretKeyChange,
}: S3SettingsProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label htmlFor="s3-bucket" className="text-button text-ink-muted flex items-center gap-2">
          <Database size={15} className="text-ink-subtle" aria-hidden="true" />
          S3 Bucket Name
        </label>
        <input
          id="s3-bucket"
          type="text"
          value={bucket}
          onChange={(e) => onBucketChange(e.target.value)}
          className="w-full bg-surface-2 border border-hairline text-ink placeholder:text-ink-tertiary rounded-md px-3.5 py-2 font-mono text-body-sm outline-none focus:border-primary-focus focus:ring-1 focus:ring-primary-focus transition-colors"
          placeholder="my-notes-bucket"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="s3-region" className="text-button text-ink-muted flex items-center gap-2">
          <Server size={15} className="text-ink-subtle" aria-hidden="true" />
          AWS Region
        </label>
        <input
          id="s3-region"
          type="text"
          value={region}
          onChange={(e) => onRegionChange(e.target.value)}
          className="w-full bg-surface-2 border border-hairline text-ink placeholder:text-ink-tertiary rounded-md px-3.5 py-2 font-mono text-body-sm outline-none focus:border-primary-focus focus:ring-1 focus:ring-primary-focus transition-colors"
          placeholder="us-east-1"
        />
      </div>

      <SecretInput
        id="s3-access-key"
        label="Access Key ID"
        icon={<Key size={15} className="text-ink-subtle" aria-hidden="true" />}
        value={accessKeyId}
        placeholder="AKIAIOSFODNN7EXAMPLE"
        onChange={onAccessKeyChange}
      />

      <SecretInput
        id="s3-secret-key"
        label="Secret Access Key"
        icon={<Key size={15} className="text-ink-subtle" aria-hidden="true" />}
        value={secretAccessKey}
        placeholder="wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
        onChange={onSecretKeyChange}
      />
    </div>
  );
}

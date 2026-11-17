interface SettingsHeaderProps {
  title?: string;
  description?: string;
}

export function SettingsHeader({
  title = 'Settings',
  description = 'Manage your knowledge storage vaults and sync destinations.',
}: SettingsHeaderProps) {
  return (
    <div className="mb-8">
      <span className="text-eyebrow text-ink-subtle uppercase tracking-wider block mb-1">
        Configuration
      </span>
      <h1 className="text-headline text-ink">
        {title}
      </h1>
      <p className="text-body-sm text-ink-subtle mt-1">
        {description}
      </p>
    </div>
  );
}

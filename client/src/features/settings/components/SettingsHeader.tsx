import { PageHeader } from '@/src/components/ui/PageHeader';

interface SettingsHeaderProps {
  title?: string;
  description?: string;
}

export function SettingsHeader({
  title = 'Settings',
  description = 'Manage your knowledge storage vaults and sync destinations.',
}: SettingsHeaderProps) {
  return (
    <PageHeader
      eyebrow="Configuration"
      title={title}
      description={description}
    />
  );
}

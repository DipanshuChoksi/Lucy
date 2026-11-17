import { SettingsHeader } from '@/src/features/settings/components/SettingsHeader';
import { SettingsForm } from '@/src/features/settings/SettingsForm';

export default function Settings() {
  return (
    <main className="flex-1 md:ml-60 w-full flex justify-center p-6 sm:p-10 bg-canvas min-h-screen">
      <div className="w-full max-w-2xl bg-surface-1 rounded-lg border border-hairline p-6 sm:p-8 h-fit">
        <SettingsHeader />
        <section>
          <SettingsForm />
        </section>
      </div>
    </main>
  );
}

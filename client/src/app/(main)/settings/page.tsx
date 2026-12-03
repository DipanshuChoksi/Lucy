import { SettingsHeader } from '@/src/features/settings/components/SettingsHeader';
import { SettingsForm } from '@/src/features/settings/SettingsForm';

export default function Settings() {
  return (
    <main className="flex-1 w-full flex flex-col bg-canvas">
      <div className="max-w-[1120px] mx-auto px-6 py-10 w-full flex-1">
        <SettingsHeader />
        <section className="max-w-2xl">
          <SettingsForm />
        </section>
      </div>
    </main>
  );
}

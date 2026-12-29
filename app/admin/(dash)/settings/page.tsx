import SettingsForm from '@/components/admin/SettingsForm';

export default function AdminSettingsPage() {
  return (
    <div>
      <div className="mb-6">
        <p className="eyebrow"><span className="kicker-line" /> Site</p>
        <h1 className="mt-2 font-display text-3xl font-medium text-ink-900 sm:text-4xl">Website settings</h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-700/70">Organisation information, contact details, mission, default SEO, social links and homepage statistics.</p>
      </div>
      <SettingsForm mode="all" />
    </div>
  );
}

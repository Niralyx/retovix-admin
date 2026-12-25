import { appConfig } from '@/config/app.config';
import { ActivityTable } from '../components/ActivityTable';

export function ActivityPage() {
  return (
    <div className="flex min-h-full flex-col bg-surface">
      <title>{`Activity · ${appConfig.name}`}</title>
      <header className="border-b border-line px-4 py-4 md:px-6">
        <h1 className="text-lg font-medium">Activity</h1>
        <p className="mt-0.5 text-sm text-muted">What our team did here. Entries cannot be changed or deleted in the console.</p>
      </header>
      <ActivityTable />
    </div>
  );
}

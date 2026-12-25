import { PageBar } from '@/components/layout/page';
import { appConfig } from '@/config/app.config';
import { ActivityTable } from '../components/ActivityTable';

export function ActivityPage() {
  return (
    <div className="flex min-h-full flex-col bg-surface">
      <title>{`Activity · ${appConfig.name}`}</title>
      <PageBar title="Activity" note="What our team did here. Entries cannot be changed or deleted in the console." />
      <ActivityTable />
    </div>
  );
}

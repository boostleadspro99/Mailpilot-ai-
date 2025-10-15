import { DashboardClient } from '@/components/dashboard/dashboard-client';
import { Suspense } from 'react';

export default async function DashboardPage() {

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DashboardClient />
    </Suspense>
  );
}

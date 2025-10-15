import { DashboardClient } from '@/components/dashboard/dashboard-client';
import { getEmails } from '@/lib/brevo';
import { Suspense } from 'react';

export default async function DashboardPage() {
  const emails = await getEmails();

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DashboardClient initialEmails={emails} />
    </Suspense>
  );
}

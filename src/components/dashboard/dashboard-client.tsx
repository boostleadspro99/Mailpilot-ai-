'use client';

import { useState, useTransition, useCallback, useEffect } from 'react';
import type { Email, EmailCategory } from '@/lib/types';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { EmailList } from '@/components/dashboard/email-list';
import { EmailDetail } from '@/components/dashboard/email-detail';
import { runCategorization, runDraftGeneration } from '@/app/actions';

interface DashboardClientProps {
  initialEmails: Email[];
}

export function DashboardClient({ initialEmails }: DashboardClientProps) {
  const [emails, setEmails] = useState<Email[]>(initialEmails);
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [isAiPending, startAiTransition] = useTransition();
  const [draft, setDraft] = useState<string | null>(null);

  const updateEmail = useCallback((updatedEmail: Partial<Email> & { id: string }) => {
    setEmails(prevEmails =>
      prevEmails.map(email => (email.id === updatedEmail.id ? { ...email, ...updatedEmail } : email))
    );
    if (selectedEmail && selectedEmail.id === updatedEmail.id) {
      setSelectedEmail(prev => prev ? { ...prev, ...updatedEmail } : null);
    }
  }, [selectedEmail]);

  const handleSelectEmail = useCallback((email: Email) => {
    setSelectedEmail(email);
    setDraft(null);

    if (email.status === 'unread') {
      updateEmail({ id: email.id, status: 'read' });
    }

    startAiTransition(async () => {
      // We still run categorization for the badge in the UI
      if (!email.category) {
        const categorizationResult = await runCategorization(email.body);
        updateEmail({ id: email.id, category: categorizationResult.category });
      }
      
      const draftResult = await runDraftGeneration(email);
      // The new structure returns body_response
      setDraft(draftResult.body_response); 
      // We can also update the email with the urgency level if we want to display it
      updateEmail({ id: email.id, urgency: draftResult.urgency_level });
    });
  }, [updateEmail]);

  // Pre-select the first email on initial load
  useEffect(() => {
    if (emails.length > 0 && !selectedEmail) {
      handleSelectEmail(emails[0]);
    }
  }, [emails, selectedEmail, handleSelectEmail]);


  return (
    <main className="h-screen overflow-hidden">
      <ResizablePanelGroup direction="horizontal" className="h-full items-stretch">
        <ResizablePanel defaultSize={30} minSize={25} maxSize={40}>
          <EmailList emails={emails} selectedEmail={selectedEmail} onSelectEmail={handleSelectEmail} />
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={70} minSize={60}>
          <EmailDetail
            key={selectedEmail?.id}
            email={selectedEmail}
            draft={draft}
            isLoading={isAiPending}
            onUpdateEmail={updateEmail}
          />
        </ResizablePanel>
      </ResizablePanelGroup>
    </main>
  );
}

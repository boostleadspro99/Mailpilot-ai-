'use client';

import { useState, useTransition, useCallback, useEffect, useMemo } from 'react';
import type { Email } from '@/lib/types';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { EmailList } from '@/components/dashboard/email-list';
import { EmailDetail } from '@/components/dashboard/email-detail';
import { runCategorization, runDraftGeneration } from '@/app/actions';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, orderBy, query as firestoreQuery } from 'firebase/firestore';
import { format } from 'date-fns';

export function DashboardClient() {
  const firestore = useFirestore();
  
  const emailsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return firestoreQuery(collection(firestore, 'emails'), orderBy('receivedAt', 'desc'));
  }, [firestore]);

  const { data: emailsFromFirestore, isLoading: isEmailsLoading } = useCollection<Omit<Email, 'id'>>(emailsQuery);

  const emails: Email[] = useMemo(() => {
    if (!emailsFromFirestore) return [];
    return emailsFromFirestore.map(e => ({
        ...e,
        // Convert Firestore Timestamp to string for consistency if needed
        receivedAt: e.receivedAt instanceof Date ? e.receivedAt.toISOString() : format(e.receivedAt.toDate(), 'yyyy-MM-dd\'T\'HH:mm:ss.SSSxxx'),
    }));
  }, [emailsFromFirestore]);

  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [isAiPending, startAiTransition] = useTransition();
  const [draft, setDraft] = useState<string | null>(null);

  const updateEmailInState = useCallback((updatedEmail: Partial<Email> & { id: string }) => {
    if (selectedEmail && selectedEmail.id === updatedEmail.id) {
      setSelectedEmail(prev => prev ? { ...prev, ...updatedEmail } : null);
    }
  }, [selectedEmail]);

  const handleSelectEmail = useCallback((email: Email) => {
    setSelectedEmail(email);
    setDraft(null);

    // Draft generation logic is now different, we check if we have the aiResponse
    if (email.aiResponse) {
      setDraft(email.aiResponse.body);
    } else {
        // If no AI response, we can generate one on the fly
        startAiTransition(async () => {
          if (!email.category) {
            const categorizationResult = await runCategorization(email.body);
            updateEmailInState({ id: email.id, category: categorizationResult.category });
          }
          
          const draftResult = await runDraftGeneration(email);
          setDraft(draftResult.body_response); 
          updateEmailInState({ 
              id: email.id, 
              urgency: draftResult.urgency_level,
              aiResponse: { subject: draftResult.subject_response, body: draftResult.body_response }
          });
        });
    }

    if (email.status === 'unread') {
      // Here we would update the document in Firestore
      // For now, just update local state
      updateEmailInState({ id: email.id, status: 'read' });
    }
  }, [updateEmailInState]);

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
          <EmailList emails={emails} selectedEmail={selectedEmail} onSelectEmail={handleSelectEmail} isLoading={isEmailsLoading} />
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={70} minSize={60}>
          <EmailDetail
            key={selectedEmail?.id}
            email={selectedEmail}
            draft={draft}
            isLoading={isAiPending || (selectedEmail && !draft && !selectedEmail.aiResponse)}
            onUpdateEmail={updateEmailInState}
          />
        </ResizablePanel>
      </ResizablePanelGroup>
    </main>
  );
}

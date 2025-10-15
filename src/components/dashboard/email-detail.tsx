'use client';

import type { Email } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Bot, CornerDownLeft, Loader2, Send, Sparkles } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useState, useTransition, useEffect } from 'react';
import { handleSendEmail } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { format, parseISO } from 'date-fns';

interface EmailDetailProps {
  email: Email | null;
  draft: string | null;
  isLoading: boolean;
  onUpdateEmail: (email: Partial<Email> & { id: string }) => void;
}

export function EmailDetail({ email, draft, isLoading, onUpdateEmail }: EmailDetailProps) {
  const [editedDraft, setEditedDraft] = useState(draft || '');
  const [isSending, startSendingTransition] = useTransition();
  const { toast } = useToast();
  
  useEffect(() => {
    setEditedDraft(draft || '');
  }, [draft]);

  if (!email) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
        <Bot className="h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-medium">Welcome to MailPilot AI</h2>
        <p className="text-muted-foreground">Select an email from the list to see details and generate a reply.</p>
      </div>
    );
  }
  
  const onSend = () => {
    const brevoId = email.brevoId || email.id; // Fallback for older data
    startSendingTransition(async () => {
      const result = await handleSendEmail(brevoId, editedDraft);
      if (result.success) {
        toast({
          title: "Email Sent!",
          description: "Your reply has been sent successfully.",
        });
        onUpdateEmail({ id: email.id, status: 'replied' });
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to send the email. Please try again.",
        });
      }
    });
  };

  const renderDate = (date: Email['receivedAt']) => {
    if (typeof date === 'string') {
        return format(parseISO(date), 'E, MMM d, yyyy h:mm a');
    }
    // It's a Firestore Timestamp
    return format(date.toDate(), 'E, MMM d, yyyy h:mm a');
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center p-4 border-b">
        <div className="flex items-center gap-4">
          <Avatar>
            <AvatarImage src={email.from.avatar} alt={email.from.name} />
            <AvatarFallback>{email.from.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="grid gap-1">
            <p className="font-semibold">{email.from.name}</p>
            <p className="text-xs text-muted-foreground">{email.from.email}</p>
          </div>
        </div>
        <div className="ml-auto text-xs text-muted-foreground">
          {renderDate(email.receivedAt)}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        <h2 className="text-2xl font-bold">{email.subject}</h2>
        <Separator />
        <div className="whitespace-pre-wrap text-sm leading-relaxed">
          {email.body}
        </div>
      </div>
      <div className="mt-auto bg-background p-4 border-t">
        <div className="grid gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">AI Generated Draft</h3>
          </div>
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-10 w-32" />
            </div>
          ) : (
            <>
              <Textarea
                placeholder="AI is generating a response..."
                className="min-h-[120px]"
                value={editedDraft}
                onChange={(e) => setEditedDraft(e.target.value)}
                disabled={email.status === 'replied'}
              />
              <div className="flex justify-end gap-2">
                <Button 
                  variant="outline" 
                  disabled={isSending || email.status === 'replied'}
                >
                  <CornerDownLeft className="mr-2 h-4 w-4" />
                  Reply Manually
                </Button>
                <Button 
                  onClick={onSend}
                  disabled={isSending || email.status === 'replied'}
                  className="bg-accent hover:bg-accent/90"
                >
                  {isSending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="mr-2 h-4 w-4" />
                  )}
                  {email.status === 'replied' ? 'Sent' : 'Approve & Send'}
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

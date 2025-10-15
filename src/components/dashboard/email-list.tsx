'use client';

import type { Email } from '@/lib/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Search, Flame, Loader2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { useState } from 'react';
import { Skeleton } from '../ui/skeleton';

interface EmailListProps {
  emails: Email[];
  selectedEmail: Email | null;
  onSelectEmail: (email: Email) => void;
  isLoading: boolean;
}

const categoryVariantMap: { [key: string]: 'default' | 'secondary' | 'destructive' | 'outline' } = {
  request: 'default',
  inquiry: 'secondary',
  complaint: 'destructive',
  informational: 'outline'
};

const urgencyColorMap: { [key: string]: string } = {
  faible: 'text-green-500',
  moyen: 'text-yellow-500',
  élevé: 'text-red-500',
};

export function EmailList({ emails, selectedEmail, onSelectEmail, isLoading }: EmailListProps) {
  const [search, setSearch] = useState('');

  const filteredEmails = emails.filter(email => 
    email.from.name.toLowerCase().includes(search.toLowerCase()) ||
    email.subject.toLowerCase().includes(search.toLowerCase())
  );
  
  const renderDate = (date: Email['receivedAt']) => {
    if (typeof date === 'string') {
        return formatDistanceToNow(parseISO(date), { addSuffix: true });
    }
    // It's a Firestore Timestamp
    return formatDistanceToNow(date.toDate(), { addSuffix: true });
  }

  return (
    <div className="flex h-full flex-col border-r">
      <div className="flex flex-col gap-2 p-4">
        <h1 className="text-2xl font-bold tracking-tight">Inbox</h1>
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search" 
            className="pl-8" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="flex flex-col gap-1 p-2">
          {isLoading ? (
            <div className="space-y-2 p-2">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : filteredEmails.length > 0 ? (
            filteredEmails.map(email => (
            <button
              key={email.id}
              onClick={() => onSelectEmail(email)}
              className={cn(
                'flex flex-col items-start gap-2 rounded-lg border p-3 text-left text-sm transition-all hover:bg-accent',
                selectedEmail?.id === email.id && 'bg-accent'
              )}
            >
              <div className="flex w-full items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={email.from.avatar} alt={email.from.name} />
                    <AvatarFallback>{email.from.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <span className={cn("font-semibold", email.status === 'unread' && 'text-foreground')}>{email.from.name}</span>
                     <span className="text-xs text-muted-foreground">{email.from.email}</span>
                  </div>
                </div>
                <div className={cn(
                  "text-xs text-muted-foreground",
                  email.status === 'unread' && 'font-bold text-foreground'
                )}>
                  {renderDate(email.receivedAt)}
                </div>
              </div>
              <div className="text-sm font-medium">{email.subject}</div>
              <div className="line-clamp-2 text-xs text-muted-foreground">
                {email.body.substring(0, 300)}
              </div>
              <div className="flex items-center gap-2">
                {email.category && (
                  <Badge variant={categoryVariantMap[email.category] || 'secondary'}>
                    {email.category}
                  </Badge>
                )}
                 {email.status === 'replied' && (
                  <Badge variant="outline" className="border-green-500 text-green-500">
                    Replied
                  </Badge>
                )}
                {email.urgency && (
                   <div className={cn("flex items-center gap-1 text-xs", urgencyColorMap[email.urgency])}>
                     <Flame className="h-3 w-3" />
                     <span>{email.urgency}</span>
                   </div>
                )}
              </div>
            </button>
            ))
          ) : (
             <div className="p-4 text-center text-sm text-muted-foreground">
                No emails found.
             </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

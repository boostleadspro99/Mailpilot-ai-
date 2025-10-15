export type EmailCategory = 'request' | 'inquiry' | 'complaint' | 'informational' | 'other';

export interface Email {
  id: string;
  from: {
    name: string;
    email: string;
    avatar: string;
  };
  subject: string;
  body: string;
  receivedAt: string;
  category?: EmailCategory;
  status: 'unread' | 'read' | 'replied';
  urgency?: string;
}

export interface Draft {
  content: string;
}

import type { Timestamp } from 'firebase/firestore';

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
  receivedAt: string | Timestamp; // Can be string from mock or Timestamp from Firestore
  category?: EmailCategory;
  status: 'unread' | 'read' | 'replied';
  urgency?: string;
  aiResponse?: {
    subject: string;
    body: string;
  };
  brevoId?: string; // The original ID from Brevo
  repliedAt?: Timestamp;
}

export interface Draft {
  content: string;
}

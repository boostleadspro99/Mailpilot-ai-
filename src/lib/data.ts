import type { Email } from './types';
import { subDays, subHours, subMinutes } from 'date-fns';

const now = new Date();

export const emails: Email[] = [
  {
    id: '1',
    from: {
      name: 'Alice Johnson',
      email: 'alice.j@example.com',
      avatar: 'https://picsum.photos/seed/1/40/40'
    },
    subject: 'Question about my recent order',
    body: `Hi there,\n\nI recently placed an order (#12345) and I have a question about the shipping status. Can you please provide an update?\n\nThanks,\nAlice`,
    receivedAt: subMinutes(now, 25).toISOString(),
    status: 'unread',
  },
  {
    id: '2',
    from: {
      name: 'Bob Williams',
      email: 'bob.w@example.com',
      avatar: 'https://picsum.photos/seed/2/40/40'
    },
    subject: 'Feature Request: Dark Mode',
    body: `Hello MailPilot Team,\n\nI love using your service, but my eyes would really appreciate a dark mode option in the dashboard. Is this something you're considering?\n\nBest,\nBob`,
    receivedAt: subHours(now, 2).toISOString(),
    status: 'unread',
  },
  {
    id: '3',
    from: {
      name: 'Charlie Brown',
      email: 'charlie.b@example.com',
      avatar: 'https://picsum.photos/seed/3/40/40'
    },
    subject: 'Billing issue on my account',
    body: `Hi,\n\nI noticed a discrepancy on my latest invoice. It seems I was charged twice for my subscription. Can you please look into this and issue a refund?\n\nMy account ID is user-charlie-789.\n\nThank you,\nCharlie`,
    receivedAt: subHours(now, 8).toISOString(),
    status: 'read',
  },
  {
    id: '4',
    from: {
      name: 'Diana Prince',
      email: 'diana.p@example.com',
      avatar: 'https://picsum.photos/seed/4/40/40'
    },
    subject: 'Re: Your Weekly Newsletter',
    body: `This is great content! I especially found the article on AI trends to be very insightful. Keep up the good work.`,
    receivedAt: subDays(now, 1).toISOString(),
    status: 'replied',
    category: 'informational'
  },
  {
    id: '5',
    from: {
      name: 'Ethan Hunt',
      email: 'ethan.h@example.com',
      avatar: 'https://picsum.photos/seed/5/40/40'
    },
    subject: 'Partnership Inquiry',
    body: `Dear MailPilot AI,\n\nMy company, Mission Corp, is interested in exploring a potential partnership. We believe our services could complement yours. Who would be the best person to speak with regarding this?\n\nRegards,\nEthan Hunt`,
    receivedAt: subDays(now, 2).toISOString(),
    status: 'read',
  },
  {
    id: '6',
    from: {
      name: 'Fiona Glenanne',
      email: 'fiona.g@example.com',
      avatar: 'https://picsum.photos/seed/6/40/40'
    },
    subject: 'I can\'t log in to my account',
    body: `Help! I've been trying to log in for the past hour and it keeps saying "Invalid Credentials", even after resetting my password multiple times. I need to access my account urgently.\n\nFiona`,
    receivedAt: subDays(now, 3).toISOString(),
    status: 'read',
  }
];

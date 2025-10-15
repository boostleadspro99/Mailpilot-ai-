import { emails } from './data';
import type { Email } from './types';

// In a real application, these functions would interact with the Brevo API.

export async function getEmails(): Promise<Email[]> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));
  return emails;
}

export async function sendReply(emailId: string, replyContent: string): Promise<{ success: boolean }> {
  console.log(`Simulating sending reply for email ${emailId}:`);
  console.log(replyContent);
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  const email = emails.find(e => e.id === emailId);
  if (email) {
    email.status = 'replied';
  }

  return { success: true };
}

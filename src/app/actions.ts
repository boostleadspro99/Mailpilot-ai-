'use server';

import { categorizeEmailIntent } from '@/ai/flows/categorize-incoming-emails';
import { generateDraftResponse, type GenerateDraftResponseOutput } from '@/ai/flows/generate-draft-responses';
import { sendReply } from '@/lib/brevo';
import { logSentReply } from '@/lib/firestore';
import type { Email, EmailCategory } from '@/lib/types';

export async function runCategorization(emailBody: string): Promise<{ category: EmailCategory | 'other' }> {
  try {
    const result = await categorizeEmailIntent({ emailBody });
    // Ensure the category fits our defined types, default to 'other' if not.
    const validCategories: EmailCategory[] = ['request', 'inquiry', 'complaint', 'informational'];
    const category = validCategories.includes(result.intentCategory as EmailCategory) 
      ? result.intentCategory as EmailCategory 
      : 'other';

    return {
      category,
    };
  } catch (error) {
    console.error("Error in categorization flow:", error);
    return { category: 'other' };
  }
}

export async function runDraftGeneration(email: Email): Promise<GenerateDraftResponseOutput> {
  try {
    const result = await generateDraftResponse({ from: email.from.email, subject: email.subject, body: email.body });
    return result;
  } catch (error) {
    console.error("Error in draft generation flow:", error);
    return { 
      subject_response: `Re: ${email.subject}`,
      body_response: "I'm sorry, I was unable to generate a response. Please write one manually.",
      urgency_level: 'faible'
    };
  }
}

export async function handleSendEmail(emailId: string, content: string): Promise<{ success: boolean }> {
  const result = await sendReply(emailId, content);
  if (result.success) {
    // Log the reply to firestore, non-blocking
    logSentReply(emailId);
  }
  return result;
}

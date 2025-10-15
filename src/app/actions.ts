'use server';

import { categorizeEmailIntent } from '@/ai/flows/categorize-incoming-emails';
import { generateDraftResponse } from '@/ai/flows/generate-draft-responses';
import { sendReply } from '@/lib/brevo';
import type { EmailCategory } from '@/lib/types';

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

export async function runDraftGeneration(emailContent: string, emailIntent: string): Promise<{ draftResponse: string }> {
  try {
    const result = await generateDraftResponse({ emailContent, emailIntent });
    return result;
  } catch (error) {
    console.error("Error in draft generation flow:", error);
    return { draftResponse: "I'm sorry, I was unable to generate a response. Please write one manually." };
  }
}

export async function handleSendEmail(emailId: string, content: string): Promise<{ success: boolean }> {
  return await sendReply(emailId, content);
}

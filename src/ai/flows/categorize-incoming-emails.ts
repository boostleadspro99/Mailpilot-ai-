'use server';

/**
 * @fileOverview This file defines a Genkit flow for categorizing incoming emails by intent.
 *
 * It includes:
 * - `categorizeEmailIntent`: A function to categorize the intent of an email.
 * - `CategorizeEmailIntentInput`: The input type for the categorizeEmailIntent function.
 * - `CategorizeEmailIntentOutput`: The output type for the categorizeEmailIntent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CategorizeEmailIntentInputSchema = z.object({
  emailBody: z.string().describe('The body of the email to categorize.'),
});
export type CategorizeEmailIntentInput = z.infer<typeof CategorizeEmailIntentInputSchema>;

const CategorizeEmailIntentOutputSchema = z.object({
  intentCategory: z
    .string()
    .describe(
      'The categorized intent of the email (e.g., request, inquiry, complaint, informational, etc.).'
    ),
  confidenceScore: z
    .number()
    .describe('A score (0-1) indicating the confidence level of the intent categorization.'),
});
export type CategorizeEmailIntentOutput = z.infer<typeof CategorizeEmailIntentOutputSchema>;

export async function categorizeEmailIntent(input: CategorizeEmailIntentInput): Promise<CategorizeEmailIntentOutput> {
  return categorizeEmailIntentFlow(input);
}

const categorizeEmailIntentPrompt = ai.definePrompt({
  name: 'categorizeEmailIntentPrompt',
  input: {schema: CategorizeEmailIntentInputSchema},
  output: {schema: CategorizeEmailIntentOutputSchema},
  prompt: `You are an AI assistant specializing in email categorization.
  Your task is to analyze the content of an email and determine its primary intent.
  Possible intent categories include: request, inquiry, complaint, informational, or other.
  Provide a confidence score (0-1) indicating the certainty of your categorization.

  Email Body: {{{emailBody}}}

  Categorized Intent:`,
});

const categorizeEmailIntentFlow = ai.defineFlow(
  {
    name: 'categorizeEmailIntentFlow',
    inputSchema: CategorizeEmailIntentInputSchema,
    outputSchema: CategorizeEmailIntentOutputSchema,
  },
  async input => {
    const {output} = await categorizeEmailIntentPrompt(input);
    return output!;
  }
);

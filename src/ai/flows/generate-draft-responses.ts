'use server';

/**
 * @fileOverview AI-powered email draft response generator.
 *
 * This file contains the Genkit flow for automatically generating draft responses to emails
 * based on their content and identified intent.
 *
 * @module src/ai/flows/generate-draft-responses
 *
 * @exported generateDraftResponse - The main function to generate a draft email response.
 * @exported GenerateDraftResponseInput - The input type for the generateDraftResponse function.
 * @exported GenerateDraftResponseOutput - The output type for the generateDraftResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the input schema for the flow
const GenerateDraftResponseInputSchema = z.object({
  emailContent: z
    .string()
    .describe('The content of the email to generate a response for.'),
  emailIntent: z
    .string()
    .describe('The identified intent of the email (e.g., request, inquiry).'),
  relevantInformation: z
    .string()
    .optional()
    .describe('Relevant information for generating the draft response.'),
});
export type GenerateDraftResponseInput = z.infer<typeof GenerateDraftResponseInputSchema>;

// Define the output schema for the flow
const GenerateDraftResponseOutputSchema = z.object({
  draftResponse: z.string().describe('The AI-generated draft response to the email.'),
});
export type GenerateDraftResponseOutput = z.infer<typeof GenerateDraftResponseOutputSchema>;

// Define the tool to extract information.
const extractInformationTool = ai.defineTool({
  name: 'extractInformation',
  description: 'Extracts specific information from the email content based on the email intent.',
  inputSchema: z.object({
    emailContent: z
      .string()
      .describe('The content of the email to extract information from.'),
    emailIntent: z
      .string()
      .describe('The identified intent of the email (e.g., request, inquiry).'),
  }),
  outputSchema: z.string().describe('The extracted information from the email content.'),
  async resolve(input) {
    // Placeholder implementation for extracting information
    // In a real application, this would use a more sophisticated method to extract the relevant information
    return `Extracted information from email content based on intent: ${input.emailIntent}`;
  },
});

// Define the prompt for generating the draft response
const draftResponsePrompt = ai.definePrompt({
  name: 'draftResponsePrompt',
  input: {schema: GenerateDraftResponseInputSchema},
  output: {schema: GenerateDraftResponseOutputSchema},
  tools: [extractInformationTool],
  prompt: `You are an AI assistant designed to generate draft email responses.

  Based on the email content and identified intent, generate a context-aware draft response.
  Use the extractInformation tool to extract the relevant information from the email.

  Email Content: {{{emailContent}}}
  Email Intent: {{{emailIntent}}}

  Draft Response:`,
});

// Define the Genkit flow
const generateDraftResponseFlow = ai.defineFlow(
  {
    name: 'generateDraftResponseFlow',
    inputSchema: GenerateDraftResponseInputSchema,
    outputSchema: GenerateDraftResponseOutputSchema,
  },
  async input => {
    const {output} = await draftResponsePrompt(input);
    return output!;
  }
);

/**
 * Generates a draft email response based on the provided input.
 * @param input - The input containing the email content and intent.
 * @returns A promise that resolves to the generated draft response.
 */
export async function generateDraftResponse(input: GenerateDraftResponseInput): Promise<GenerateDraftResponseOutput> {
  return generateDraftResponseFlow(input);
}

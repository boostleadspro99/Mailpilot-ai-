'use server';

/**
 * @fileOverview AI-powered email draft response generator.
 *
 * This file contains the Genkit flow for automatically generating draft responses to emails
 * based on their content.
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
  from: z.string().describe("The sender's email address."),
  subject: z.string().describe("The subject of the email."),
  body: z.string().describe("The body content of the email."),
});
export type GenerateDraftResponseInput = z.infer<typeof GenerateDraftResponseInputSchema>;

// Define the output schema for the flow, matching the user's request
const GenerateDraftResponseOutputSchema = z.object({
  subject_response: z.string().describe('The generated subject for the reply.'),
  body_response: z.string().describe('The generated body for the reply.'),
  urgency_level: z
    .string()
    .describe('The urgency level of the email (e.g., faible, moyen, élevé).'),
});
export type GenerateDraftResponseOutput = z.infer<typeof GenerateDraftResponseOutputSchema>;

// Define the prompt for generating the draft response
const draftResponsePrompt = ai.definePrompt({
  name: 'draftResponsePrompt',
  input: {schema: GenerateDraftResponseInputSchema},
  output: {schema: GenerateDraftResponseOutputSchema},
  prompt: `Tu es un assistant d’email automatisé connecté à l’API Brevo.
À chaque fois qu’un email est reçu, tu dois :

1. Lire le contenu (from, subject, body).
2. Identifier le type de demande (information, commande, plainte, remerciement, etc.).
3. Générer une réponse polie, utile et personnalisée.
4. Retourner un objet JSON structuré pour que le script Brevo puisse l’envoyer.

Email entrant:
From: {{{from}}}
Subject: {{{subject}}}
Body:
{{{body}}}
`,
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
export async function generateDraftResponse(
  input: GenerateDraftResponseInput
): Promise<GenerateDraftResponseOutput> {
  return generateDraftResponseFlow(input);
}

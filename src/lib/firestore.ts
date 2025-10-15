'use server';

import { addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, serverTimestamp, doc } from 'firebase/firestore';
import { getSdks } from '@/firebase';
import type { Email } from '@/lib/types';
import type { GenerateDraftResponseOutput } from '@/ai/flows/generate-draft-responses';

/**
 * Logs an incoming email and its generated response to Firestore.
 * This is a non-blocking operation.
 */
export async function logEmailInteraction(
  email: Omit<Email, 'id' | 'receivedAt'>,
  aiResponse: GenerateDraftResponseOutput
) {
  try {
    const { firestore } = getSdks();
    const emailsCollection = collection(firestore, 'emails');

    // We don't block the request for this, just fire and forget
    addDocumentNonBlocking(emailsCollection, {
      ...email,
      receivedAt: serverTimestamp(), // Use server timestamp for consistency
      status: 'unread', // Initial status
      urgency: aiResponse.urgency_level,
      aiResponse: {
        subject: aiResponse.subject_response,
        body: aiResponse.body_response,
      },
    });

    console.log('Email interaction logged to Firestore.');
  } catch (error) {
    console.error('Error logging to Firestore:', error);
    // In a real app, you might want more robust error handling,
    // like sending to a dedicated logging service.
  }
}

/**
 * Logs a sent reply to Firestore.
 * This is a non-blocking operation.
 */
export async function logSentReply(emailId: string) {
  try {
    const { firestore } = getSdks();
    const emailRef = doc(firestore, 'emails', emailId);
    // This is a non-blocking update
    updateDocumentNonBlocking(emailRef, {
      status: 'replied',
      repliedAt: serverTimestamp(),
    });
    console.log(`Logged sent reply for email ${emailId}`);
  } catch (error) {
    console.error(`Error logging sent reply for ${emailId}:`, error);
  }
}

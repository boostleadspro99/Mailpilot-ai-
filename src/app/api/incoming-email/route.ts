
import { NextResponse, type NextRequest } from 'next/server';
import { generateDraftResponse } from '@/ai/flows/generate-draft-responses';
import { sendReply } from '@/lib/brevo';
import { logEmailInteraction } from '@/lib/firestore';

// In a real deployment, these would be set in your hosting environment (e.g., Vercel, Firebase App Hosting)
const SENDER_NAME = process.env.SENDER_NAME || 'Support IA';
const SENDER_EMAIL = process.env.SENDER_EMAIL || 'contact@example.com';

/**
 * API route to handle incoming emails from a Brevo webhook.
 * This function acts as the webhook endpoint.
 */
export async function POST(request: NextRequest) {
  try {
    const emailData = await request.json();
    const { from, subject, body, id: brevoId } = emailData;

    // Basic validation
    if (!from?.email || !subject || !body || !brevoId) {
      return NextResponse.json({ error: 'Missing required email fields (from, subject, body, id)' }, { status: 400 });
    }
    
    console.log("📩 Email reçu:", from.email, subject);

    // Étape 1️⃣ : Envoyer à Genkit/Gemini pour analyse + réponse
    const aiResponse = await generateDraftResponse({
      from: from.email,
      subject: subject,
      body: body,
    });

    console.log("🤖 Réponse générée:", aiResponse);

    // Étape 2️⃣ : Journaliser dans Firestore (non-bloquant)
    // We log the original email and the structured AI response
    logEmailInteraction({ 
        brevoId: brevoId,
        from: from,
        subject: subject,
        body: body,
    }, aiResponse);


    // Étape 3️⃣ : Envoyer le mail via Brevo (simulation)
    const htmlContent = `<p>${aiResponse.body_response.replace(/\n/g, "<br>")}</p>`;
    
    // The sendReply function would use the Brevo API key internally
    // We are passing the original email ID to reply to that specific thread.
    const sendResult = await sendReply(brevoId, htmlContent);

    if (!sendResult.success) {
      throw new Error("Erreur lors de l’envoi via Brevo");
    }

    console.log("✅ Email envoyé avec succès à", from.email);
    return NextResponse.json({ success: true, message: "Email traité et répondu" });

  } catch (err) {
    const error = err as Error;
    console.error("❌ Erreur:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

'use server';

import { createClient } from '@/lib/supabase/server';
import { Resend } from 'resend';

// Initialize Resend with the key (safe check)
const resend = process.env.RESEND_API_KEY 
  ? new Resend(process.env.RESEND_API_KEY) 
  : null;

export async function submitFunnelData(
  funnelId: string, 
  ownerId: string, 
  type: 'lead' | 'sale', 
  formData: any
) {
  console.log("🚀 Starting Submission:", { funnelId, type });

  const supabase = await createClient();

  // 1. DATABASE INSERT
  // Mapping frontend names to database columns:
  // ownerId -> user_id
  // funnelId -> funnel_id
  const { data, error: dbError } = await supabase
    .from('funnel_submissions')
    .insert({
      user_id: ownerId,      // Ensure this matches your DB column
      funnel_id: funnelId,   // Ensure this matches your DB column
      type: type,
      customer_data: formData,
    })
    .select()
    .single();

  if (dbError) {
    console.error("❌ Database Error:", dbError.message);
    return { success: false, message: 'Database Error: ' + dbError.message };
  }

  console.log("✅ Database Save Successful:", data.id);

// 2. EMAIL NOTIFICATION (Wrapped in try/catch so it doesn't crash the app)
  if (resend) {
    try {
      // --- DEBUG MODE: FORCE EMAIL TO ADMIN ---
      // On Resend Free Tier, you can ONLY send to your own email.
      // We are bypassing the database email and sending it straight to you.
      
      const targetEmail = 'yasinzlitni@gmail.com'; // <--- MUST BE YOUR GMAIL
      const shouldNotify = true; // <--- FORCE ON

      console.log("📧 FORCING email to:", targetEmail);
        
      await resend.emails.send({
        from: 'onboarding@resend.dev', // MUST use this for free tier
        to: targetEmail,               // MUST be your verified email
        subject: `Webly Alert: New ${type.toUpperCase()}`,
        html: `
          <h1>New ${type} Received!</h1>
          <p><strong>Funnel ID:</strong> ${funnelId}</p>
          <p><strong>Customer Name:</strong> ${formData.name}</p>
          <p><strong>Phone:</strong> ${formData.phone}</p>
          <hr />
          <p>Login to your dashboard to see full details.</p>
        `
      });
      console.log("✅ Email Sent Successfully");

    } catch (emailError) {
      // Log email error but DO NOT fail the request
      console.error("⚠️ Email Failed (But Data Saved):", emailError);
    }
  }

  return { success: true, message: 'Saved successfully' };
}
'use server';

import { createAdminClient } from "@/lib/supabase/admin";
import { shouldNotify } from "@/lib/notification-helper";
import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export async function submitFunnelData(
    funnelId: string,
    ownerId: string,
    submissionType: 'lead' | 'sale',
    customerData: Record<string, any>
) {
    const supabase = createAdminClient();

    // 1. Save to Database
    const { error } = await supabase.from('funnel_submissions').insert({
        funnel_id: funnelId,
        user_id: ownerId,
        type: submissionType,
        customer_data: customerData
    });

    if (error) {
        console.error('Submission Save Error:', error);
        return { error: 'حدث خطأ أثناء حفظ البيانات' };
    }

    // 2. Handle Notification (Fire & Forget logic, mostly)
    try {
        const { shouldNotify: notify, email } = await shouldNotify(ownerId, submissionType);

        if (notify && email && resend) {
            const isLead = submissionType === 'lead';
            const subject = isLead
                ? '🔔 عميل محتمل جديد (Webly)'
                : '💰 طلب جديد! (Webly)';

            const title = isLead
                ? 'لديك عميل محتمل جديد!'
                : 'مبروك! لديك طلب جديد!';

            // Format customer data for email
            const detailsHtml = Object.entries(customerData)
                .map(([key, value]) => `<p><strong>${key}:</strong> ${value}</p>`)
                .join('');

            await resend.emails.send({
                from: 'WebLY Notifications <notifications@resend.dev>',
                to: email,
                subject: subject,
                html: `
                    <div dir="rtl" style="font-family: sans-serif; text-align: right; color: #333; max-width: 600px; margin: 0 auto;">
                        <div style="background-color: ${isLead ? '#f3e8ff' : '#ecfdf5'}; padding: 20px; border-radius: 12px; margin-bottom: 20px;">
                            <h2 style="color: ${isLead ? '#6b21a8' : '#047857'}; margin: 0;">${title}</h2>
                        </div>
                        
                        <p style="font-size: 16px;">قام شخص ما بالتفاعل مع موقعك للتو. إليك التفاصيل:</p>
                        
                        <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; border: 1px solid #e5e7eb;">
                            ${detailsHtml}
                        </div>

                        <br/>
                        <p style="color: #666; font-size: 12px; text-align: center;">
                            تم الإرسال بواسطة منصة ويبلي<br/>
                            <a href="https://webly.ly" style="color: #6b21a8;">WebLY Platform</a>
                        </p>
                    </div>
                `
            });
        }
    } catch (notificationError) {
        // Log but don't fail the request
        console.error('Notification Failed:', notificationError);
    }

    return { success: true };
}

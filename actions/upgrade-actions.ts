'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export async function submitUpgradeRequest(formData: FormData) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { error: 'Unauthorized' };
    }

    const planName = formData.get('planName')?.toString();
    const phone = formData.get('phone')?.toString();
    const notes = formData.get('notes')?.toString();

    if (!planName) return { error: 'Plan name is required' };

    // Insert into DB
    const { error } = await supabase.from('upgrade_requests').insert({
        user_id: user.id,
        plan_id: planName,
        phone: phone,
        notes: notes,
        status: 'PENDING'
    });

    if (error) {
        console.error('Upgrade Request Error:', error);
        return { error: 'Failed to submit request' };
    }

    // Send Emails
    if (resend) {
        // 1. Admin Email
        try {
            await resend.emails.send({
                from: 'WebLY <onboarding@resend.dev>',
                to: 'yasinzlitni@gmail.com',
                subject: `Webly Upgrade Request: ${planName} from ${user.email}`,
                html: `
                    <h1>New Upgrade Request</h1>
                    <p><strong>User Email:</strong> ${user.email}</p>
                    <p><strong>Plan:</strong> ${planName}</p>
                    <p><strong>Phone:</strong> ${phone || 'N/A'}</p>
                    <p><strong>Notes:</strong> ${notes || 'N/A'}</p>
                `
            });
        } catch (emailError) {
            console.error('Admin Email Sending Failed:', emailError);
        }

        // 2. User Confirmation Email
        if (user.email) {
            try {
                await resend.emails.send({
                    from: 'WebLY <onboarding@resend.dev>',
                    to: user.email,
                    subject: 'تم استلام طلب الترقية بنجاح - Webly',
                    html: `
                        <div dir="rtl" style="font-family: sans-serif; text-align: right; color: #333;">
                            <h2 style="color: #4f46e5;">مرحباً!</h2>
                            <p>شكراً لاهتمامك بترقية حسابك في منصة ويبلي إلى باقة <strong>${planName}</strong>.</p>
                            <p>لقد استلمنا طلبك وسيقوم فريقنا بمراجعته والتواصل معك قريباً لإكمال الإجراءات.</p>
                            <br/>
                            <p style="color: #666; font-size: 14px;">مع تحيات،<br/>فريق ويبلي</p>
                        </div>
                    `
                });
            } catch (userEmailError) {
                console.error('User Confirmation Email Failed:', userEmailError);
            }
        }

    } else {
        console.log('RESEND_API_KEY missing. Logged email details:', {
            adminEmail: {
                to: 'yasinzlitni@gmail.com',
                subject: `Webly Upgrade Request: ${planName} from ${user.email}`,
            },
            userEmail: {
                to: user.email,
                subject: 'تم استلام طلب الترقية بنجاح - Webly'
            }
        });
    }

    return { success: true };
}

export async function getUpgradeRequests() {
    const supabase = await createClient();

    const { data, error } = await supabase
        .from('upgrade_requests')
        .select(`
            *,
            profiles (email, full_name)
        `)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Fetch Upgrades Error:', error);
        return [];
    }

    return data;
}

export async function toggleRequestStatus(requestId: string, currentStatus: string) {
    const supabase = await createClient();

    const newStatus = currentStatus === 'CONTACTED' ? 'PENDING' : 'CONTACTED';

    const { error } = await supabase
        .from('upgrade_requests')
        .update({ status: newStatus })
        .eq('id', requestId);

    if (error) {
        return { error: 'Failed to update status' };
    }

    revalidatePath('/admin/upgrades');
    return { success: true };
}

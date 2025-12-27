'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function updateUserProfile(formData: FormData) {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Unauthorized' };

    const fullName = formData.get('fullName')?.toString();
    if (!fullName || fullName.length < 2) {
        return { error: 'الاسم الكامل يجب أن يكون حرفين على الأقل' };
    }

    const { error } = await supabase
        .from('profiles')
        .update({ full_name: fullName })
        .eq('id', user.id);

    if (error) {
        console.error('Update Profile Error:', error);
        return { error: 'حدث خطأ أثناء تحديث البيانات' };
    }

    revalidatePath('/settings');
    return { success: true };
}

export async function updatePassword(formData: FormData) {
    const supabase = await createClient();

    // Check session
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Unauthorized' };

    const password = formData.get('password')?.toString();
    const confirmPassword = formData.get('confirmPassword')?.toString();

    if (!password || password.length < 6) {
        return { error: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' };
    }
    if (password !== confirmPassword) {
        return { error: 'كلمات المرور غير متطابقة' };
    }

    const { error } = await supabase.auth.updateUser({ password: password });

    if (error) {
        console.error('Update Password Error:', error);
        return { error: 'فشل تحديث كلمة المرور: ' + error.message };
    }

    return { success: true };
}

export async function updatePaymentMethods(data: any) {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Unauthorized' };

    // Save as JSONB
    const { error } = await supabase
        .from('profiles')
        .update({ payment_methods: data })
        .eq('id', user.id);

    if (error) {
        console.error('Update Payment Methods Error:', error);
        return { error: 'فشل تحديث طرق الدفع' };
    }

    revalidatePath('/settings');
    return { success: true };
}

export async function addShippingZone(prevState: any, formData: FormData) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Unauthorized' };

    const name = formData.get('name')?.toString();
    const priceProfit = formData.get('price');

    if (!name || !priceProfit) return { error: 'يرجى ملء جميع الحقول' };

    const { error } = await supabase.from('shipping_zones').insert({
        user_id: user.id,
        name: name,
        price: Number(priceProfit)
    });

    if (error) {
        console.error('Add Zone Error:', error);
        return { error: 'فشل إضافة منطقة الشحن' };
    }

    revalidatePath('/settings');
    return { success: true, message: 'تم إضافة المنطقة بنجاح' };
}

export async function deleteShippingZone(zoneId: string) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Unauthorized' };

    const { error } = await supabase.from('shipping_zones').delete().eq('id', zoneId).eq('user_id', user.id);

    if (error) return { error: 'فشل حذف المنطقة' };

    revalidatePath('/settings');
    return { success: true };
}

export async function updateNotifications(prefs: any) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Unauthorized' };

    const { error } = await supabase.from('profiles').update({ notification_preferences: prefs }).eq('id', user.id);

    if (error) return { error: 'فشل تحديث التفضيلات' };

    revalidatePath('/settings');
    return { success: true };
}

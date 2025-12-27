'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function updateUserProfile(formData: FormData) {
    const supabase = await createClient();

    // Get current user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return { error: 'Unauthorized' };
    }

    const fullName = formData.get('fullName')?.toString();

    if (!fullName || fullName.length < 2) {
        return { error: 'الاسم الكامل يجب أن يكون حرفين على الأقل' };
    }

    // Update Profile
    const { error } = await supabase
        .from('profiles')
        .update({ full_name: fullName })
        .eq('id', user.id);

    if (error) {
        console.error('Update Profile Error:', error);
        return { error: 'حدث خطأ أثناء تحديث البيانات' };
    }

    revalidatePath('/dashboard', 'layout');
    revalidatePath('/settings', 'page');
    return { success: true };
}

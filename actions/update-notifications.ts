'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function updateNotificationSettings(prevState: any, formData: FormData) {
  const supabase = await createClient();

  // 1. Get current user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, message: 'Unauthorized' };

  // 2. Extract values (Switches send 'on' if checked, or null if unchecked)
  const notify_leads = formData.get('notify_leads') === 'on';
  const notify_sales = formData.get('notify_sales') === 'on';

  // 3. Update Database
  const { error } = await supabase
    .from('profiles')
    .update({
      notification_settings: {
        notify_leads,
        notify_sales
      }
    })
    .eq('id', user.id);

  if (error) {
    console.error('Save Error:', error);
    return { success: false, message: 'فشل تحديث التفضيلات' };
  }

  // 4. Refresh UI
  revalidatePath('/settings');
  return { success: true, message: 'تم حفظ التفضيلات بنجاح' };
}
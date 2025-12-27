import { createAdminClient } from "@/lib/supabase/admin";

export async function shouldNotify(userId: string, type: 'lead' | 'sale'): Promise<{ shouldNotify: boolean, email?: string }> {
    const supabase = createAdminClient();

    // Fetch profile settings
    const { data: profile } = await supabase
        .from('profiles')
        .select('email, notification_preferences')
        .eq('id', userId)
        .single();

    // If no profile or email in profile, try to get from Auth (more robust)
    let email = profile?.email;
    let prefs = profile?.notification_preferences as any;

    if (!email) {
        const { data: { user } } = await supabase.auth.admin.getUserById(userId);
        if (user?.email) {
            email = user.email;
        } else {
            return { shouldNotify: false };
        }
    }

    // Default to true if preference is undefined
    const isEnabled = type === 'lead'
        ? (prefs?.notify_leads ?? true)
        : (prefs?.notify_sales ?? true);

    return { shouldNotify: isEnabled, email: email };
}

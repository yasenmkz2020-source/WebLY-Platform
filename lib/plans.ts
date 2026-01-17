
export const isTrialExpired = (user: { plan?: string; created_at?: string | Date; email?: string } | null) => {
    if (!user) return false; // Or true implicitly? Usually false to avoid blocking unknown state unless strict.

    // 🛡️ ADMIN BYPASS
    const email =
        user?.email ||
        (user as any)?.emailAddresses?.[0]?.emailAddress ||
        (user as any)?.user_metadata?.email;

    if (email?.toLowerCase() === 'yasinzlitni@gmail.com') return false;

    if (user.plan !== 'trial') return false; // Pro/Enterprise
    if (!user.created_at) return false; // Cannot determine

    const createdAt = new Date(user.created_at);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - createdAt.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays > 7;
};


export const isTrialExpired = (user: { plan?: string; created_at?: string | Date; email?: string } | null) => {
    if (!user) return false; // Or true implicitly? Usually false to avoid blocking unknown state unless strict.

    // 🛡️ ADMIN BYPASS
    if (user.email?.toLowerCase() === 'yasinzlitni@gmail.com') return false;

    if (user.plan !== 'trial') return false; // Pro/Enterprise
    if (!user.created_at) return false; // Cannot determine

    const createdAt = new Date(user.created_at);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - createdAt.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays > 7;
};

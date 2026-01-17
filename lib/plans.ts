
export const isTrialExpired = (user: { plan?: string; created_at?: string | Date; email?: string } | null) => {
    // 🛡️ NUCLEAR BYPASS: Subscription checks disabled globally for development
    return false;
};
